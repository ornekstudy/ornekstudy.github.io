import { defineLesson, problem, step, type Family } from "./chapter";

export const factors = {
  greater:(a,b)=>problem(
    ["Найди большее решение уравнения.", "Теңдеудің үлкен шешімін тап.", "What is the greater solution to the equation?"],
    `(x+${a})(x-${b})=0`,b,
    ["Когда хотя бы одна скобка равна нулю, всё произведение равно нулю.", "Бір жақша нөл болса, көбейтінді нөл болады.", "Either factor can make the product zero."],
    -a,["Это меньший корень. Greater просит больший.", "Бұл кіші түбір. Greater үлкенін сұрайды.", "This is the smaller solution. Choose the greater one."],
    step(["Приравняй каждую скобку к нулю по отдельности.", "Әр жақшаны жеке нөлге теңестір.", "Set each factor equal to zero separately."],`x=-${a}\\quad\\text{or}\\quad x=${b}`),
    step(["Положительный корень больше отрицательного.", "Оң түбір теріс түбірден үлкен.", "The positive root is larger."],`${b}>-${a}`)),
  smaller:(a,b)=>problem(
    ["Найди меньший корень.", "Кіші түбірді тап.", "What is the smaller solution to the equation?"],
    `x^2-${2*a+b}x+${a*(a+b)}=0`,a,
    ["Ищи два положительных числа с нужной суммой и произведением.", "Қосындысы мен көбейтіндісі сәйкес екі оң санды ізде.", "Look for two positive numbers with the required sum and product."],
    a+b,["Подстановка верна, но нужен меньший корень.", "Түбір дұрыс, бірақ кішісін тап.", "This is a root, but the question asks for the smaller one."],
    step(["Подбери пару и проверь сумму.", "Жұпты таңдап, қосындыны тексер.", "Find the factor pair and verify its sum."],`${a}\\cdot${a+b}=${a*(a+b)},\\quad ${a}+${a+b}=${2*a+b}`),
    step(["Оба знака в скобках отрицательные. Первую скобку обнуляет меньший корень.", "Жақшада екі минус бар. Кіші түбір бірінші жақшаны нөлге айналдырады.", "Both factors use subtraction. The smaller root makes the first factor zero."],`(x-${a})(x-${a+b})=0`)),
  constant:(a,b)=>problem(
    [`Уравнение имеет корень ${a}. Найди c.`,`Теңдеудің бір түбірі ${a}. c мәнін тап.`,`One solution of the equation is ${a}. What is the value of c?`],
    `x^2-${2*a+b}x+c=0`,a*(a+b),
    ["В разложении (x − r)(x − s) свободный член равен rs.", "(x − r)(x − s) жіктеуінде бос мүше rs болады.", "In (x − r)(x − s) the constant is rs."],
    a+b,["Ты нашёл второй корень. Для c перемножь корни.", "Екінші түбірді таптың. c үшін түбірлерді көбейт.", "That is the other solution. Multiply the roots for c."],
    step(["Из суммы корней вычти известный корень.", "Қосындыдан белгілі түбірді азайт.", "Subtract the known root from the sum of the roots."],`${2*a+b}-${a}=${a+b}`),
    step(["Два минуса при умножении дают плюс.", "Екі теріс санның көбейтіндісі оң.", "The two negative constants multiply to a positive number."],`c=${a}\\cdot${a+b}=${a*(a+b)}`)),
  intercept:(a,b)=>problem(
    ["Какова положительная x-координата пересечения графика с осью x?", "Графиктің x осімен қиылысу нүктесінің оң абсциссасын тап.", "What is the positive x-coordinate of an x-intercept of this graph?"],
    `y=x^2+${b}x-${a*(a+b)}`,a,
    ["На оси x значение y равно нулю. Знаки корней разные.", "x осінде y нөлге тең. Түбірлердің таңбалары әртүрлі.", "On the x-axis y is zero. The roots have opposite signs."],
    -(a+b),["Это левое пересечение. Нужно правое, где x положителен.", "Бұл сол жақ қиылысу. Оң жақтағы оң мән керек.", "That is the left intercept. Find the one with positive x."],
    step(["Вычитание меньшего числа из большего даёт коэффициент при x.", "Үлкен саннан кішісін азайтсақ, x коэффициентін аламыз.", "The larger number minus the smaller gives the coefficient of x."],`(x+${a+b})(x-${a})=0`),
    step(["Выбираем корень справа от нуля.", "Нөлдің оң жағындағы түбірді таңда.", "Choose the root to the right of zero."],`-${a+b}<0<${a}`)),
} satisfies Record<string, Family>;

