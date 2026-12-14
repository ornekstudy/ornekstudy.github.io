import { localize, type Locale } from "@/lib/exams";

export function ExamFigure({ id, locale }: { id: string; locale: Locale }) {
  const size = { display: "block", width: "100%", maxWidth: 360, margin: "16px auto", color: "var(--text)" };
  const meter = locale === "en" ? "m" : "м";
  const cm = locale === "en" ? "cm" : "см";
  if (id === "boundary-length") return (
    <svg role="img" aria-label={localize(["Стена сверху, вход шириной 2 м посередине нижней стороны. Синим показана сетка.", "Жоғарыда қабырға, төменде ені 2 м кіреберіс. Көк сызық — тор.", "Wall above, 2 m entrance below. The blue line marks the fence."],locale)}
      viewBox="0 0 300 178" style={size} fill="currentColor" textAnchor="middle" fontSize={13}>
      <rect x="46" y="31" width="208" height="104" fill="var(--math-wash)"/>
      <path d="M124 135H46V31M254 31V135H176" fill="none" stroke="var(--accent)" strokeWidth={5} strokeLinecap="round"/>
      <path d="M40 31H260" stroke="currentColor" strokeWidth={8}/>
      <text x="150" y="16">{localize(["Здание","Ғимарат","Building"],locale)} · 8 {meter}</text>
      <text x="23" y="88">4 {meter}</text><text x="277" y="88">4 {meter}</text>
      <path d="M128 135H172" stroke="currentColor" strokeDasharray="3 4"/>
      <text x="150" y="158">{localize(["Вход","Кіреберіс","Entrance"],locale)} · 2 {meter}</text>
    </svg>
  );
  if (id === "area-scale") return (
    <svg role="img" aria-label={localize(["Сетка 6 на 4. Две верхние клетки справа занимает киоск.", "Тор 6 да 4. Жоғарғы оң жақтағы екі торкөзде дүңгіршек.", "Six by four grid with a kiosk occupying the top right two cells."],locale)}
      style={size} viewBox="0 0 300 198" fill="currentColor" textAnchor="middle" fontSize={13}>
      <text x="150" y="17">6 {cm}</text><text x="22" y="102">4 {cm}</text>
      <rect x="48" y="30" width="204" height="136" fill="var(--math-wash)"/>
      <rect x="184" y="30" width="68" height="34" fill="var(--accent)" opacity=".32"/>
      <path d="M48 30H252V166H48ZM48 64H252M48 98H252M48 132H252M82 30V166M116 30V166M150 30V166M184 30V166M218 30V166" stroke="currentColor" opacity=".45" fill="none"/>
      <path d="M184 30H252V64H184Z" stroke="var(--accent)" fill="none" strokeWidth={2}/>
      <text x="150" y="119">{localize(["Газон","Көгал","Lawn"],locale)}</text>
      <text x="218" y="51" fontWeight={600}>{localize(["Киоск","Дүңгіршек","Kiosk"],locale)}</text>
      <text x="150" y="188">1 {cm} → 5 {meter}</text>
    </svg>
  );
  if (id === "sat-vertex") return (
    <svg role="img" aria-label={localize(["Парабола с максимумом 9 при x = 3 и нулями 0 и 6.", "Параболаның ең үлкен мәні 9, x = 3. Нөлдері 0 мен 6.", "Parabola with maximum 9 at x = 3 and zeros at 0 and 6."],locale)}
      viewBox="0 0 300 200" style={size} fill="currentColor" fontSize={13}>
      <path d="M16 170H285M36 184V12" fill="none" stroke="currentColor"/>
      <path d="M36 35H150V170" stroke="currentColor" strokeDasharray="4 4" opacity=".65" fill="none"/>
      <path d="M36 170Q150 -100 264 170" fill="none" stroke="var(--accent)" strokeWidth={3}/>
      <circle cx="150" cy="35" r="5" fill="var(--accent)"/>
      <text x="150" y="22" textAnchor="middle">(3, 9)</text>
      <text x="18" y="39">9</text><text x="23" y="185">0</text><text x="146" y="186">3</text><text x="260" y="186">6</text>
      <text x="282" y="160">x</text><text x="45" y="17">y</text>
    </svg>
  );
  return null;
}
