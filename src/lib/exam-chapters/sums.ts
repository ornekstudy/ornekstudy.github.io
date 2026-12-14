import { defineLesson, problem, step, type Family } from "./chapter";

export const sums = {
  ends:(a,b)=>problem(
    ["Найди сумму первых десяти членов арифметической прогрессии.", "Арифметикалық прогрессияның алғашқы он мүшесінің қосындысын тап.", "Find the sum of the first ten terms of an arithmetic sequence."],
    `a_1=${a},\\quad a_{10}=${a+9*b}`,5*(2*a+9*b),
    ["Сложи крайние числа. Сколько таких пар?", "Шеткі сандарды қос. Неше жұп бар?", "Pair the ends. How many pairs are there?"],
    2*a+9*b,["Это одна пара. Десять чисел образуют пять пар.", "Бұл бір жұп. Он сан бес жұп құрайды.", "That is one pair. Ten terms form five pairs."],
    step(["Каждая пара даёт одинаковую сумму.", "Әр жұптың қосындысы бірдей.", "Each pair has the same total."],`${a}+${a+9*b}=${2*a+9*b}`),
    step(["Умножь на число пар.", "Жұп санына көбейт.", "Multiply by the pair count."],`S_{10}=5\\cdot${2*a+9*b}=${5*(2*a+9*b)}`)),
  odd:(a,b)=>problem(
    ["Найди сумму первых семи членов арифметической прогрессии.", "Арифметикалық прогрессияның алғашқы жеті мүшесінің қосындысын тап.", "Sum the first seven terms of the arithmetic sequence."],
    `a_1=${a},\\quad d=${b}`,7*(a+3*b),
    ["Чему равен четвёртый, средний по положению член?", "Ортадағы төртінші мүше неге тең?", "What is the middle, fourth term?"],
    a+3*b,["Получилось среднее. В сумме семь таких долей.", "Орташа мәнді таптың. Оны жетіге көбейт.", "That is the mean. Multiply it by seven."],
    step(["До середины три шага.", "Ортаға дейін үш қадам.", "Take three steps to the center."],`a_4=${a}+3\\cdot${b}=${a+3*b}`),
    step(["Соседи по обе стороны от центра в среднем дают центральное число. Умножь его на семь.", "Симметриялы жұптардың орташа мәні ортадағы санға тең. Оны жетіге көбейт.", "Each symmetric pair averages to the middle term. Multiply that mean by seven."],`S_7=7\\cdot${a+3*b}=${7*(a+3*b)}`)),
  last:(a,b)=>problem(
    ["В арифметической прогрессии известны сумма первых шести членов и первый член. Найди шестой.", "Арифметикалық прогрессияның алғашқы алты мүшесінің қосындысы мен бірінші мүшесі берілген. Алтыншысын тап.", "Given the sum of the first six terms and the first term, find the sixth term of this arithmetic sequence."],
    `S_6=${3*(2*a+5*b)},\\quad a_1=${a}`,a+5*b,
    ["Сколько пар в шести слагаемых?", "Алты қосылғышта неше жұп бар?", "How many pairs do six terms make?"],
    2*a+5*b,["Это сумма крайних членов. Вычти первый.", "Бұл шеткі мүшелердің қосындысы. Біріншісін азайт.", "This is the sum of the ends. Subtract the first term."],
    step(["Раздели общую сумму на три пары.", "Жалпы қосындыны үш жұпқа бөл.", "Divide the total among three pairs."],`a_1+a_6=${3*(2*a+5*b)}/3=${2*a+5*b}`),
    step(["Оставь только последнее число пары.", "Жұптың соңғы санын ғана қалдыр.", "Isolate the last term."],`a_6=${2*a+5*b}-${a}=${a+5*b}`)),
  pages:(a,b)=>problem(
    [`В первый день прочитали ${a} страниц. Каждый следующий день читали на ${b} страниц больше. Сколько страниц прочитали за 8 дней?`,`Алғашқы күні ${a} бет оқылды. Әр келесі күні ${b} бет артық оқылды. 8 күнде барлығы неше бет оқылды?`,`A student reads ${a} pages on day one and ${b} more each successive day. How many pages in total over 8 days?`],
    "",4*(2*a+7*b),
    ["Различай «в восьмой день» и «за восемь дней».","«Сегізінші күні» мен «сегіз күнде» дегенді ажырат.","Distinguish day eight from all eight days."],
    a+7*b,["Это только последний день. Учти предыдущие семь.","Бұл соңғы күн ғана. Алдыңғы жеті күнді ескер.","That counts only the last day. Include the previous seven."],
    step(["За семь переходов получим число страниц последнего дня.","Жеті қадамнан кейін соңғы күннің бет санын табамыз.","Seven increases give the last day's count."],`a_8=${a}+7\\cdot${b}=${a+7*b}`),
    step(["Сложи первый и последний дни и умножь на четыре пары.","Бірінші және соңғы күннің сандарын қосып, төрт жұпқа көбейт.","Pair the first and last days. Multiply by four pairs."],`S_8=4(${a}+${a+7*b})=${4*(2*a+7*b)}`)),
} satisfies Record<string, Family>;

