import { defineLesson, problem, step, type Family } from "./chapter";

export const vertices = {
  peak:(a,b)=>problem(
    ["Найди наибольшее значение функции.", "Функцияның ең үлкен мәнін тап.", "What is the maximum value of f?"],
    `f(x)=${a+b}-(x-${a})^2`,a+b,
    ["Какой наименьший квадрат можно вычесть?", "Ең аз қандай квадратты азайтуға болады?", "What is the least square you could subtract?"],
    a,["Это x в вершине. Вопрос о значении функции. Подставь этот x.", "Бұл төбенің x координатасы. Оны функцияға қой.", "That is the input at the peak. Substitute it to find the output."],
    step(["Квадрат не меньше нуля, поэтому вычитание может только уменьшить значение или оставить его прежним.", "Квадрат теріс емес, сондықтан азайтқанда мән артпайды.", "A square is nonnegative, so subtracting it cannot increase the value."],`f(x)\\le ${a+b}`),
    step(["В вершине вычитаем ноль.", "Төбеде нөлді азайтамыз.", "At the peak we subtract zero."],`f(${a})=${a+b}-0=${a+b}`)),
  where:(a,b)=>problem(
    ["При каком значении x функция достигает минимума?", "Функция қай x мәнінде ең кіші болады?", "For what value of x does g reach its minimum?"],
    `g(x)=(x+${a})^2+${b}`,-a,
    ["Какое число обнулит скобку?", "Жақша қай санда нөлге тең?", "What input makes the parentheses zero?"],
    b,["Это наименьшее значение g. Найди входное x.", "Бұл g-дің ең кіші мәні. x-ті тап.", "That is the minimum output. Find its input."],
    step(["Минимум наступает, когда квадрат равен нулю.", "Квадрат нөлге тең болғанда минимум болады.", "The minimum occurs when the square is zero."],`x+${a}=0\\Rightarrow x=-${a}`),
    step(["Проверь подстановкой. В ответ запиши x.", "Орнына қойып тексер. Жауапқа x-ті жаз.", "Substitute to verify. Report the input."],`g(-${a})=0+${b}=${b}`)),
  axis:(a,b)=>problem(
    ["Какова x-координата вершины параболы?", "Парабола төбесінің x координатасы қандай?", "What is the x-coordinate of the vertex of the parabola?"],
    `y=(x+${a})(x-${a+2*b})`,b,
    ["Найди середину между двумя нулями.", "Екі нөлдің ортасын тап.", "Find the midpoint of the two zeros."],
    a+b,["Это половина ширины между корнями. Отложи её от левого корня.", "Бұл түбірлер аралығының жартысы. Оны сол жақ түбірден бастап өлше.", "That is half the gap. Start that far from the left root."],
    step(["Обнули каждый множитель.", "Әр көбейткішті нөлге теңестір.", "Set each factor to zero."],`x_1=-${a},\\quad x_2=${a+2*b}`),
    step(["Ось симметрии проходит ровно посередине.", "Симметрия осі дәл ортадан өтеді.", "The symmetry axis lies halfway between them."],`x=\\frac{-${a}+${a+2*b}}{2}=${b}`)),
  complete:(a,b)=>problem(
    ["Каково минимальное значение функции?", "Функцияның ең кіші мәні қандай?", "What is the minimum value of the function?"],
    `h(x)=x^2-${2*a}x+${a*a+b}`,b,
    ["Чтобы собрать квадрат, возьми половину коэффициента при x.", "Толық квадрат үшін x коэффициентінің жартысын ал.", "Halve the linear coefficient to complete the square."],
    a*a+b,["Это значение при x = 0. Вершина смещена вправо.", "Бұл x = 0 кезіндегі мән. Төбе оңға ығысқан.", "That is the value at zero. The vertex is farther right."],
    step(["Квадрат забирает часть свободного члена.", "Толық квадрат бос мүшенің бір бөлігін қамтиды.", "The square uses part of the constant."],`(x-${a})^2=x^2-${2*a}x+${a*a}`),
    step(["Остаток и есть минимум, потому что квадрат может стать нулём.", "Қалдық — минимум, себебі квадрат нөл бола алады.", "The remainder is the minimum because the square can reach zero."],`h(x)=(x-${a})^2+${b}\\ge ${b}`)),
} satisfies Record<string, Family>;

