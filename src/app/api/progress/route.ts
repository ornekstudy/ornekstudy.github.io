import { getServices } from "@/lib/server/auth";
import { emptyProgress, readProgress } from "@/lib/progress-data";
import { studyCorsHeaders, studyPreflight, trustedWrite } from "@/lib/server/study-cors";
import { loadStudyProgress, saveStudyProgress } from "@/lib/server/study-database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function OPTIONS(request: Request) {
  return studyPreflight(request, "GET, PUT, OPTIONS");
}

export async function GET(request: Request) {
  const headers = studyCorsHeaders(request);
  const { auth, db } = await getServices();
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session)
    return Response.json({ error: "Войди в аккаунт." }, { status: 401, headers });
  const row = await loadStudyProgress(db, session.user.id);
  return Response.json(
    {
      practiceVersion: 1,
      progress: row ? readProgress(String(row.payload)) : emptyProgress(),
      revision: row?.revision ?? 0,
    },
    { headers },
  );
}

export async function PUT(request: Request) {
  const headers = studyCorsHeaders(request);
  if (!trustedWrite(request)) {
    return Response.json({ error: "Недопустимый источник запроса." }, { status: 403, headers });
  }
  const { auth, db } = await getServices();
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session)
    return Response.json({ error: "Сессия истекла. Войди снова." }, { status: 401, headers });

  const maxLength = 16_000_000;
  if (Number(request.headers.get("content-length")) > maxLength)
    return Response.json({ error: "Слишком большой объём прогресса." }, { status: 413, headers });
  const raw = await request.text();
  if (raw.length > maxLength)
    return Response.json({ error: "Слишком большой объём прогресса." }, { status: 413, headers });

  let revision: number;
  let payload: string;
  try {
    const body = JSON.parse(raw);
    if (body.ownerId !== session.user.id) {
      return Response.json({ error: "Аккаунт изменился. Обнови страницу." }, { status: 403, headers });
    }
    if (!Number.isSafeInteger(body.revision) || body.revision < 0) throw new Error();
    revision = body.revision;
    payload = JSON.stringify(readProgress(JSON.stringify(body.progress)));
  } catch {
    return Response.json({ error: "Некорректный формат прогресса." }, { status: 400, headers });
  }
  const saved = await saveStudyProgress(db, session.user.id, revision, payload, JSON.stringify(emptyProgress()));
  if (!saved) {
    return Response.json(
      { error: "Прогресс изменён в другой вкладке. Обнови страницу перед продолжением." },
      { status: 409, headers },
    );
  }
  return Response.json({ revision: revision + 1 }, { headers });
}