export const sum = defineLesson("sequence-sum", {
  track:"unt-profile",domain:"functions",minutes:14,
  title:["Сумма первых n членов","Алғашқы n мүшенің қосындысы","Sum of the first n terms"],
  goal:["Реши, когда нужно искать одно значение, а когда весь накопленный итог.", "Бір мән мен барлық мүшенің қосындысын қашан іздеу керегін анықта.", "Decide whether a problem asks for one value or the cumulative total."],
  idea:["На ступенях стоят 2, 5, 8 и 11 свечей. На последней их 11. Чтобы узнать, сколько нужно купить, сложи все четыре числа. Быстрее соединить 2 с 11, а 5 с 8. Обе пары дают 13.", "Баспалдақтарға 2, 5, 8 және 11 шам қойылды. Соңғысында 11 шам. Барлығын білу үшін 2 мен 11-ді, 5 пен 8-ді қос. Екі жұп та 13 береді.", "Four steps hold 2, 5, 8 and 11 candles. Only 11 sit on the last step. To buy them all, pair 2 with 11 and 5 with 8. Both pairs give 13."],
  foundation:step(["Буква S обозначает сумму. Индекс говорит, сколько чисел включено, начиная с первого.", "S қосындыны білдіреді. Индекс басынан қанша сан алынғанын көрсетеді.", "S stands for sum. The index counts terms included from the start."],"S_4=2+5+8+11=26"),
  theory:[
    [["Почему пары равны","Жұптар неге тең","Why pairs match"],step(["Сдвинься с обоих краёв внутрь. Слева прибавится d, справа столько же убавится. Сумма пары сохранится.", "Екі шеттен ортаға жылжы. Сол жаққа d қосылады, оң жақтан d азаяды. Қосынды өзгермейді.", "Move inward from both ends. The left gains d and the right loses d, so the total stays fixed."],"a_1+a_n=a_2+a_{n-1}")],
    [["Что делать с серединой","Ортадағы сан","The middle term"],step(["Среднее каждой пары равно полусумме крайних чисел. При нечётном количестве средний член сам равен этой полусумме. Поэтому умножь среднее на количество всех членов.", "Әр жұптың орташа мәні шеткі сандар қосындысының жартысына тең. Мүше саны тақ болса, ортадағы мүше де соған тең. Орташа мәнді мүше санына көбейт.", "Each pair averages to half the sum of the ends. With an odd count the unpaired middle equals that mean too. Multiply the mean by the total number of terms."],"S_n=n\\cdot\\frac{a_1+a_n}{2}")]
  ],
  example:{prompt:["На пяти полках книги. На первой 8, на каждой следующей на 3 больше. Сколько всего?", "Бес сөреде кітап бар. Біріншіде 8, әр келесі сөреде 3 кітап артық. Барлығы неше кітап?", "Five shelves hold books. The first has 8 and each next shelf has 3 more. How many books in all?"],steps:[
    [["Найди последний член","Соңғы мүшені тап","Find the last term"],step(["Пять полок разделяют четыре шага.", "Бес сөренің арасында төрт қадам.", "Five shelves give four increases."],"a_5=8+4\\cdot3=20")],
    [["Распредели поровну","Тең бөл","Share equally"],step(["Первая и пятая полки вместе дают 28 книг, в среднем по 14.", "Бірінші мен бесінші сөреде барлығы 28, орташа 14 кітап.", "The first and fifth shelves total 28, averaging 14 each."],"(8+20)/2=14")],
    [["Проверь итог","Қорытындыны тексер","Check the total"],step(["Пять раз по 14 дают 70. Проверим прямым сложением.", "Бес рет 14 алсақ, 70 шығады. Қосып тексерейік.", "Five lots of 14 give 70. Check by adding."],"\\begin{gathered}8+11+14+17+20\\\\=28+28+14=70\\end{gathered}")]
  ]},
  deeper:step(["Запиши один ряд дважды, второй раз в обратном порядке. В каждом столбце одна и та же сумма крайних членов. Столбцов n, но каждый член посчитан два раза. Так появляется деление на два.", "Қатарды тура және кері ретпен жаз. Әр баған шеткі мүшелер қосындысын береді. n баған бар, әр мүше екі рет саналды. Сондықтан екіге бөлеміз.", "Write the list twice, once backward. Each of n columns sums to the same pair of ends. Each value occurs twice, which explains the division by two."],"2S_n=n(a_1+a_n)"),
  mistake:step(["У ряда 3, 5, 8 шаг меняется. Формула по крайним дала бы 16,5, а сумма равна 16. Сначала проверь постоянство разности.", "3, 5, 8 қатарында қадам өзгереді. Формула 16,5 береді, ал қосынды 16. Алдымен айырманың тұрақтылығын тексер.", "For 3, 5, 8 the step changes. The shortcut gives 16.5 but the sum is 16. Check for a constant step first."]),
  takeaway:["Найди крайние члены, усредни их и умножь на число членов.", "Шеткі мүшелердің орташа мәнін мүше санына көбейт.", "Average the ends and multiply by the term count."],
  quickCheck:[
    {prompt:["Сложи все числа.", "Барлық санды қос.", "Add the numbers."],formula:"4,7,10,13",answer:34},
    {prompt:["Найди сумму пяти членов арифметической прогрессии.", "Арифметикалық прогрессияның бес мүшесінің қосындысын тап.", "Sum the five terms of this arithmetic sequence."],formula:"a_1=6,\\quad a_5=22",answer:70}
  ],
  practice:[sums.ends(1,2),sums.odd(8,1)],check:[sums.last(18,2),sums.pages(19,3)]
});
