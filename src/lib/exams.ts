import { readPractice, type PracticeRun } from "./practice-run";
import { parseNumericAnswer, isCorrectAnswer } from "./answers";
import { readRuns, type TrainingRun } from "./training";
import { readFollowup, type LessonFollowup } from "./linear-review";
import { parseDate } from "./dates";
import { examLessonPositionId, examLessonQuestions, examTopics, findExamTopic, type ExamTopic } from "./exam-lessons";

export type Locale = "ru" | "kk" | "en";
export type Localized = readonly [ru: string, kk: string, en: string];
const localeIndex = { ru: 0, kk: 1, en: 2 } as const;
export const localize = (value: Localized, locale: Locale) => value[localeIndex[locale]];

export const trackIds = ["sat-math", "unt-profile", "unt-literacy"] as const;
export type TrackId = typeof trackIds[number];
export type ExamLanguage = Locale;
type Domain = { id: string; name: Localized; skills: readonly string[]; schoolLessonId?: string };
type ExamTrack = {
  exam: "digital-sat" | "kz-unt";
  name: Localized;
  languages: readonly ExamLanguage[];
  target: { min: number; max: number; step: number };
  domains: readonly Domain[];
  source: string;
  practiceSource: string;
};
export const examTracks: Record<TrackId, ExamTrack> = {
  "sat-math": {
    exam: "digital-sat",
    name: ["SAT Math", "SAT Math", "SAT Math"],
    languages: ["en"],
    target: { min: 200, max: 800, step: 10 },
    domains: [
      { id: "algebra", name: ["Алгебра", "Алгебра", "Algebra"], skills: ["linear-equations", "linear-functions", "linear-systems", "linear-inequalities"] },
      { id: "advanced", name: ["Продвинутая математика", "Жоғары деңгейлі математика", "Advanced Math"], skills: ["equivalent-expressions", "nonlinear-equations", "nonlinear-functions"], schoolLessonId: "quadratic" },
      { id: "data", name: ["Решение задач и анализ данных", "Есеп шығару және деректерді талдау", "Problem-Solving and Data Analysis"], skills: ["ratios", "percentages", "statistics", "probability"], schoolLessonId: "probability" },
      { id: "geometry", name: ["Геометрия и тригонометрия", "Геометрия және тригонометрия", "Geometry and Trigonometry"], skills: ["area-volume", "triangles", "right-triangle-trig", "circles"], schoolLessonId: "trigonometry" },
    ],
    source: "https://satsuite.collegeboard.org/sat/whats-on-the-test/math",
    practiceSource: "https://satsuite.collegeboard.org/practice/practice-tests/bluebook",
  },
  "unt-profile": {
    exam: "kz-unt",
    name: ["ЕНТ · Профильная математика", "ҰБТ · Бейіндік математика", "UNT · Profile Mathematics"],
    languages: ["ru", "kk"],
    target: { min: 0, max: 50, step: 1 },
    domains: [
      { id: "expressions", name: ["Числа и выражения", "Сандар мен өрнектер", "Numbers and expressions"], skills: ["powers", "algebraic-expressions"] },
      { id: "equations", name: ["Уравнения и неравенства", "Теңдеулер мен теңсіздіктер", "Equations and inequalities"], skills: ["quadratic-equations", "systems", "inequalities"], schoolLessonId: "quadratic" },
      { id: "functions", name: ["Функции и начала анализа", "Функциялар және анализ бастамалары", "Functions and introductory analysis"], skills: ["functions", "sequences", "derivatives"], schoolLessonId: "derivative" },
      { id: "geometry", name: ["Геометрия", "Геометрия", "Geometry"], skills: ["plane-geometry", "solid-geometry"] },
    ],
    source: "https://testcenter.kz/?page_id=15094&lang=ru",
    practiceSource: "https://new.testcenter.kz/?lang=ru&page_id=28651",
  },
  "unt-literacy": {
    exam: "kz-unt",
    name: ["ЕНТ · Математическая грамотность", "ҰБТ · Математикалық сауаттылық", "UNT · Mathematical Literacy"],
    languages: ["ru", "kk"],
    target: { min: 0, max: 10, step: 1 },
    domains: [
      { id: "quantitative", name: ["Количественные задачи", "Сандық есептер", "Quantitative reasoning"], skills: ["percentages", "proportions"] },
      { id: "data", name: ["Данные и закономерности", "Деректер мен заңдылықтар", "Data and patterns"], skills: ["read-tables", "patterns", "logic"] },
      { id: "measurement", name: ["Измерения и геометрия", "Өлшемдер және геометрия", "Measurement and geometry"], skills: ["units", "area-volume"] },
    ],
    source: "https://testcenter.kz/?page_id=15094&lang=ru",
    practiceSource: "https://new.testcenter.kz/?lang=ru&page_id=28651",
  },
};

