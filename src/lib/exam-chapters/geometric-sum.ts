import { defineLesson, problem, step, type Family } from "./chapter";

export const totals = {
  three:(a,b)=>problem(
    ["Найди сумму первых трёх членов геометрической прогрессии.", "Геометриялық прогрессияның алғашқы үш мүшесінің қосындысын тап.", "Sum the first three terms of this geometric sequence."],
    `b_1=${a},\\quad q=${b}`,a*(1+b+b*b),
    ["Для трёх членов удобно выписать все три числа.", "Үш мүшені де жазып көр.", "List all three terms first."],
    a*b*b,["Это только третий член. Прибавь к нему первые два.", "Бұл үшінші мүше ғана. Алдыңғы екеуін қос.", "That is only the third term. Include the first two."],
    step(["Дважды умножь на q.", "q-ға екі рет көбейт.", "Multiply by q twice."],`${a}\\to${a*b}\\to${a*b*b}`),
    step(["Сложи все три значения.", "Үш мәнді қос.", "Add all three values."],`${a}+${a*b}+${a*b*b}=${a*(1+b+b*b)}`)),
  first:(a,b)=>problem(
    ["Найди первый член геометрической прогрессии по сумме трёх членов.", "Алғашқы үш мүшенің қосындысы бойынша геометриялық прогрессияның бірінші мүшесін тап.", "Find the first term given the sum of the first three geometric terms."],
    `S_3=${a*(1+b+b*b)},\\quad q=${b}`,a,
    ["Запиши члены как x, qx и q²x.", "Мүшелерді x, qx және q²x түрінде жаз.", "Write the terms as x, qx and q²x."],
    a*(1+b+b*b)/3,["Ты нашёл среднее. Члены разного размера, их нужно выразить через первый.", "Орташаны таптың. Мүшелерді біріншісі арқылы өрнекте.", "That is the mean. Express the unequal terms as multiples of the first."],
    step(["Посчитай, сколько первых членов составляют в сумме все три.", "Қосынды бірінші мүшеден неше есе артық екенін тап.", "Count how many copies of the first term make up the total."],`1+${b}+${b*b}=${1+b+b*b}`),
    step(["Раздели сумму на этот коэффициент.", "Қосындыны осы коэффициентке бөл.", "Divide the total by that factor."],`${a*(1+b+b*b)}/${1+b+b*b}=${a}`)),
  signed:(a,b)=>problem(
    ["Найди сумму первых четырёх членов геометрической прогрессии.", "Геометриялық прогрессияның алғашқы төрт мүшесінің қосындысын тап.", "Find the sum of the first four geometric terms."],
    `b_1=${a},\\quad q=-${b}`,a*(1-b)*(1+b*b),
    ["Объедини первый член со вторым, третий с четвёртым.", "Бірінші мен екіншіні, үшінші мен төртіншіні жұпта.", "Pair the first two terms and the last two."],
    a*(1+b)*(1+b*b),["Сумма модулей потеряла минусы второго и четвёртого членов.", "Модульдерді қосқанда екінші және төртінші мүшелердің минустары жоғалды.", "Adding magnitudes loses the negative signs on terms two and four."],
    step(["Умножение на отрицательное число чередует знаки.", "Теріс санға көбейткенде таңбалар кезектеседі.", "A negative ratio alternates signs."],`${a},-${a*b},${a*b*b},-${a*b*b*b}`),
    step(["Обе пары дают отрицательные суммы.", "Екі жұптың да қосындысы теріс.", "Both pair totals are negative."],`${a*(1-b)}-${a*b*b*(b-1)}=${a*(1-b)*(1+b*b)}`)),
  savings:(a,b)=>problem(
    [`В первый день отложили ${a} ₸, во второй в ${b} раз больше, в третий ещё в ${b} раз больше, чем во второй. Сколько тенге отложили за второй и третий дни вместе?`,`Бірінші күні ${a} ₸ жиналды. Әр келесі күні алдыңғы күнгі соманы ${b} еселеді. Екінші және үшінші күндері бірге неше теңге жиналды?`,`A student saves ${a} tenge on day one and ${b} times the previous day's amount each day. How many tenge are saved on days two and three combined?`],
    "",a*b*(1+b),["С какого дня начинается нужный промежуток?", "Қай күннен бастап санайсың?", "Which day starts the requested interval?"],
    a*(1+b+b*b),["Ты включил первый день. Он нужен только для вычисления второго.", "Бірінші күнді қостың. Ол екіншісін табу үшін ғана керек.", "You included day one. Use it only to calculate day two."],
    step(["Найди две нужные суммы по очереди.", "Екі соманы ретімен тап.", "Compute each requested amount in order."],`${a}\\to${a*b}\\to${a*b*b}`),
    step(["Сложи только последние две.", "Соңғы екеуін ғана қос.", "Sum only the last two."],`${a*b}+${a*b*b}=${a*b*(1+b)}`)),
} satisfies Record<string, Family>;

