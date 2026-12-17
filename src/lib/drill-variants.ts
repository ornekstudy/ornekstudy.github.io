import type { ExamLessonQuestion } from "./exam-lessons";
import type { Localized } from "./exams";
import { chapterFamilies } from "./exam-chapters";
import { expandedFamilies } from "./series/exam";

type Variant = Omit<ExamLessonQuestion, "id">;
type Family = (a: number, b: number) => Variant;
const words = (ru: string, kk: string, en: string): Localized => [ru, kk, en];

function task(prompt: Localized, formula: string, answer: number, hint: Localized, working: string): Variant {
  return { prompt, formula, answer, hint, steps: [{ text: hint, formula: working }] };
}

// The v1 ID encodes the family and both inputs. Keep these recipes stable for saved rounds.
export const variantFamilies: Record<string, Record<string, Family>> = {
  ...chapterFamilies,
  ...expandedFamilies,
  "linear-equations": {
    bothsides: (a, b) => ({
      prompt: words("Найди x.", "x-ті тап.", "What is the value of x?"),
      formula: `${a+1}x+${a}=${a}x+${a+b}`,
      answer: b,
      hint: words("Какой член с x можно вычесть из обеих частей, чтобы справа остались только числа?", "Оң жақта тек сан қалуы үшін екі жақтан да x бар қай мүшені азайтасың?", "Which term can you subtract from both sides to remove x from the right?"),
      mistake: {
        answer: a+b,
        note: words(`Ты нашёл значение x + ${a}. Как убрать прибавку ${a}?`, `Сен x + ${a} мәнін таптың. ${a} санын қалай алып тастайсың?`, `You found x + ${a}. How can you undo the addition of ${a}?`),
      },
      steps: [
        { text: words(`Вычтем ${a}x с обеих сторон. Слева останется один x, потому что ${a+1} − ${a} = 1.`, `Екі жақтан да ${a}x-ті азайтамыз. Сол жақта бір x қалады, өйткені ${a+1} − ${a} = 1.`, `Subtract ${a}x on both sides. One x remains on the left because ${a+1} − ${a} = 1.`), formula: `x+${a}=${a+b}` },
        { text: words("Вычтем оставшееся слагаемое из обеих частей.", "Екі жақтан қалған қосылғышты азайтамыз.", "Subtract the remaining constant from both sides."), formula: `x=${a+b}-${a}=${b}` },
        { text: words("Подставим ответ в обе части исходного уравнения. Получилось одно и то же число.", "Жауапты бастапқы теңдеудің екі жағына қоямыз. Бірдей сан шықты.", "Substitute into both sides of the original equation. They agree."), formula: `${a+1}\\cdot${b}+${a}=${(a+1)*b+a}=${a}\\cdot${b}+${a+b}` },
      ],
    }),
    brackets: (a,b) => task(words("Найди x.", "x-ті тап.", "Solve for x."), `${a}(x-3)=${a*b}`, b+3,
      words("Раздели обе части на коэффициент перед скобками, затем прибавь 3.", "Екі жағын жақша алдындағы санға бөліп, 3-ті қос.", "Divide both sides by the coefficient, then add 3."), `x-3=${b},\\quad x=${b+3}`),
    expression: (a,b) => task(words("Чему равно 2x + 1?", "2x + 1 мәнін тап.", "What is the value of 2x + 1?"), `3x+${a}=${3*b+a}`, 2*b+1,
      words("Найди x, затем подставь его в выражение из вопроса.", "Алдымен x-ті тауып, сұралған өрнекке қой.", "Solve for x, then substitute into the requested expression."), `3x=${3*b},\\quad 2(${b})+1=${2*b+1}`),
    tickets: (a,b) => task(words(`За вход заплатили ${a} долларов, а за каждую игру — 3 доллара. Сколько игр сыграли, если всего потратили ${a+3*b} долларов?`, `Кіру ақысы ${a} доллар, әр ойын 3 доллар. Барлығы ${a+3*b} доллар жұмсалса, неше ойын ойналды?`, `Admission costs $${a} and each game costs $3. How many games can you play for exactly $${a+3*b} in total?`), "", b,
      words("Вычти входную плату и раздели остаток на цену одной игры.", "Кіру ақысын шегеріп, қалғанын бір ойын бағасына бөл.", "Subtract admission and divide what remains by the price per game."), `(${a+3*b}-${a})/3=${b}`),
  },
  "linear-systems": {
    eliminate: (a,b) => task(words("Найди y.", "y-ті тап.", "Find y."), `x+y=${a+b},\\quad x+3y=${a+3*b}`, b,
      words("Вычти первое уравнение из второго, чтобы исключить x.", "x-ті жою үшін екіншісінен бірінші теңдеуді азайт.", "Subtract the first equation from the second to eliminate x."), `2y=${2*b},\\quad y=${b}`),
    combination: (a,b) => task(words("Найди x + y.", "x + y мәнін тап.", "What is x + y?"), `2x+y=${2*a+b},\\quad x+2y=${a+2*b}`, a+b,
      words("Сложи уравнения. Какое выражение получилось трижды?", "Теңдеулерді қос. Қай өрнек үш рет алынды?", "Add the equations. Which expression appears three times?"), `3(x+y)=${3*(a+b)},\\quad x+y=${a+b}`),
    tickets: (a,b) => task(words(`Продано ${a+b} билетов по 2 и 5 долларов. Выручка — ${2*a+5*b} долларов. Сколько билетов продано по 2 доллара?`, `2 және 5 долларлық ${a+b} билет сатылды. Түсім ${2*a+5*b} доллар. 2 долларлық билет нешеу?`, `A theater sells ${a+b} tickets at $2 or $5 each and collects $${2*a+5*b}. How many $2 tickets did it sell?`), "", a,
      words("Представь, что все билеты стоили 5. Каждый дешёвый билет уменьшает выручку на 3.", "Барлық билет 5 доллар тұрды деп ал. Әр арзан билет түсімді 3 долларға кемітеді.", "Imagine all tickets sold for $5. Each cheaper ticket reduces that total by $3."), `(5\\cdot${a+b}-${2*a+5*b})/3=${a}`),
  },
  "linear-functions": {
    slope: (a,b) => task(words("Найди угловой коэффициент прямой через точки A и B.", "A және B арқылы өтетін түзудің көлбеулік коэффициентін тап.", "Find the slope of the line through A and B."), `A(1,${a}),\\quad B(4,${a+3*b})`, b,
      words("Раздели изменение y на изменение x в том же направлении.", "y өзгерісін сол бағыттағы x өзгерісіне бөл.", "Divide the change in y by the change in x, using the same direction."), `m=(${a+3*b}-${a})/(4-1)=${b}`),
    intercept: (a,b) => task(words("Прямая проходит через точку P. Найди c.", "Түзу P нүктесі арқылы өтеді. c-ні тап.", "Line y = mx + c passes through P. Find c."), `y=${a}x+c,\\quad P(2,${2*a+b})`, b,
      words("Подставь координаты точки вместо x и y.", "Нүктенің координаталарын x пен y орнына қой.", "Substitute the point’s coordinates for x and y."), `c=${2*a+b}-2\\cdot${a}=${b}`),
    input: (a,b) => task(words("При каком x функция равна нулю?", "Функция қай x мәнінде нөлге тең?", "For what value of x is f(x) zero?"), `f(x)=${a}x-${a*b}`, b,
      words("Приравняй выражение к нулю и реши уравнение.", "Өрнекті нөлге теңестіріп, теңдеуді шеш.", "Set the expression equal to zero and solve."), `${a}x=${a*b},\\quad x=${b}`),
  },
  "quadratic-equations": {
    rectangle: (a, b) => ({
      prompt: words(`Площадь прямоугольника равна ${a*(a+b)} см². Длина на ${b} см больше ширины. Найди ширину в сантиметрах.`, `Тіктөртбұрыштың ауданы ${a*(a+b)} см². Ұзындығы енінен ${b} см артық. Енін сантиметрмен тап.`, `A rectangle has area ${a*(a+b)} cm². Its length is ${b} cm greater than its width. Find the width in centimeters.`),
      answer: a,
      hint: words("Обозначь ширину через x. Как выразить длину через x и записать произведение сторон?", "Енін x деп белгіле. Ұзындығын x арқылы қалай өрнектеп, қабырғалардың көбейтіндісін жазасың?", "Let x be the width. Write the length in terms of x and multiply the sides."),
      mistake: {
        answer: a+b,
        note: words("Это длина прямоугольника. Какая из двух сторон короче?", "Бұл тіктөртбұрыштың ұзындығы. Екі қабырғаның қайсысы қысқа?", "That is the length. Which side is shorter?"),
      },
      steps: [
        { text: words(`При ширине x длина равна x + ${b}. Умножим ширину на длину и приравняем к площади.`, `Ені x болса, ұзындығы x + ${b}. Ені мен ұзындығының көбейтіндісін ауданға теңестіреміз.`, `If the width is x, the length is x + ${b}. Their product is the area.`), formula: `x(x+${b})=${a*(a+b)}` },
        { text: words(`Перенесём площадь влево. Числа −${a} и ${a+b} в сумме дают ${b}, а при умножении −${a*(a+b)}. Это позволяет разложить трёхчлен на множители.`, `Ауданды сол жаққа көшіреміз. −${a} мен ${a+b} қосындысы ${b}, көбейтіндісі −${a*(a+b)}. Үшмүшені көбейткіштерге жіктейміз.`, `Subtract the area. The numbers −${a} and ${a+b} add to ${b} and multiply to −${a*(a+b)}, so we can factor.`), formula: `x^2+${b}x-${a*(a+b)}=(x-${a})(x+${a+b})=0` },
        { text: words(`Произведение равно нулю, если один из множителей равен нулю. Корень −${a+b} отпадает, ведь ширина положительна. Проверим площадь.`, `Көбейткіштердің бірі нөлге тең. Ені оң болғандықтан, −${a+b} түбірі жарамайды. Ауданды тексереміз.`, `One factor must be zero. Reject −${a+b} because the width is positive. Check the area.`), formula: `x=${a},\\quad ${a}\\cdot${a+b}=${a*(a+b)}` },
      ],
    }),
    root: (a,b) => task(words("Найди положительный корень.", "Оң түбірін тап.", "Find the positive root."), `x^2${b-a<0?b-a:"+"+(b-a)}x-${a*b}=0`.replace("+0x",""), a,
      words("Ищи два множителя, произведение которых даёт свободный член.", "Көбейтіндісі бос мүшеге тең болатын екі көбейткішті ізде.", "Factor the quadratic and check which root is positive."), `(x-${a})(x+${b})=0,\\quad x=${a}\\text{ or }-${b}`),
    sum: (a,b) => task(words("Найди сумму корней.", "Түбірлердің қосындысын тап.", "Find the sum of the roots."), `x^2-${2*a+b}x+${a*(a+b)}=0`, 2*a+b,
      words("В приведённом уравнении сумма корней противоположна коэффициенту при x.", "Келтірілген теңдеуде түбірлер қосындысы x коэффициентіне қарама-қарсы.", "In a monic quadratic the sum of the roots is the negative of the linear coefficient."), `x_1+x_2=-(-${2*a+b})=${2*a+b}`),
    constant: (a,b) => task(words("Число r — корень уравнения. Найди c.", "r саны теңдеудің түбірі. c-ні тап.", "Given that r is a root, find c."), `x^2-${2*a+b}x+c=0,\\quad r=${a}`, a*(a+b),
      words("Подставь известный корень и вырази свободный член.", "Белгілі түбірді қойып, бос мүшені тап.", "Substitute the given root and isolate the constant."), `c=${2*a+b}\\cdot${a}-${a}^2=${a*(a+b)}`),
  },
  "quadratic-inequalities": {
    count: (a,b) => task(words("Сколько целых чисел удовлетворяют неравенству?", "Теңсіздікті неше бүтін сан қанағаттандырады?", "How many integers satisfy the inequality?"), `(x-${a})(x-${a+b})<0`, b-1,
      words("Произведение отрицательно между корнями. Строгий знак исключает оба конца.", "Көбейтінді түбірлер арасында теріс. Қатаң теңсіздікте шеттер кірмейді.", "The product is negative between its roots. Exclude both endpoints."), `${a}<x<${a+b},\\quad N=${a+b}-${a}-1=${b-1}`),
    largest: (a,b) => task(words("Найди наибольшее целое решение.", "Ең үлкен бүтін шешімді тап.", "Find the largest integer solution."), `(x+${a})(x-${b})\\le 0`, b,
      words("Отметь корни. Нестрогий знак позволяет взять правую границу.", "Түбірлерді белгіле. Қатаң емес теңсіздікте оң жақ шеті кіреді.", "Mark the roots. Equality includes the right endpoint."), `-${a}\\le x\\le ${b},\\quad x_{max}=${b}`),
    smallest: (a,b) => task(words("Найди наименьшее целое решение.", "Ең кіші бүтін шешімді тап.", "Find the smallest integer solution."), `-(x+${a})(x-${b})>0`, 1-a,
      words("Убери минус, изменив знак неравенства. Ищи первое целое внутри интервала.", "Минусты алып, теңсіздік белгісін өзгерт. Аралық ішіндегі бірінші бүтін санды тап.", "Negate both sides and reverse the inequality. Take the first integer inside the interval."), `-${a}<x<${b},\\quad x_{min}=-${a}+1=${1-a}`),
  },
  "quadratic-vertex": {
    axis: (a,b) => task(words("Найди абсциссу вершины параболы.", "Парабола төбесінің абсциссасын тап.", "Find the x-coordinate of the vertex."), `y=(x+${a})^2-${b}`, -a,
      words("В вершине выражение внутри квадрата равно нулю.", "Төбеде квадрат ішіндегі өрнек нөлге тең.", "At the vertex the expression inside the square is zero."), `x+${a}=0,\\quad x=-${a}`),
    maximum: (a,b) => task(words("Найди наибольшее значение y.", "y-тің ең үлкен мәнін тап.", "Find the maximum value of y."), `y=${b}-(x-${a})^2`, b,
      words("Квадрат неотрицателен. Какое значение нужно вычесть, чтобы осталось как можно больше?", "Квадрат теріс болмайды. Ең үлкен мән қалуы үшін нені шегеру керек?", "A square cannot be negative. Subtract the smallest possible square."), `x=${a}\\implies y=${b}-0=${b}`),
    minimum: (a,b) => task(words("Найди наименьшее значение функции.", "Функцияның ең кіші мәнін тап.", "Find the minimum value of the function."), `y=x^2-${2*a}x+${a*a+b}`, b,
      words("Выдели полный квадрат. Число, которое останется снаружи, задаёт минимум.", "Толық квадратты бөліп ал. Сыртта қалған сан ең кіші мәнді береді.", "Complete the square. The remaining constant gives the minimum."), `y=(x-${a})^2+${b}\\ge ${b}`),
  },
  percentages: {
    remaining: (a, b) => ({
      prompt: words(`В библиотеке ${500*a} книг. В понедельник выдали ${b}% всех книг, а во вторник 20% оставшихся. Книги пока не возвращали. Сколько книг осталось?`, `Кітапханада ${500*a} кітап бар. Дүйсенбіде барлық кітаптың ${b}%-ы, сейсенбіде қалғанының 20%-ы берілді. Әлі ешкім кітап қайтармады. Неше кітап қалды?`, `A library has ${500*a} books. On Monday, ${b}% are checked out. On Tuesday, 20% of the remaining books are checked out. No books are returned. How many remain?`),
      answer: 4*a*(100-b),
      hint: words("Сначала найди количество книг к утру вторника. От какого числа теперь нужно брать 20%?", "Алдымен сейсенбі таңында қанша кітап қалғанын тап. Енді қай санның 20%-ын аласың?", "Find the count on Tuesday morning. Which number does the 20% apply to?"),
      mistake: {
        answer: 5*a*(80-b),
        note: words("Так получится, если оба процента взять от исходного количества. Во вторник выдают книги из меньшего остатка.", "Екі пайызды да бастапқы саннан алсаң, осылай шығады. Сейсенбіде кітаптар азайған қалдықтан беріледі.", "This uses the original count twice. Tuesday’s percentage applies to the smaller remaining count."),
      },
      steps: [
        { text: words(`После понедельника осталось 100% − ${b}% = ${100-b}% книг. Делим исходное число на 100 и умножаем на ${100-b}.`, `Дүйсенбіден кейін кітаптардың ${100-b}%-ы қалды. Бастапқы санды 100-ге бөліп, ${100-b} санына көбейтеміз.`, `After Monday, ${100-b}% remain. Divide the original count by 100 and multiply by ${100-b}.`), formula: `${500*a}\\cdot\\frac{${100-b}}{100}=${5*a*(100-b)}` },
        { text: words("Во вторник выдали пятую часть остатка, ведь 20% — это одна пятая. Найдём, сколько книг выдали.", "20% дегеніміз бестен бір бөлік. Сейсенбіде қанша кітап берілгенін табу үшін қалдықты беске бөлеміз.", "On Tuesday, 20% means one fifth of the remaining count. Find how many were taken."), formula: `${5*a*(100-b)}\\div5=${a*(100-b)}` },
        { text: words("Вычитаем книги, выданные во вторник, из утреннего остатка.", "Таңғы қалдықтан сейсенбіде берілген кітап санын азайтамыз.", "Subtract Tuesday’s loans from the morning count."), formula: `${5*a*(100-b)}-${a*(100-b)}=${4*a*(100-b)}` },
      ],
    }),
    final: (a,b) => task(words(`Тетрадь стоила ${100*a} ₸. После скидки ${b}% сколько она стоит в тенге?`, `Дәптер ${100*a} ₸ тұрды. ${b}% жеңілдіктен кейін бағасы неше теңге?`, `A notebook costs ${100*a} tenge. What is its price after a ${b}% discount, in tenge?`), "", a*(100-b),
      words("Найди оставшийся процент от исходной цены.", "Бастапқы бағаның қалған пайызын тап.", "Find the remaining percentage of the original price."), `${100*a}\\cdot(100-${b})/100=${a*(100-b)}`),
    initial: (a,b) => task(words(`После скидки ${b}% цена равна ${a*(100-b)} ₸. Сколько тенге товар стоил до скидки?`, `${b}% жеңілдіктен кейін баға ${a*(100-b)} ₸ болды. Бастапқы баға неше теңге?`, `After a ${b}% discount the price is ${a*(100-b)} tenge. Find the original price in tenge.`), "", 100*a,
      words("Новая цена составляет лишь часть исходной. Раздели цену со скидкой на эту долю.", "Жаңа баға бастапқы бағаның бір бөлігі. Жаңа бағаны сол үлеске бөл.", "The sale price is only part of the original. Divide by that fraction."), `${a*(100-b)}\\div\\frac{${100-b}}{100}=${100*a}`),
    rate: (a,b) => task(words(`Цена выросла с ${a*100} до ${a*(100+b)} ₸. На сколько процентов она выросла?`, `Баға ${100*a} теңгеден ${a*(100+b)} теңгеге өсті. Өсім неше пайыз?`, `A price rises from ${a*100} to ${a*(100+b)} tenge. What is the percentage increase?`), "", b,
      words("Раздели прибавку на первоначальную цену и умножь на 100.", "Өсімді бастапқы бағаға бөліп, 100-ге көбейт.", "Divide the increase by the original price and multiply by 100."), `\\frac{${a*(100+b)}-${a*100}}{${100*a}}\\cdot100=${b}\\%`),
  },
  proportions: {
    scale: (a,b) => task(words(`На карте 1 см соответствует ${a} км. Каково расстояние в километрах, если на карте ${b} см?`, `Картада 1 см — ${a} км. Картадағы ${b} см шын мәнінде неше километр?`, `On a map 1 cm represents ${a} km. How many kilometers does ${b} cm represent?`), "", a*b,
      words("Умножь длину на карте на расстояние, соответствующее одному сантиметру.", "Картадағы ұзындықты бір сантиметрге сәйкес қашықтыққа көбейт.", "Multiply the map length by the distance represented by each centimeter."), `${b}\\cdot${a}=${a*b}`),
    unit: (a,b) => task(words(`${a} одинаковых ручек стоят ${a*b*10} ₸. Сколько тенге стоят 3 такие ручки?`, `${a} бірдей қалам ${a*b*10} ₸ тұрады. 3 қалам неше теңге тұрады?`, `${a} identical pens cost ${a*b*10} tenge. How much do 3 pens cost in tenge?`), "", 30*b,
      words("Найди цену одной ручки, затем умножь её на три.", "Бір қаламның бағасын тауып, үшке көбейт.", "Find the unit price and multiply by three."), `(${a*b*10}/${a})\\cdot3=${30*b}`),
    time: (a,b) => task(words(`${a} одинаковых насосов наполняют бак за ${2*b} часов. За сколько часов его наполнят ${2*a} таких насосов?`, `${a} бірдей сорғы ыдысты ${2*b} сағатта толтырады. ${2*a} сорғыға неше сағат керек?`, `${a} identical pumps fill a tank in ${2*b} hours. How many hours would ${2*a} pumps take?`), "", b,
      words("Объём работы постоянен. Произведение числа насосов на время сохраняется.", "Жұмыс көлемі тұрақты. Сорғылар саны мен уақыттың көбейтіндісі өзгермейді.", "The work is fixed, so pumps multiplied by time stays constant."), `t=${a}\\cdot${2*b}/${2*a}=${b}`),
  },
  "arithmetic-mean": {
    missing: (a,b) => task(words(`Среднее трёх чисел равно ${a+b}. Два из них — ${a} и ${a+b}. Найди третье.`, `Үш санның орташа мәні ${a+b}. Екеуі ${a} және ${a+b}. Үшіншісін тап.`, `Three numbers have mean ${a+b}. Two are ${a} and ${a+b}. Find the third.`), "", a+2*b,
      words("Умножь среднее на число значений и вычти известные числа.", "Орташа мәнді сандар санына көбейтіп, белгілі сандарды шегер.", "Multiply the mean by the count, then subtract the known values."), `3\\cdot${a+b}-${a}-${a+b}=${a+2*b}`),
    combined: (a,b) => task(words(`У двух учеников средний балл ${a}, у четырёх других — ${a+3*b}. Каков средний балл всех шестерых?`, `Екі оқушының орташа ұпайы ${a}, басқа төрт оқушынікі ${a+3*b}. Алтауына ортақ орташа ұпайды тап.`, `Two students average ${a} points and four others average ${a+3*b}. Find the mean for all six.`), "", a+2*b,
      words("Восстанови сумму баллов каждой группы и раздели общую сумму на шесть.", "Әр топтың ұпай қосындысын тауып, жалпы қосындыны алтыға бөл.", "Recover each group’s total and divide the combined total by six."), `(2\\cdot${a}+4\\cdot${a+3*b})/6=${a+2*b}`),
    change: (a,b) => task(words(`В наборе ${a} чисел одно значение увеличили на ${a*b}. На сколько увеличится среднее?`, `${a} санның біреуін ${a*b} бірлікке арттырды. Орташа мән қаншаға өседі?`, `One entry in a list of ${a} numbers increases by ${a*b}. By how much does the mean increase?`), "", b,
      words("Изменение суммы распределяется поровну между всеми значениями.", "Қосынды өзгерісін барлық сандарға бірдей бөл.", "Spread the change in the total evenly across all entries."), `\\Delta=\\frac{${a*b}}{${a}}=${b}`),
  },
};