export type ExamGoal = {
  target: number | null;
  weeks: number;
  weeklyMinutes: number;
  start: string;
  language: ExamLanguage;
};
export type ExamPreparation = {
  version: 1;
  // Kept for existing saves. Access and recommendations are based on each track's own data.
  active: TrackId | null;
  goals: Partial<Record<TrackId, ExamGoal>>;
  answers: Record<string, string>;
  practiceRuns?: Record<string, PracticeRun>;
  runs?: Record<string, TrainingRun>;
  followup?: LessonFollowup;
  skippedTopics?: Record<string, string[]>;
};
export function emptyPreparation(): ExamPreparation {
  return { version: 1, active: null, goals: {}, answers: {} };
}
export function isTrackId(value: unknown): value is TrackId {
  return trackIds.some(id => id === value);
}
function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
function integer(value: unknown, min: number, max: number): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
}
export function validGoal(track: TrackId, goal: unknown): goal is ExamGoal {
  if (!isRecord(goal) || typeof goal.start !== "string") return false;
  const { min, max, step } = examTracks[track].target;
  try { if (parseDate(goal.start).getFullYear() > 9998) return false; } catch { return false; }
  return (goal.target === null || (integer(goal.target, min, max) && (goal.target - min) % step === 0))
    && integer(goal.weeks, 1, 52)
    && integer(goal.weeklyMinutes, 15, 1260)
    && examTracks[track].languages.some(lang => lang === goal.language);
}

