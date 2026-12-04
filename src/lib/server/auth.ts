import { betterAuth } from "better-auth";
import { getMigrations } from "better-auth/db/migration";
import { username } from "better-auth/plugins";
import { usernamePattern } from "../username-credentials";
import { usernameAccounts } from "./username-accounts";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { randomBytes } from "node:crypto";

import { appOrigin, emailEnabled, localOrigin, sendAccountMail } from "./account-mail";
import { migrateStudyDatabase, openStudyDatabase, postgresConnectionString, type StudyDatabase } from "./study-database";
import { studySiteOrigin } from "../published-site";
import { isHostedAuthRequest } from "./study-cors";

export { appOrigin };
export const googleEnabled = !!(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
);
function secret() {
  if (process.env.BETTER_AUTH_SECRET) return process.env.BETTER_AUTH_SECRET;
  if (
    !["127.0.0.1", "localhost", "[::1]"].includes(new URL(appOrigin).hostname)
  )
    throw new Error("Set BETTER_AUTH_SECRET before hosting.");
  const path = resolve(process.env.ORNEK_DATA_DIR || "data", ".auth-secret");
  try {
    writeFileSync(path, randomBytes(48).toString("base64url"), {
      flag: "wx",
      mode: 0o600,
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
  }
  return readFileSync(path, "utf8");
}
function makeAuth(db: StudyDatabase) {
  return betterAuth({
    appName: "Ornek Study",
    baseURL: appOrigin,
    secret: secret(),
    database: db,
    trustedOrigins: request => request && isHostedAuthRequest(request) ? [appOrigin, studySiteOrigin] : [appOrigin],
    plugins: [
      username({ minUsernameLength: 3, maxUsernameLength: 24, usernameValidator: value => usernamePattern.test(value) }),
      usernameAccounts(),
    ],
    emailAndPassword: {
      enabled: true,
      disableSignUp: !localOrigin && !emailEnabled,
      minPasswordLength: 10,
      maxPasswordLength: 128,
      requireEmailVerification: emailEnabled,
      ...(emailEnabled ? {
        resetPasswordTokenExpiresIn: 30 * 60,
        revokeSessionsOnPasswordReset: true,
        sendResetPassword: ({ user, url }, request) => sendAccountMail({ kind: "reset", email: user.email, url, request }),
      } : {}),
    },
    ...(emailEnabled ? {
      emailVerification: {
        expiresIn: 60 * 60,
        autoSignInAfterVerification: false,
        sendVerificationEmail: ({ user, url }, request) => sendAccountMail({ kind: "verify", email: user.email, url, request }),
      },
    } : {}),
    advanced: {
      ...(studySiteOrigin ? {
        useSecureCookies: true,
        defaultCookieAttributes: { httpOnly: true, secure: true, sameSite: "none", partitioned: true },
      } : {}),
      ...(process.env.VERCEL === "1" ? {
        ipAddress: { ipAddressHeaders: ["x-vercel-forwarded-for"] },
      } : {}),
      ...(process.env.SITE_ID ? {
        ipAddress: { ipAddressHeaders: ["x-nf-client-connection-ip"] },
      } : {}),
      ...(emailEnabled && !process.env.SITE_ID && process.env.VERCEL !== "1" ? {
        backgroundTasks: { handler(promise) { void promise; } },
      } : {}),
    },
    socialProviders: googleEnabled
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
          },
        }
      : {},
    account: { accountLinking: { enabled: false } },
    rateLimit: {
      enabled: true,
      ...(studySiteOrigin ? { storage: "database" as const } : {}),
      window: 60,
      max: 100,
      customRules: {
        "/register-username": { window: 60, max: 5 },
        "/sign-in/username": { window: 60, max: 10 },
        "/recover-username": { window: 60, max: 5 },
        "/renew-recovery-codes": { window: 60, max: 5 },
        "/sign-in/email": { window: 60, max: 10 },
        "/sign-up/email": { window: 60, max: 5 },
        "/send-verification-email": { window: 60, max: 4 },
        "/request-password-reset": { window: 60, max: 4 },
        "/reset-password": { window: 60, max: 10 },
      },
    },
  });
}
type Services = { db: StudyDatabase; auth: ReturnType<typeof makeAuth> };
const globalServices = globalThis as unknown as {
  ornekServices?: Promise<Services>;
};
export function getServices(): Promise<Services> {
  return (globalServices.ornekServices ??= (async () => {
    if (studySiteOrigin && !localOrigin && (!postgresConnectionString() || !appOrigin.startsWith("https://")))
      throw new Error("Hosted accounts require HTTPS and a persistent PostgreSQL database.");
    const db = openStudyDatabase();
    const auth = makeAuth(db);
    await migrateStudyDatabase(db, async () => {
      const migration = await getMigrations(auth.options);
      await migration.runMigrations();
    });
    return { db, auth };
  })().catch((error) => {
    globalServices.ornekServices = undefined;
    throw error;
  }));
}
