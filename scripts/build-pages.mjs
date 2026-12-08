import { cpSync, existsSync, globSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import { spawnSync } from "node:child_process";

const [owner, repository] = (process.env.GITHUB_REPOSITORY || "").split("/");
const basePath = process.env.ORNEK_PAGES_BASE_PATH ?? (repository === owner + ".github.io" ? "" : "/Ornek-Study");
const connectionFile = "public/ornek-account-service.json";
const accountsOrigin = process.env.NEXT_PUBLIC_ORNEK_ACCOUNTS_ORIGIN
  ?? (existsSync(connectionFile) ? JSON.parse(readFileSync(connectionFile, "utf8")).origin : "");

const staged = mkdtempSync(".next-pages-");
try {
  for (const path of ["src", "public", "package.json", "tsconfig.json", "next.config.ts", "postcss.config.mjs"]) {
    cpSync(path, resolve(staged, path), { recursive: true });
  }
  rmSync(resolve(staged, "src/proxy.ts"), { force: true });
  for (const path of ["api", "account", "brand", ...["lab", "library", "notebook"].map(kind => "workspace/" + kind + "/[id]")]) {
    rmSync(resolve(staged, "src/app", path), { recursive: true });
  }
  if (accountsOrigin) {
    const dir = resolve(staged, "src/app/account");
    mkdirSync(dir);
    writeFileSync(resolve(dir, "page.tsx"), 'export { HostedAccountPage as default, metadata } from "@/components/hosted-account-page";\n');
  }
  const result = spawnSync(process.execPath, [resolve("node_modules/next/dist/bin/next"), "build", "--webpack"], {
    cwd: staged, stdio: "inherit",
    env: {
      ...process.env,
      ORNEK_GITHUB_PAGES: "1",
      NEXT_PUBLIC_ORNEK_GUEST: "1",
      NEXT_PUBLIC_ORNEK_BASE_PATH: basePath,
      NEXT_PUBLIC_ORNEK_ACCOUNTS_ORIGIN: accountsOrigin,
    },
  });
  if (result.status !== 0) process.exitCode = result.status || 1;
  else {
    // On Windows, Next's static exporter uses backslashes inside segment
    // filenames. Its browser router requests the same segments joined by dots.
    const output = resolve(staged, "out");
    if (sep === "\\") {
      for (const file of globSync("**/__next.*/**/*.txt", { cwd: output })) {
        const parts = file.split(sep);
        const start = parts.findIndex(part => part.startsWith("__next."));
        if (start < 0 || start === parts.length - 1) continue;
        const flat = join(output, ...parts.slice(0, start), parts.slice(start).join("."));
        renameSync(join(output, file), flat);
      }
    }
    rmSync(resolve("out"), { recursive: true, force: true });
    renameSync(resolve(staged, "out"), resolve("out"));
  }
} finally {
  rmSync(staged, { recursive: true });
}