export const geometricSum=defineLesson("geometric-sum",{
  track:"unt-profile",domain:"functions",minutes:15,
  title:["Сумма геометрической прогрессии","Геометриялық прогрессияның қосындысы","Summing a geometric sequence"],
  goal:["Найди сумму за несколько шагов и пойми, откуда в формуле берётся степень n.", "Бірнеше қадамның қосындысын тап және формуладағы n дәрежесін түсін.", "Find a total over several steps and explain the exponent n."],
  idea:["За четыре раунда команда получила 2, 6, 18 и 54 очка. В последнем раунде 54, а за всю игру 80. Когда раундов много, можно одним вычитанием убрать почти все слагаемые.", "Төрт кезеңде команда 2, 6, 18 және 54 ұпай алды. Соңғы кезеңде 54, барлығы 80. Кезең көп болса, бір азайтумен қосылғыштардың көбін қысқартамыз.", "A team scores 2, 6, 18 and 54 points. The last round gives 54, the entire game 80. One subtraction can cancel almost every term in a long sum."],
  foundation:step(["Индекс у S показывает, сколько первых членов сложили. Чтобы перейти от суммы трёх к сумме четырёх, добавь четвёртый член.", "S индексі басынан неше мүше қосылғанын көрсетеді. Алғашқы үш мүшенің қосындысына төртіншісін қос.", "The index on S counts the included terms from the start. Add term four to the first three."],"S_4=S_3+b_4=26+54"),
  theory:[
    [["Сдвинь сумму","Қосындыны жылжыт","Shift the sum"],step(["Умножь весь ряд на 3. Каждое число превратится в следующее. Сравни строки — 6, 18 и 54 есть в обеих.", "Қосындыны 3-ке көбейт. Әр сан келесі санға айналады. Екі жолда да 6, 18 және 54 бар.", "Multiply the whole sum by 3. Each value becomes the next. Both lines now contain 6, 18 and 54."],"\\begin{aligned}S&=2+6+18+54\\\\3S&=6+18+54+162\\end{aligned}")],
    [["Вычти исходную строку","Бастапқы жолды азайт","Subtract the original"],step(["После вычитания остаются новое крайнее число 162 и минус первый член 2. Слева 3S − S, то есть две копии суммы. Делим на два.", "Азайтқанда жаңа шеткі 162 мен минус 2 қалады. Сол жақта 3S − S, яғни екі қосынды. Екіге бөлеміз.", "Only the new end 162 and minus the first term 2 survive. The left side is 3S − S, twice the sum. Divide by two."],"\\begin{aligned}2S&=162-2=160\\\\S&=160/2=80\\end{aligned}")],
    [["Запиши общее правило","Жалпы ереже","Generalize"],step(["Последний член содержит n − 1 множителей q. Дополнительное умножение даёт степень n. Делить на q − 1 можно только при q ≠ 1.", "Соңғы мүшеде n − 1 көбейткіш бар. Тағы q-ға көбейтсек, дәреже n болады. q − 1-ге тек q ≠ 1 болса бөлеміз.", "The last term has n − 1 factors of q. The extra multiplication makes n. Divide by q − 1 only if q differs from 1."],"S_n=b_1\\frac{q^n-1}{q-1}")]
  ],
  example:{prompt:["В первом ряду 3 плитки, в каждом следующем вдвое больше. Сколько плиток в первых пяти рядах?", "Бірінші қатарда 3 тақташа, әр келесі қатарда екі есе көп. Алғашқы бес қатарда барлығы неше тақташа?", "The first row has 3 tiles. Each next row has twice as many. How many tiles fill the first five rows?"],steps:[
    [["Выбери величину","Шаманы таңда","Choose the quantity"],step(["Нужны все пять рядов. Первый равен 3, множитель равен 2.", "Бес қатар да қажет. Біріншісі 3, еселігі 2.", "Count all five rows starting at 3 with ratio 2."],"b_1=3,\\quad q=2,\\quad n=5")],
    [["Подставь числа","Мәндерді қой","Substitute"],step(["Два в пятой степени даёт 32. Убираем единицу и умножаем на три.", "Екінің бесінші дәрежесі 32. Бірді азайтып, үшке көбейт.", "Two to the fifth gives 32. Subtract one and multiply by three."],"S_5=3\\frac{32-1}{2-1}=93")],
    [["Проверь сложением","Қосып тексер","Verify by addition"],step(["Пятый ряд содержит 48 плиток. Все вместе дают 93.", "Бесінші қатарда 48 тақташа, барлығы 93.", "The fifth row has 48 tiles. All five total 93."],"3+6+12+24+48=93")]
  ]},
  deeper:step(["Когда q между 0 и 1, числитель и знаменатель дроби отрицательны. Умножив оба на −1, получим удобную запись с положительными числами.", "q нөл мен бір аралығында болса, алым мен бөлім теріс. Екеуін де −1-ге көбейтсек, оң сандар шығады.", "For q between zero and one, numerator and denominator are both negative. Negate both for a positive fraction."],"S_n=b_1\\frac{1-q^n}{1-q}"),
  mistake:step(["Если q = 1, делитель обнуляется. Все члены одинаковы, поэтому просто умножь один на их количество.", "q = 1 болса, бөлім нөл. Барлық мүше тең, біреуін мүше санына көбейт.", "For q = 1 the denominator vanishes. All terms are equal, so multiply one by the count."],"S_n=nb_1"),
  takeaway:["Для одного члена считай переходы. Для суммы сначала определи, какие члены входят в неё.", "Бір мүше үшін қадамдарды сана. Қосынды үшін қай мүшелер кіретінін анықта.", "Count gaps for one term. For a total identify which terms belong in it."],
  quickCheck:[
    {prompt:["Сложи первые четыре члена.", "Алғашқы төрт мүшені қос.", "Sum the first four terms."],formula:"1,2,4,8,\\ldots",answer:15},
    {prompt:["Найди сумму первых шести членов геометрической прогрессии.", "Алғашқы алты мүшенің қосындысын тап.", "Sum the first six geometric terms."],formula:"b_1=7,\\quad q=1",answer:42}
  ],
  practice:[totals.three(1,3),totals.first(18,2)],check:[totals.signed(1,2),totals.savings(50,3)]
});
