import { defineLesson, problem, step, type Family } from "./chapter";

export const ratios = {
  next: (a,b) => problem(
    ["Найди третий член геометрической прогрессии.", "Геометриялық прогрессияның үшінші мүшесін тап.", "Find the third term of this geometric sequence."],
    `b_1=${a},\\quad b_2=${a*b}`, a*b*b,
    ["Во сколько раз выросло число?", "Сан неше есе өсті?", "By what factor did the value grow?"],
    2*a*b-a, ["Ты повторил прибавку. Здесь повторяется умножение.", "Сен өсімді қостың. Мұнда бірдей санға көбейтеміз.", "You repeated the difference. Repeat the multiplication instead."],
    step(["Раздели второй член на первый.", "Екінші мүшені біріншіге бөл.", "Divide the second term by the first."],`q=${a*b}/${a}=${b}`),
    step(["Умножь второй член на тот же множитель.", "Екінші мүшені сол санға көбейт.", "Multiply the second term by that same factor."],`b_3=${a*b}\\cdot${b}=${a*b*b}`)),
  shrink: (a,b) => problem(
    ["Найди четвёртый член геометрической прогрессии.", "Геометриялық прогрессияның төртінші мүшесін тап.", "Find the fourth term of the geometric sequence."],
    `b_1=${a*b*b*b},\\quad q=\\frac1{${b}}`, a,
    ["Умножение на единичную дробь заменяется делением на её знаменатель.", "Алымы бір бөлшекке көбейту үшін бөліміне бөл.", "Multiplying by a unit fraction divides by its denominator."],
    a*b,["Ты дошёл до третьего члена. Раздели ещё раз.", "Үшінші мүшені таптың. Тағы бір рет бөл.", "That is the third term. Divide once more."],
    step(["С первого места до четвёртого три перехода.", "Біріншіден төртіншіге дейін үш қадам.", "There are three steps from first to fourth."],"4-1=3"),
    step(["Раздели трижды. На каждом шаге число уменьшается.", "Үш рет бөл. Әр қадамда сан кемиді.", "Divide three times. Each value is smaller."],`${a*b*b*b}\\to${a*b*b}\\to${a*b}\\to${a}`)),
  ratio: (a,b) => problem(
    ["Найди положительный знаменатель q геометрической прогрессии.", "Геометриялық прогрессияның оң еселігін тап.", "Find the positive common ratio of this geometric sequence."],
    `b_2=${a},\\quad b_4=${a*b*b}`, b,
    ["Сколько раз умножили на q от второго до четвёртого места?", "Екіншіден төртіншіге дейін q-ға неше рет көбейттік?", "How many times do you multiply by q between terms two and four?"],
    b*b,["Это множитель за два шага. Найди его положительный квадратный корень.", "Бұл екі қадамның көбейткіші. Оң квадрат түбірін тап.", "That is the two-step factor. Take its positive square root."],
    step(["За два шага множитель равен квадрату q.", "Екі қадамда көбейткіш q-дың квадратына тең.", "Two steps multiply by q squared."],`q^2=${a*b*b}/${a}=${b*b}`),
    step(["Из двух знаков условие разрешает только плюс.", "Шарт бойынша тек оң мән жарайды.", "Only the positive root is allowed."],`q=\\sqrt{${b*b}}=${b}`)),
  alternate: (a,b) => problem(
    ["В геометрической прогрессии найди четвёртый член.", "Геометриялық прогрессияда төртінші мүшені тап.", "What is the fourth term of this geometric sequence?"],
    `b_1=${a},\\quad b_2=-${a*b}`,-a*b*b*b,
    ["Проверь знак на каждом шаге.", "Әр қадамда таңбаны тексер.", "Check the sign after each multiplication."],
    a*b*b*b,["Три умножения на отрицательное число дают минус.", "Оң санды теріс санға үш рет көбейтсең, теріс мән шығады.", "Three negative factors give a negative sign."],
    step(["Деление даёт отрицательный шаг умножения.", "Бөлгенде теріс еселік шығады.", "Division gives a negative ratio."],`q=-${a*b}/${a}=-${b}`),
    step(["Третий член положителен, четвёртый отрицателен.", "Үшінші мүше оң, төртінші теріс.", "The third term is positive and the fourth is negative."],`${a}\\to-${a*b}\\to${a*b*b}\\to-${a*b*b*b}`)),
} satisfies Record<string, Family>;