type Sample = {
  id: string;
  track: TrackId;
  skill: string;
  title: Localized;
  hint: Localized;
  prompt: Partial<Record<ExamLanguage, string>>;
  formula?: string;
  options?: readonly string[];
  answer: number;
  worked: Localized;
};
export const samples: readonly Sample[] = [
  {
    id: "sat-linear-1-v1", track: "sat-math", skill: "linear-equations",
    title: ["Линейное уравнение со скобками", "Жақшасы бар сызықтық теңдеу", "A linear equation with parentheses"],
    hint: ["Сначала убери +5: какое действие нужно выполнить с обеими частями?", "Алдымен +5-тен құтыл: теңдеудің екі жағына қандай амал қолданасың?", "Start with the +5. Which operation removes it from both sides?"],
    prompt: { en: "What value of x satisfies the equation shown?" },
    formula: "3(x-2)+5=20", options: ["5", "6", "7", "9"], answer: 7,
    worked: ["Вычти 5 из обеих частей: 3(x − 2) = 15. Раздели на 3: x − 2 = 5. Прибавь 2: x = 7.",
      "Екі жақтан 5-ті азайт: 3(x − 2) = 15. 3-ке бөл: x − 2 = 5. 2-ні қос: x = 7.",
      "Subtract 5 from both sides: 3(x − 2) = 15. Divide by 3: x − 2 = 5. Add 2: x = 7."],
  },
  {
    id: "sat-systems-1-v1", track: "sat-math", skill: "linear-systems",
    title: ["Система уравнений: цена карандаша", "Теңдеулер жүйесі: қарындаш бағасы", "A system of equations: the price of a pencil"],
    hint: ["Сравни цену набора из двух тетрадей и двух карандашей с ценой второго набора. Чем отличаются наборы?", "Екі дәптер мен екі қарындаштың бағасын екінші жинақтың бағасымен салыстыр. Екі жинақтың айырмасы неде?", "Compare the price of two notebooks and two pencils with the second bundle. How do the bundles differ?"],
    prompt: { en: "A notebook and a pencil cost $7 together. Two notebooks and three pencils cost $17. What is the cost of one pencil, in dollars?" },
    answer: 3,
    worked: ["Если n — цена тетради, а p — цена карандаша, то n + p = 7 и 2n + 3p = 17. Вычти удвоенное первое уравнение из второго: p = 17 − 14 = 3.",
      "n — дәптердің, p — қарындаштың бағасы болсын. Сонда n + p = 7 және 2n + 3p = 17. Екінші теңдеуден бірінші теңдеудің екі есесін азайт: p = 17 − 14 = 3.",
      "Let n and p be the notebook and pencil prices. Then n + p = 7 and 2n + 3p = 17. Subtract twice the first equation from the second: p = 17 − 14 = 3."],
  },
  {
    id: "unt-quadratic-1-v1", track: "unt-profile", skill: "quadratic-equations",
    title: ["Сумма корней квадратного уравнения", "Квадрат теңдеу түбірлерінің қосындысы", "The sum of a quadratic’s roots"],
    hint: ["Для разложения на множители ищи два числа, произведение которых равно 14, а сумма равна 9.", "Көбейткіштерге жіктеу үшін көбейтіндісі 14-ке, қосындысы 9-ға тең екі сан ізде.", "Look for two numbers whose product is 14 and whose sum is 9."],
    prompt: { ru: "Найди сумму корней уравнения.", kk: "Теңдеу түбірлерінің қосындысын тап." },
    formula: "x^2-9x+14=0", options: ["2", "7", "9", "14"], answer: 9,
    worked: ["Разложи левую часть: (x − 2)(x − 7). Корни 2 и 7, их сумма равна 9.",
      "Сол жақты көбейткіштерге жікте: (x − 2)(x − 7). Түбірлері 2 және 7, қосындысы 9.",
      "Factor the left-hand side: (x − 2)(x − 7). The roots are 2 and 7, so their sum is 9."],
  },
  {
    id: "unt-percent-1-v1", track: "unt-literacy", skill: "percentages",
    title: ["Проценты: цена до скидки", "Пайыздар: жеңілдікке дейінгі баға", "Percentages: the price before a discount"],
    hint: ["Прими исходную цену за 100%. Какую долю этой цены заплатили после скидки?", "Бастапқы бағаны 100% деп ал. Жеңілдіктен кейін оның қандай бөлігін төледі?", "Treat the original price as 100%. What fraction of that price was paid after the discount?"],
    prompt: { ru: "После скидки 15% рюкзак стоит 10 200 тенге. Какова исходная цена в тенге?",
      kk: "15% жеңілдіктен кейін сөмке 10 200 теңге тұрады. Бастапқы бағасы неше теңге?" },
    options: ["10 500", "11 730", "12 000", "12 750"], answer: 12000,
    worked: ["10 200 тенге — это 85% исходной цены. Раздели 10 200 на 0,85: получится 12 000 тенге.",
      "10 200 теңге — бастапқы бағаның 85%-ы. 10 200-ді 0,85-ке бөл: 12 000 теңге шығады.",
      "10,200 tenge is 85% of the original price. Divide 10,200 by 0.85 to get 12,000 tenge."],
  },
];
export function sampleResult(sample: Pick<Sample, "answer" | "options">, answer: string) {
  const numeric = sample.options ? answer.replaceAll(" ", "") : answer;
  if (sample.options && !sample.options.includes(answer)) return null;
  if (parseNumericAnswer(numeric) === null) return null;
  return isCorrectAnswer(numeric, sample.answer);
}

export function trackPractice(exam: ExamPreparation, track: TrackId) {
  const questions = samples.filter(sample => sample.track === track);
  const checked = questions.filter(sample => exam.answers[sample.id] !== undefined);
  return { questions, checked };
}

export function examLessonProgress(exam: ExamPreparation, { practice, check }: ExamTopic) {
  const isAnswered = (question: { id: string }) => exam.answers[question.id] !== undefined;
  const firstPractice = practice.findIndex(question => !isAnswered(question));
  const firstCheck = check.findIndex(question => !isAnswered(question));
  return {
    firstPractice,
    firstCheck,
    answered: [...practice, ...check].filter(isAnswered).length,
    total: practice.length + check.length,
    complete: firstPractice === -1 && firstCheck === -1,
    correctChecks: check.filter(question => isAnswered(question) && sampleResult(question, exam.answers[question.id])).length,
    answeredChecks: check.filter(isAnswered).length,
  };
}

export function examTrackTopics(exam: ExamPreparation, track: TrackId) {
  return examTopics[track].map(topic => {
    const status = examLessonProgress(exam, topic);
    const skipped = !status.complete && Object.hasOwn(exam.skippedTopics ?? {}, topic.id);
    return { topic, status, skipped };
  });
}

export function examTopicStarted(entry: ReturnType<typeof examTrackTopics>[number], positions: Record<string, string>) {
  return entry.status.answered > 0 || Object.hasOwn(positions, examLessonPositionId(entry.topic));
}

export function nextExamTopic(exam: ExamPreparation, track: TrackId, positions: Record<string, string> = {}) {
  const remaining = examTrackTopics(exam, track).filter(entry => !entry.status.complete && !entry.skipped);
  return remaining.find(entry => examTopicStarted(entry, positions)) ?? remaining[0];
}

