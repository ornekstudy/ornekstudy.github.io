import { defineLesson, problem, step, type Family } from "./chapter";

export const terms = {
  forward: (a,b) => problem(
    ["Найди восьмой член арифметической прогрессии.", "Арифметикалық прогрессияның сегізінші мүшесін тап.", "Find the eighth term of the arithmetic sequence."],
    `a_1=${a},\\quad d=${b}`, a+7*b,
    ["Сколько переходов от первого места до восьмого?", "Біріншіден сегізінші орынға дейін неше қадам бар?", "How many steps separate positions 1 and 8?"],
    a+8*b, ["Это девятый член. Первый уже дан, до восьмого семь шагов.", "Бұл тоғызыншы мүше. Біріншіден сегізіншіге жеті қадам бар.", "That is the ninth term. From the first to the eighth takes seven steps."],
    step(["Вычти номера, чтобы посчитать прибавления.", "Қадам санын табу үшін нөмірлерді азайт.", "Subtract the indices to count the increases."], "8-1=7"),
    step(["Добавь семь одинаковых прибавок к первому числу.", "Алғашқы санға жеті бірдей өсімді қос.", "Add seven equal increases to the first value."], `a_8=${a}+7\\cdot${b}=${a+7*b}`)),
  gap: (a,b) => problem(
    ["Найди разность d арифметической прогрессии.", "Арифметикалық прогрессияның d айырмасын тап.", "Find the common difference d."],
    `a_3=${a+5*b},\\quad a_8=${a}`, -b,
    ["Значения уменьшаются. Какой знак будет у разности?", "Мәндер кемиді. Айырманың таңбасы қандай?", "The values decrease. What sign should d have?"],
    b, ["Это величина падения. Разность показывает изменение со знаком.", "Бұл кему шамасы. Айырмада кему таңбасы да сақталады.", "That is the size of the drop. The change must be negative."],
    step(["Из более позднего члена вычти более ранний.", "Кейінгі мүшеден алдыңғысын азайт.", "Subtract the earlier value from the later one."], `${a}-${a+5*b}=-${5*b}`),
    step(["От третьего до восьмого пять равных шагов. Раздели общее изменение на пять.", "Үшіншіден сегізіншіге бес қадам. Жалпы өзгерісті беске бөл.", "Five steps separate these terms. Divide the total change by five."], `d=\\frac{-${5*b}}{8-3}=-${b}`)),
  position: (a,b) => problem(
    [`В первом ряду ${a} мест, в каждом следующем на ${b} больше. В каком ряду ${a+(a+1)*b} мест?`, `Бірінші қатарда ${a} орын бар. Әр келесі қатарда ${b} орын артық. Қай қатарда ${a+(a+1)*b} орын бар?`, `Row 1 has ${a} seats. Each row has ${b} more than the previous row. Which row has ${a+(a+1)*b} seats?`],
    "",a+2,["Отдели места первого ряда от прибавленных.", "Алғашқы қатардағы орындарды кейін қосылғандардан ажырат.", "Separate the initial seats from the increases."],
    a+1,["Это число переходов. Счёт рядов начинается с единицы.", "Бұл қадам саны. Қатарлар бірден саналады.", "You counted the increases. Rows start at 1."],
    step(["Вычти начальное количество и раздели прирост на размер шага.", "Бастапқы санды азайтып, өсімді қадам шамасына бөл.", "Subtract the starting count and divide the gain by the step size."], `(${a+(a+1)*b}-${a})/${b}=${a+1}`),
    step(["Прибавь число переходов к номеру первого ряда.", "Бірінші қатардың нөміріне қадам санын қос.", "Add the step count to the starting row number."], `n=1+${a+1}=${a+2}`)),
  back: (a,b) => problem(
    ["Найди первый член арифметической прогрессии.", "Арифметикалық прогрессияның бірінші мүшесін тап.", "Find the first term of the arithmetic sequence."],
    `a_4=${a+3*b},\\quad a_6=${a+5*b}`,a,
    ["Найди шаг, затем двигайся назад от четвёртого члена.", "Қадамды тап та, төртінші мүшеден кері жүр.", "Find the step and work backward from the fourth term."],
    a-b,["Четыре шага назад ведут к номеру ноль. До первого нужно три.", "Төрт қадам кері жүрсең, нөлге келесің. Біріншіге дейін үш қадам.", "Four steps back reach index zero. You need three."],
    step(["Между известными членами два шага.", "Белгілі мүшелердің арасы екі қадам.", "There are two steps between the given terms."], `d=(${a+5*b}-${a+3*b})/2=${b}`),
    step(["Убери три прибавления. Для проверки верни их обратно.", "Үш өсімді шегер. Тексеру үшін қайта қос.", "Undo three increases. Add them back to check."], `a_1=${a+3*b}-3\\cdot${b}=${a}`)),
} satisfies Record<string, Family>;