export const geometric = defineLesson("geometric-term",{
  track:"unt-profile", domain:"functions", minutes:14,
  title:["Знаменатель и n-й член", "Еселік және n-ші мүше", "Common ratio and nth term"],
  goal:["Отличи постоянный множитель от постоянной прибавки и найди нужный член без длинного списка.", "Тұрақты көбейткішті тұрақты қосылғыштан ажыратып, керекті мүшені тап.", "Distinguish a constant factor from a constant increase and find a term directly."],
  idea:["У двух рядов одинаковое начало — 3 и 6. В одном каждый раз прибавляют 3, в другом удваивают. Третье число выдаёт правило — получится 9 или 12. На ЕНТ сначала реши, что сохраняется от шага к шагу.", "Екі қатар да 3 пен 6-дан басталады. Бірінде 3 қосылады, екіншісінде сан екі еселенеді. Үшінші сан ережені көрсетеді — 9 немесе 12. Алдымен ненің тұрақты екенін анықта.", "Two lists start with 3 and 6. Add 3 each time and the next term is 9. Double each time and it is 12. Identify what stays constant before choosing a rule."],
  foundation:step(["Степень считает множители. Три удвоения — это умножение на 2 три раза, то есть на 8.", "Дәреже көбейткіштер санын көрсетеді. Үш рет екі еселеу 8-ге көбейтумен бірдей.", "An exponent counts factors. Three doublings multiply by eight."],"2^3=2\\cdot2\\cdot2=8"),
  theory:[
    [["Найди общий множитель","Ортақ көбейткішті тап","Find the common factor"],step(["В геометрической прогрессии каждый следующий член получают умножением на одно число q. Его называют знаменателем прогрессии. Для ненулевых членов раздели следующий на предыдущий. Проверь ещё одну пару.", "Геометриялық прогрессияда әр келесі мүше алдыңғысын бірдей q санына көбейтуден шығады. q — прогрессияның еселігі. Келесі мүшені алдыңғы нөлден өзге мүшеге бөл. Тағы бір жұпты тексер.", "A geometric sequence multiplies by the same number q at each step. Divide a term by its nonzero predecessor to get the common ratio. Check another pair."],"6/3=12/6=2")],
    [["Посчитай умножения","Көбейтулерді сана","Count multiplications"],step(["Первый член уже дан. Второй равен первому, умноженному на q один раз, третий — два раза. Для места n понадобится n − 1 множителей q.", "Бірінші мүше берілген. Екіншіге жету үшін q-ға бір рет, үшіншіге екі рет көбейтеміз. n-ші мүше үшін n − 1 рет көбейту керек.", "The first term is already given. One multiplication reaches the second term, two reach the third. Position n needs n − 1 factors of q."],"b_n=b_1q^{n-1}")]
  ],
  example:{prompt:["Мяч после первого отскока поднялся на 160 см. Каждый следующий отскок вдвое ниже предыдущего. Какова высота пятого отскока в сантиметрах?", "Доп алғаш секіргенде 160 см көтерілді. Әр келесі биіктік екі есе аз. Бесінші биіктік неше сантиметр?", "A ball rises 160 cm on its first bounce. Each next bounce reaches half the previous height. Find the fifth height in centimeters."],steps:[
    [["Переведи слова в множитель","Сөзден көбейткішке","Translate the factor"],step(["Вдвое ниже означает оставить половину прежней высоты.", "Екі есе аз дегеніміз алдыңғы биіктіктің жартысы.", "Half the previous height means multiplying by one half."],"q=1/2")],
    [["Отсчитай от первого","Біріншіден сана","Count from one"],step(["Высота 160 см уже относится к первому отскоку. Делим на два четыре раза.", "160 см — бірінші биіктік. Екіге төрт рет бөлеміз.", "160 cm is already bounce one. Halve it four times."],"b_5=160/2^4=10")],
    [["Проверь по порядку","Ретімен тексер","List the heights"],step(["В цепочке пять высот. Последняя равна 10 см.", "Тізімде бес биіктік бар. Соңғысы 10 см.", "There are five heights. The last is 10 cm."],"160,80,40,20,10")]
  ]},
  deeper:step(["От второго до четвёртого члена два шага. Если отношение этих членов равно 9, то q может быть и 3, и −3. Потребуется ещё одно условие, например положительность q.", "Екінші мүшеден төртіншіге екі қадам. Төртіншінің екіншіге қатынасы 9 болса, q саны 3 немесе −3 болуы мүмкін. Тағы бір шарт керек.", "Two steps reveal the square of the ratio. If the fourth term is nine times the second, both 3 and −3 work. A sign condition resolves the ambiguity."],"b_4/b_2=q^2=9"),
  mistake:step(["Слова «через пять удвоений» и «пятый член» дают разные показатели. Если старт — первый член, после пяти удвоений ты на шестом месте.", "«Бес рет екі еселеген соң» және «бесінші мүше» әртүрлі. Бірінші мүшеден бес қадам жасасаң, алтыншыға жетесің.", "Five doublings and the fifth term are different. Starting at term one, five doublings reach term six."]),
  takeaway:["Раздели соседние члены в правильном порядке. В степень запиши число переходов.", "Көршілес мүшелерді дұрыс ретпен бөл. Дәрежеге қадам санын жаз.", "Divide consecutive terms in order. Use the number of gaps as the exponent."],
  quickCheck:[
    {prompt:["Найди q.", "q мәнін тап.", "Find q."],formula:"5,15,45,\\ldots",answer:3},
    {prompt:["Найди пятый член геометрической прогрессии.", "Геометриялық прогрессияның бесінші мүшесін тап.", "Find the fifth term of this geometric sequence."],formula:"b_1=2,\\quad q=2",answer:32}
  ],
  practice:[ratios.next(1,4),ratios.shrink(18,2)], check:[ratios.ratio(19,3),ratios.alternate(1,3)]
});