export function topicCheckResult(topic: ExamTopic, answers: readonly string[]) {
  if (answers.length !== topic.quickCheck.length) return null;
  let correct = 0;
  for (const [index, question] of topic.quickCheck.entries()) {
    const submitted = answers[index];
    if (typeof submitted !== "string" || submitted.length > 128) return null;
    const value = parseNumericAnswer(submitted);
    if (value === null) return null;
    const matches = Number.isInteger(question.answer) ? value === question.answer : isCorrectAnswer(submitted, question.answer);
    if (matches) correct++;
  }
  return correct;
}

export function skipExamTopic(exam: ExamPreparation, topic: ExamTopic, answers: readonly string[]): ExamPreparation {
  const entry = examTrackTopics(exam, topic.track).find(entry => entry.topic.id === topic.id);
  if (!entry || entry.skipped || entry.status.complete || topicCheckResult(entry.topic, answers) !== entry.topic.quickCheck.length)
    return exam;
  return { ...exam, skippedTopics: { ...exam.skippedTopics, [topic.id]: [...answers] } };
}

export function startedExamTracks(exam: ExamPreparation, positions: Record<string, string> = {}) {
  return trackIds.filter(track =>
    exam.goals[track] || Object.values(exam.runs ?? {}).some(run => run.track === track) || trackPractice(exam, track).checked.length > 0 ||
    examTrackTopics(exam, track).some(entry => entry.skipped || examTopicStarted(entry, positions))
  );
}

const examQuestionsById = new Map([...samples, ...examLessonQuestions].map(question => [question.id, question]));

export function readPreparation(value: unknown): ExamPreparation {
  if (value === undefined) return emptyPreparation();
  if (!isRecord(value) || value.version !== 1 || !isRecord(value.goals) || !isRecord(value.answers))
    throw new Error("Invalid exam preparation data");
  const goals: ExamPreparation["goals"] = {};
  for (const [track, goal] of Object.entries(value.goals)) {
    if (!isTrackId(track) || !validGoal(track, goal)) throw new Error("Invalid exam goal");
    goals[track] = goal;
  }
  const answers: ExamPreparation["answers"] = {};
  for (const [id, answer] of Object.entries(value.answers)) {
    const sample = examQuestionsById.get(id);
    if (!sample || typeof answer !== "string" || answer.length > 128 || sampleResult(sample, answer) === null)
      throw new Error("Invalid sample answer");
    answers[id] = answer;
  }
  if (value.active !== null && (!isTrackId(value.active) || !goals[value.active]))
    throw new Error("Invalid active exam track");
  const skippedTopics: Record<string, string[]> = {};
  if (value.skippedTopics !== undefined) {
    if (!isRecord(value.skippedTopics)) throw new Error("Invalid skipped topics");
    for (const [id, responses] of Object.entries(value.skippedTopics)) {
      const topic = findExamTopic(id);
      if (!topic || !Array.isArray(responses) || !responses.every(answer => typeof answer === "string") ||
        topicCheckResult(topic, responses) !== topic.quickCheck.length)
        throw new Error("Invalid topic check answers");
      skippedTopics[id] = responses;
    }
  }
  return {
    version: 1, active: value.active, goals, answers,
    ...(value.practiceRuns === undefined ? {} : { practiceRuns: readPractice(value.practiceRuns) }),
    ...(value.runs === undefined ? {} : { runs: readRuns(value.runs) }),
    ...(value.followup === undefined ? {} : { followup: readFollowup(value.followup) }),
    ...(Object.keys(skippedTopics).length ? { skippedTopics } : {}),
  };
}

export function importGuestPreparation(account: ExamPreparation, guest: ExamPreparation): ExamPreparation {
  const skippedTopics = { ...guest.skippedTopics, ...account.skippedTopics };
  return {
    version: 1,
    active: account.active ?? guest.active,
    goals: { ...guest.goals, ...account.goals },
    answers: { ...guest.answers, ...account.answers },
    ...(account.practiceRuns || guest.practiceRuns ? { practiceRuns: { ...guest.practiceRuns, ...account.practiceRuns } } : {}),
    ...(account.runs || guest.runs ? { runs: { ...guest.runs, ...account.runs } } : {}),
    ...(account.followup || guest.followup ? { followup: { ...guest.followup, ...account.followup } } : {}),
    ...(Object.keys(skippedTopics).length ? { skippedTopics } : {}),
  };
}