export const factorLesson=defineLesson("sat-factors",{
  track:"sat-math",domain:"advanced",minutes:16,
  title:["Скобки и корни уравнения", "Жақшалар мен теңдеу түбірлері", "Factors and solutions"],
  goal:["Научись превращать квадратное уравнение в произведение и выбирать тот корень, о котором спрашивает SAT.", "Квадрат теңдеуді көбейтіндіге айналдырып, SAT сұраған түбірді таңда.", "Factor a quadratic and identify which solution the SAT question asks for."],
  idea:["Ты уже умеешь решать линейные уравнения. Если произведение двух чисел равно нулю, хотя бы одно из них равно нулю. Записав квадратное уравнение как произведение двух скобок, получим две знакомые линейные задачи.", "Сен сызықтық теңдеулерді шеше аласың. Екі санның көбейтіндісі нөл болса, кемінде біреуі нөл. Квадрат теңдеуді екі көбейткішке жіктеп, екі таныс сызықтық теңдеу аламыз.", "You already know linear equations. A product of two numbers is zero only if at least one is zero. Factoring turns a quadratic into two familiar linear problems."],
  foundation:step(["Число 4 обнуляет первую скобку. Вторая при этом равна 7, но ноль, умноженный на 7, всё равно даёт ноль. Другой вариант — обнулить вторую скобку числом −3.", "4 бірінші жақшаны нөлге айналдырады. Екіншісі 7 болса да, нөл мен 7 көбейтіндісі нөл. Ал −3 екінші жақшаны нөлге айналдырады.", "At 4 the first factor is zero. The second is 7, but zero times 7 is zero. At −3 the second factor vanishes instead."],"(x-4)(x+3)=0"),
  theory:[
    [["Откуда берутся два числа","Екі сан қайдан шығады","Where the pair comes from"],step(["Раскрой скобки. Средние члены −2x и −5x складываются в −7x, а последние числа дают +10. Чтобы вернуться к скобкам, ищи пару с произведением 10 и суммой 7.", "Жақшаларды аш. Ортадағы −2x және −5x бірге −7x, ал соңғы сандар көбейтіндісі +10. Кері жүру үшін көбейтіндісі 10, қосындысы 7 болатын жұпты тап.", "Expand the factors. The middle terms −2x and −5x combine into −7x. The constants multiply to +10. To reverse this, seek a product of 10 and sum of 7."],"\\begin{gathered}(x-2)(x-5)\\\\=x^2-2x-5x+10\\\\=x^2-7x+10\\end{gathered}")],
    [["Как выбрать знак","Таңбаны таңда","Choose signs"],step(["Если свободный член отрицательный, нужны разные знаки. В примере ниже разность 5 − 2 даёт +3 при x. Корни получаются с противоположными знаками к числам в скобках.", "Бос мүше теріс болса, таңбалар әртүрлі. Мұнда 5 − 2 айырмасы +3 береді. Түбірлер таңбасы жақшадағы сандарға қарама-қарсы.", "A negative constant requires opposite signs. Here 5 − 2 gives the coefficient +3. Each root has the opposite sign to the constant in its factor."],"\\begin{gathered}x^2+3x-10\\\\=(x+5)(x-2)\\end{gathered}")],
    [["Прочитай вопрос до конца","Сұрақты соңына дейін оқы","Read the final request"],step(["Solution означает корень, greater — больший, smaller — меньший. Для x-intercept положи y = 0. Если просят сумму корней, ответом будет одно число.", "Solution — түбір, greater — үлкені, smaller — кішісі. x-intercept үшін y = 0 деп ал. Түбірлердің қосындысы сұралса, бір сан жаз.", "Greater and smaller refer to the ordered solutions. For an x-intercept set y = 0. A sum of solutions asks for a single number."])]
  ],
  example:{prompt:["Каково бо́льшее решение уравнения?", "Теңдеудің үлкен шешімі қандай?", "What is the greater solution to the equation?"],formula:"x^2-9x+14=0",steps:[
    [["Проверь пары","Жұптарды тексер","Try factor pairs"],step(["Для 14 возможны пары 1 и 14 или 2 и 7. Первая даёт сумму 15. Нужна вторая.", "14 үшін 1 мен 14 немесе 2 мен 7 жұптары бар. Біріншісінің қосындысы 15. Екіншісі жарайды.", "The positive factor pairs of 14 are 1 and 14 or 2 and 7. The first sums to 15. Use the second."],"2+7=9,\\quad 2\\cdot7=14")],
    [["Обнули каждую скобку","Әр жақшаны нөлге теңестір","Set each factor to zero"],step(["При x = 2 исчезает первый множитель, при x = 7 второй.", "x = 2 болса бірінші, x = 7 болса екінші көбейткіш нөл.", "At x = 2 the first factor is zero. At x = 7 the second is zero."],"(x-2)(x-7)=0")],
    [["Выбери больший","Үлкенін таңда","Select the greater one"],step(["Оба решают уравнение. Слово greater оставляет 7. Проверим в исходном виде.", "Екеуі де түбір. Greater сөзіне 7 сәйкес. Тексерейік.", "Both solve the equation. Greater selects 7. Check in the original equation."],"49-63+14=0")]
  ]},
  deeper:step(["Почему можно искать сумму и произведение? Раскрывая скобки, видим, что коэффициент при x равен минус сумме корней, а свободный член их произведению. Это правило в таком виде требует единицы перед x².", "Жақшаларды ашқанда x коэффициенті түбірлер қосындысының теріс мәніне, бос мүше көбейтіндісіне тең. Бұл түрде x² коэффициенті 1 болуы керек.", "Expanding shows the linear coefficient is the negative root sum and the constant is their product. This form requires leading coefficient one."],"(x-r)(x-s)=x^2-(r+s)x+rs"),
  mistake:step(["Если справа 6, приравнивать каждую скобку к нулю нельзя. Сначала вычти 6 из обеих частей. Например, x(x + 1) = 6 выполняется при x = 2, хотя ни один множитель не равен нулю.", "Оң жақта 6 болса, әр жақшаны нөлге теңестіруге болмайды. Алдымен екі жақтан 6-ны азайт. x(x + 1) = 6 теңдеуінде x = 2 жарайды, екі көбейткіш те нөл емес.", "A product of 6 does not allow the zero-product rule. Subtract 6 first. For example, x = 2 solves x(x + 1) = 6 with neither factor zero."],"x^2+x-6=0"),
  takeaway:["Сначала получи ноль справа. Разложи левую часть, проверь корни и перечитай, какой ответ требуется.", "Алдымен оң жақты нөлге келтір. Сол жақты жікте, түбірлерді тексер және сұрақты қайта оқы.", "Set one side to zero. Factor, verify and reread what is requested."],
  quickCheck:[
    {prompt:["Найди меньший корень.","Кіші түбірді тап.","What is the smaller solution?"],formula:"(x+4)(x-3)=0",answer:-4},
    {prompt:["Найди больший корень.","Үлкен түбірді тап.","What is the greater solution?"],formula:"x^2-7x+12=0",answer:4}
  ],
  practice:[factors.greater(1,5),factors.smaller(4,1)],check:[factors.constant(1,6),factors.intercept(3,1)]
});