export const nth = defineLesson("sequence-term", {
  track:"unt-profile", domain:"functions", minutes:14,
  title:["Как найти член прогрессии", "Прогрессия мүшесін табу", "Finding a term"],
  goal:["Научись находить число по его номеру и восстанавливать шаг по двум известным членам.", "Нөмірі бойынша мүшені және екі белгілі мүше арқылы қадамды тап.", "Find a value from its position and recover the step from two terms."],
  idea:["На первой тренировке ты пробежал 2 км, на второй 3 км, на третьей 4 км. Если продолжать так же, на пятой получится 6 км. Почему прибавили всего четыре километра? Первый забег уже учтён.", "Алғашқы жаттығуда 2 км, екіншісінде 3 км, үшіншісінде 4 км жүгірдің. Осылай жалғастырсаң, бесіншісінде 6 км жүгіресің. Неге тек төрт шақырым қостық? Бірінші жаттығу есепке алынған.", "You ran 2 km on day one, 3 on day two and 4 on day three. Continuing this pattern gives 6 km on day five. Why add only four kilometers? Day one is already counted."],
  foundation:step(["Нижняя цифра у буквы a показывает место в списке. У ряда 7, 10, 13 число на втором месте равно 10. Чтобы найти шаг, вычти из него предыдущее число.", "a әрпінің төменгі индексі орынды көрсетеді. 7, 10, 13 қатарында екінші сан 10. Қадамды табу үшін алдыңғы санды азайт.", "The subscript gives the position. In 7, 10, 13 the second value is 10. Subtract the previous value to get the step."],"a_2=10,\\quad d=10-7=3"),
  theory:[
    [["Проверь шаг","Қадамды тексер","Check the step"],step(["Арифметическая прогрессия получается, когда каждый раз прибавляют одно и то же число d. Оно может быть отрицательным. В ряду 14, 10, 6 каждый раз вычитают четыре.", "Арифметикалық прогрессияда әр жолы бірдей d саны қосылады. Ол теріс болуы мүмкін. 14, 10, 6 қатарында әр жолы төртті азайтамыз.", "An arithmetic sequence adds the same number d each time. It can be negative. In 14, 10, 6 each step subtracts four."],"10-14=6-10=-4")],
    [["Посчитай переходы","Қадамдарды сана","Count the gaps"],step(["От первого члена до второго один шаг, до третьего два. До номера n понадобится n − 1 шагов. Умножь их число на d и прибавь к стартовому значению.", "Біріншіден екіншіге бір, үшіншіге екі қадам. n-шіге дейін n − 1 қадам. Қадам санын d-ға көбейтіп, бастапқы мәнге қос.", "One step takes you to term two, two steps to term three. Term n takes n − 1 steps. Multiply by d and add the starting value."],"a_n=a_1+(n-1)d")],
  ],
  example:{prompt:["Четвёртый член равен 19, седьмой равен 31. Чему равен десятый член арифметической прогрессии?", "Төртінші мүше 19, жетіншісі 31. Арифметикалық прогрессияның оныншы мүшесі неге тең?", "The fourth and seventh terms are 19 and 31. Find the tenth term of this arithmetic sequence."],steps:[
    [["Отдели места от значений","Орын мен мәнді ажырат","Separate positions and values"],step(["С 4-го места до 7-го три шага. За них число выросло на 12.", "4-тен 7-ге үш қадам. Мән 12-ге өсті.", "From position 4 to 7 there are three steps and a gain of 12."],"7-4=3,\\quad31-19=12")],
    [["Найди один шаг","Бір қадамды тап","Find one step"],step(["Прибавки равны, поэтому раздели 12 поровну.", "Өсімдер тең, сондықтан 12-ні тең бөл.", "The increases are equal, so share 12 equally."],"d=12/3=4")],
    [["Начни с ближайшего числа","Ең жақын мәннен баста","Start from the nearest term"],step(["От седьмого до десятого снова три шага. Проверь по цепочке 31, 35, 39, 43.", "Жетіншіден оныншыға тағы үш қадам. Тексеріп көр — 31, 35, 39, 43.", "Three more steps lead from the seventh to the tenth. Check by listing 31, 35, 39, 43."],"a_{10}=31+3\\cdot4=43")],
  ]},
  deeper:step(["Можно стартовать с любого известного члена. Если идёшь назад, разность номеров отрицательна и формула сама вычитает лишние шаги.", "Кез келген белгілі мүшеден бастауға болады. Кері жүрсең, нөмірлер айырмасы теріс болып, артық қадамдар шегеріледі.", "Start at any known term. Moving backward makes the index difference negative, automatically undoing steps."],"a_n=a_k+(n-k)d"),
  mistake:step(["Проверь формулу на первом месте. Если прибавить n шагов, то уже при n = 1 получится второй член. У первого шагов нет.", "Формуланы бірінші орында тексер. n қадам қоссаң, n = 1 кезінде екінші мүше шығады. Біріншіге қадам қажет емес.", "Test n = 1. Adding n steps immediately gives the second term. The first uses zero steps."],"a_1+(1-1)d=a_1"),
  takeaway:["Разность номеров даёт число шагов. Изменение значения равно числу шагов, умноженному на d.", "Нөмірлер айырмасы қадам санын береді. Өзгеріс қадам санын d-ға көбейткенге тең.", "The index difference counts steps. Multiply by d to find the change."],
  quickCheck:[
    {prompt:["Найди шестой член арифметической прогрессии.", "Арифметикалық прогрессияның алтыншы мүшесін тап.", "Find the sixth term of this arithmetic sequence."],formula:"4,7,10,\\ldots",answer:19},
    {prompt:["Найди разность арифметической прогрессии.", "Арифметикалық прогрессияның айырмасын тап.", "Find the common difference."],formula:"a_2=14,\\quad a_5=8",answer:-2}
  ],
  practice:[terms.forward(1,4),terms.gap(18,3)], check:[terms.position(18,2),terms.back(19,4)]
});
