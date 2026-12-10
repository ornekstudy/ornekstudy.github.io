// Keep the intended lesson in the account URL, so refresh and separate tabs
// preserve their own destinations. Only return to learning routes on this site.
const studyPath = /^\/(?:today|questions|progress|dashboard|analytics|path|planner|tree|training|practice|learn|preparation|mock-exams|demo|setup|settings|workspace|graph|preview)(?:\/[\w-]+)*\/?$/;

export function studyDestination(value: string | null): string | null {
  if (!value || value.length > 2048 || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  const url = new URL(value, "https://ornek.invalid");
  return url.origin === "https://ornek.invalid" && studyPath.test(url.pathname)
    ? url.pathname + url.search + url.hash : null;
}

export function accountEntry(destination: string, register = false) {
  const query = new URLSearchParams({ next: studyDestination(destination) ?? "/today" });
  if (register) query.set("mode", "register");
  return "/account?" + query;
}