export const vertexLesson=defineLesson("sat-vertex",{
  track:"sat-math",domain:"advanced",minutes:16,
  title:["Вершина параболы и экстремум","Параболаның төбесі мен экстремумы","The vertex and extreme values"],
  goal:["Различай, где находится вершина и какое значение там принимает функция.", "Төбенің орны мен сол нүктедегі функция мәнін ажырат.", "Distinguish where an extreme occurs from the value it reaches."],
  idea:["Мяч поднялся на 9 метров через 3 секунды. На вопрос «когда?» ответ 3, на вопрос «на какую высоту?» ответ 9. У вершины графика тоже две координаты. На SAT формулировка определяет, какую из них записать.", "Доп 3 секундтан кейін 9 метрге көтерілді. «Қашан?» дегенге 3, «қандай биіктікке?» дегенге 9 деп жауап береміз. Төбенің де екі координатасы бар. SAT сұрағына қарай біреуін таңда.", "A ball reaches 9 meters after 3 seconds. When? 3 seconds. How high? 9 meters. A vertex has two coordinates. The SAT wording tells you which to report."],
  foundation:step(["И 2, и −2 в квадрате дают 4. Самый маленький квадрат действительного числа равен нулю. Поэтому удобно искать x, который обнуляет скобку.", "2 мен −2 сандарының квадраттары 4. Нақты сан квадратының ең кіші мәні нөл. Жақшаны нөлге айналдыратын x-ті тап.", "Both 2 and −2 square to 4. The smallest square of a real number is zero. Look for the input that makes the parentheses vanish."],"(-2)^2=2^2=4"),
  theory:[
    [["Найди координаты","Координаталарды тап","Locate the vertex"],step(["В форме ниже при x = h скобка исчезает. Остаётся k. Значит, вершина имеет координаты (h, k). Если в скобке x + 2, она равна нулю при −2.", "Төмендегі түрде x = h кезінде жақша нөл. k қалады. Төбе (h, k) нүктесінде. x + 2 жақшасы −2 кезінде нөлге тең.", "At x = h the square vanishes, leaving k. The vertex is (h, k). If the parentheses contain x + 2, they vanish at −2."],"y=a(x-h)^2+k,\\quad a\\ne0")],
    [["Определи направление","Бағытты анықта","Check the opening"],step(["Положительный коэффициент перед квадратом поднимает график по обе стороны от вершины. Тогда k — минимум. Отрицательный разворачивает ветви вниз. Тогда k — максимум.", "Квадрат алдындағы оң коэффициент графикті төбенің екі жағында көтереді. k — минимум. Теріс болса, тармақтар төмен қарайды, k — максимум.", "A positive coefficient raises both sides away from the vertex, making k the minimum. A negative coefficient turns the arms down, making k the maximum."])],
    [["Выбери координату","Координатаны таңда","Choose the coordinate"],step(["Maximum value просит высоту y. For what value of x просит положение x. Если известны два разных корня, вершина расположена по горизонтали посередине между ними.", "Maximum value — y биіктігі. For what value of x — x орны. Екі түрлі түбір белгілі болса, төбе олардың ортасында орналасады.", "Maximum value asks for y. For what value of x asks for x. If two distinct roots are known, the vertex lies horizontally halfway between them."],"h=(x_1+x_2)/2")]
  ],
  example:{prompt:["Найди максимальное значение функции на графике.", "Графиктегі функцияның ең үлкен мәнін тап.", "What is the maximum value of the function shown?"],formula:"y=9-(x-3)^2",steps:[
    [["Сопоставь график с формулой","График пен формуланы салыстыр","Match graph and formula"],step(["Ветви смотрят вниз. Из 9 вычитается неотрицательное число, поэтому выше 9 график не поднимется.", "Тармақтар төмен қарайды. 9-дан теріс емес санды азайтамыз. График 9-дан жоғары көтерілмейді.", "The arms point down. Subtracting a nonnegative number from 9 keeps y at or below 9."],"y\\le9")],
    [["Найди место вершины","Төбе орнын тап","Locate the peak"],step(["При x = 3 квадрат исчезает. Это середина между пересечениями 0 и 6.", "x = 3 болса, квадрат нөл. Бұл 0 мен 6-ның ортасы.", "At x = 3 the square vanishes. This lies midway between the zeros 0 and 6."],"x=(0+6)/2=3")],
    [["Ответь на вопрос","Сұраққа жауап бер","Answer the question"],step(["Нужна высота вершины. Подставляем 3 и получаем ответ 9.", "Төбе биіктігі қажет. 3-ті қойып, 9 аламыз.", "Report the height. Substitute 3 to obtain 9."],"9-(3-3)^2=9")]
  ]},
  deeper:step(["Почему работает середина корней? В точках h − t и h + t выражение в скобках равно −t и t. Квадраты совпадают. Поэтому точки одной высоты лежат симметрично относительно x = h.", "Неліктен түбірлер ортасы? h − t және h + t нүктелерінде жақша −t және t болады. Квадраттары тең. Бір биіктіктегі нүктелер x = h түзуіне қатысты симметриялы.", "At h − t and h + t the parentheses give −t and t. Their squares agree, so equal heights occur symmetrically about x = h."],"f(h-t)=f(h+t)"),
  mistake:step(["Для y = (x + 4)² + 7 минимум равен 7 при x = −4. Подстановка положительной четвёрки даёт 71. Проверь знак внутри скобки.", "y = (x + 4)² + 7 функциясының минимумы x = −4 кезінде 7. Оң 4-ті қойсаң, 71 шығады. Таңбаны тексер.", "The minimum of y = (x + 4)² + 7 is 7 at −4. Substituting positive 4 gives 71. Check the sign inside the parentheses."]),
  takeaway:["Обнули скобку, проверь направление ветвей и выбери нужную координату.", "Жақшаны нөлге теңестір, тармақ бағытын тексер және қажетті координатаны таңда.", "Zero the parentheses, check the opening and report the requested coordinate."],
  quickCheck:[
    {prompt:["Найди минимум y.", "y минимумын тап.", "What is the minimum value of y?"],formula:"y=(x-7)^2+2",answer:2},
    {prompt:["При каком x достигается максимум?", "Максимум қай x мәнінде?", "For what value of x is y greatest?"],formula:"y=5-(x+3)^2",answer:-3}
  ],
  practice:[vertices.peak(1,6),vertices.where(18,5)],check:[vertices.axis(1,4),vertices.complete(4,1)]
});
