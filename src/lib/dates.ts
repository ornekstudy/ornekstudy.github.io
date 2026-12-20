/** Calendar dates use the browser's local timezone, including across DST changes. */
export function dateKey(date: Date): string {
  if (Number.isNaN(date.getTime())) throw new RangeError("Invalid date");
  return `${String(date.getFullYear()).padStart(4, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function todayKey(): string {
  return dateKey(new Date());
}

export function parseDate(key: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key))
    throw new RangeError("Invalid calendar date");
  const [year, month, day] = key.split("-").map(Number);
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(12, 0, 0, 0);
  if (dateKey(date) !== key) throw new RangeError("Invalid calendar date");
  return date;
}

export function addDays(key: string, amount: number): string {
  if (!Number.isInteger(amount))
    throw new RangeError("Day offset must be an integer");
  const date = parseDate(key);
  date.setDate(date.getDate() + amount);
  return dateKey(date);
}

export function weekDays(anchor: string = todayKey()): string[] {
  const offset = (parseDate(anchor).getDay() + 6) % 7;
  const monday = addDays(anchor, -offset);
  return Array.from({ length: 7 }, (_, index) => addDays(monday, index));
}

// Some Chromium builds resolve kk to a partial locale with labels such as "M12".
export function studyDate(key:string,locale:"ru"|"kk"|"en",options:Intl.DateTimeFormatOptions) {
  const date=parseDate(key);
  if(locale!=="kk")return new Intl.DateTimeFormat(locale,options).format(date);
  const weekdays=["жексенбі","дүйсенбі","сейсенбі","сәрсенбі","бейсенбі","жұма","сенбі"];
  const short=["Жс","Дс","Сс","Ср","Бс","Жм","Сб"];
  const months=["қаңтар","ақпан","наурыз","сәуір","мамыр","маусым","шілде","тамыз","қыркүйек","қазан","қараша","желтоқсан"];
  const wd=options.weekday && (options.weekday==="long"?weekdays:short)[date.getDay()];
  const month=months[date.getMonth()];
  const parts=[options.day&&date.getDate(),options.month&&(options.month==="short"?month.slice(0,3):month),options.year&&date.getFullYear()];
  return [wd,parts.filter(Boolean).join(" ")].filter(Boolean).join(", ");
}

export function formatDate(
  key: string,
  options?: Intl.DateTimeFormatOptions,
): string {
  return new Intl.DateTimeFormat(
    "ru-RU",
    options ?? { day: "numeric", month: "long" },
  ).format(parseDate(key));
}
