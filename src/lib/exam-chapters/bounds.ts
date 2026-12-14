import { defineLesson, problem, step, type Family } from "./chapter";

export const bounds = {
  strict:(a,b)=>problem(
    ["Найди наибольшее целое решение.","Ең үлкен бүтін шешімді тап.","What is the greatest integer solution?"],
    `${a}x+3<${a*b+3}`,b-1,
    ["Входит ли граница в решение?", "Шекара шешімге кіре ме?", "Is the boundary included?"],
    b,["При таком x получится равенство, а знак строгий.", "Бұл x теңдік береді, бірақ теңсіздік қатаң.", "That makes both sides equal. The inequality is strict."],
    step(["Вычти 3 и раздели на положительный коэффициент.", "3-ті азайтып, оң коэффициентке бөл.", "Subtract 3 and divide by the positive coefficient."],`${a}x<${a*b}\\Rightarrow x<${b}`),
    step(["Сделай один целый шаг влево от границы.", "Шекарадан солға бір бүтін қадам жаса.", "Go one integer below the boundary."],`x_{\\max}=${b}-1=${b-1}`)),
  negative:(a,b)=>problem(
    ["Найди наименьшее целое решение.","Ең кіші бүтін шешімді тап.","What is the least integer solution?"],
    `${a*b+7}-${a}x\\le 7`,b,
    ["Удобно прибавить член с x к обеим частям.", "Екі жаққа да x бар мүшені қосып көр.", "Try adding the variable term to both sides."],
    b+1,["Равенство разрешено. Проверь целое на единицу меньше.", "Теңдікке рұқсат. Бірге кіші бүтін санды тексер.", "Equality is allowed. Try one less."],
    step(["Прибавь одинаковое выражение с x и вычти 7.", "Екі жаққа бірдей x өрнегін қосып, 7-ні азайт.", "Add the same x term to both sides and subtract 7."],`${a*b}\\le ${a}x`),
    step(["После деления на положительное число граница допустима.", "Оң санға бөлген соң шекара да шешімге кіреді.", "Divide by the positive coefficient. Equality is allowed."],`${b}\\le x\\Rightarrow x_{\\min}=${b}`)),
  boxes:(a,b)=>problem(
    [`Нужно не менее ${a*b+1} тетрадей. В каждой упаковке ${a}. Какое минимальное число упаковок нужно?`,`Кемінде ${a*b+1} дәптер қажет. Әр бумада ${a} дәптер. Ең аз неше бума керек?`,`A class needs at least ${a*b+1} notebooks. Each pack contains ${a}. What is the minimum number of whole packs needed?`],
    "",b+1,
    ["Проверь, хватит ли тетрадей после округления вниз.", "Төменге дөңгелектегенде дәптер жете ме?", "Check whether rounding down gives enough notebooks."],
    b,["Не хватает одной тетради. Часть упаковки купить нельзя.", "Бір дәптер жетпейді. Буманың бөлігін ала алмайсың.", "That leaves you one notebook short. Packs must be whole."],
    step(["Попробуй меньшее целое число упаковок.", "Кіші бүтін бума санын тексер.", "Try the lower whole number of packs."],`${a}\\cdot${b}=${a*b}<${a*b+1}`),
    step(["Ещё одной упаковки хватает. Это первое подходящее целое.", "Тағы бір бума жеткілікті. Бұл алғашқы жарамды бүтін сан.", "One more pack suffices. This is the first feasible integer."],`${a}\\cdot${b+1}=${a*(b+1)}\\ge ${a*b+1}`)),
  limit:(a,b)=>problem(
    [`Есть не более ${a*b+11} минут. На разминку уходит 10 минут, на круг ${a} минут. Сколько полных кругов максимум можно сделать?`,`Барлығы ең көбі ${a*b+11} минут бар. Қыздыруға 10 минут, бір айналымға ${a} минут кетеді. Ең көбі неше толық айналым жасауға болады?`,`An athlete has at most ${a*b+11} minutes, including a 10-minute warm-up. Each lap takes ${a} minutes. What is the maximum number of complete laps possible?`],
    "",b,["Сначала оставь время на разминку.", "Алдымен қыздыруға уақыт қалдыр.", "Reserve time for the warm-up first."],
    b+1,["На следующий круг осталась лишь минута.", "Келесі айналымға бір минут қана қалды.", "Only one minute remains for another lap."],
    step(["Вычти разминку из общего лимита.", "Жалпы уақыттан қыздыру уақытын азайт.", "Subtract the warm-up from the time limit."],`${a*b+11}-10=${a*b+1}`),
    step(["Раздели время на длительность круга. Остаток меньше полного круга.", "Уақытты бір айналым ұзақтығына бөл. Қалдық бір айналымға жетпейді.", "Divide by minutes per lap. The remainder cannot cover another lap."],`${a*b+1}=${a}\\cdot${b}+1`)),
} satisfies Record<string, Family>;

export const bound = defineLesson("linear-inequalities",{
  track:"sat-math",domain:"algebra",minutes:15,
  title:["Линейные неравенства и границы","Сызықтық теңсіздіктер мен шекаралар","Linear inequalities and bounds"],
  goal:["Переводи at least и at most в математические знаки и проверяй, какое целое решение подходит.", "At least пен at most тіркестерін таңбаларға айналдырып, бүтін шешімді тексер.", "Translate at least and at most into inequalities and test the correct integer boundary."],
  idea:["На экскурсию едут 27 человек. В машине 5 пассажирских мест. Деление даёт 5,4. Пять машин увезут только 25 человек, поэтому понадобится шестая. А сколько целых групп по 5 можно собрать из 27 человек? Всего пять. Одни числа, разные ограничения.", "Саяхатқа 27 адам барады. Көлікте 5 жолаушы орны бар. Бөлгенде 5,4 шығады. Бес көлікке тек 25 адам сыяды, сондықтан алты көлік керек. Ал 27 адамнан бес адамдық неше толық топ құрылады? Тек бес топ.", "There are 27 passengers and 5 seats per car. Five cars carry only 25 people, so you need six. How many complete teams of five can 27 people form? Only five. The same division answers different questions."],
  foundation:step(["Знак ≤ читается «меньше или равно». Для x ≤ 4 подходят 3 и 4. Для x < 4 само число 4 уже не подходит.", "≤ таңбасы «кіші немесе тең» деп оқылады. x ≤ 4 үшін 3 және 4 жарайды. x < 4 болса, 4 жарамайды.", "The symbol ≤ means less than or equal to. Both 3 and 4 satisfy x ≤ 4. Only 3 of those two satisfies x < 4."]),
  theory:[
    [["Проверь смысл фразы","Сөздің мағынасын тексер","Read the constraint"],step(["At least 12 означает «хотя бы 12». Числа 12 и 13 подходят. At most 12 означает «не более 12». Подходят 11 и 12. В обоих случаях ровно 12 разрешено.", "At least 12 — кемінде 12. 12 мен 13 жарайды. At most 12 — ең көбі 12. 11 мен 12 жарайды. Екі жағдайда да 12 рұқсат.", "At least 12 allows 12 or more. At most 12 allows 12 or fewer. Both include exactly 12."],"x\\ge12\\qquad x\\le12")],
    [["Оставь неизвестное отдельно","Белгісізді жеке қалдыр","Isolate the variable"],step(["Прибавляй одинаковое число к обеим частям, сохраняя знак. При делении на отрицательное число разверни знак. Это видно на числах ниже.", "Екі жаққа бірдей сан қосқанда таңба сақталады. Теріс санға бөлгенде таңба бағытын өзгерт. Мысалды қара.", "Adding the same value to both sides keeps the order. Dividing by a negative reverses it, as the numbers show."],"-8<-4\\quad\\xRightarrow{\\div(-2)}\\quad4>2")],
    [["Проверь соседа","Көрші санды тексер","Test the neighbor"],step(["Для наибольшего целого подставь свой ответ и число на единицу больше. Ответ должен подходить, сосед уже нет. Для минимума проверь число на единицу меньше.", "Ең үлкен бүтін үшін жауапты және одан бірге үлкен санды тексер. Жауап жарап, көршісі жарамауы тиіс. Минимум үшін бірге кіші санды тексер.", "For a maximum, test your answer and one more. The answer should work and its neighbor should fail. For a minimum test one less."])]
  ],
  example:{prompt:["На лабораторную работу отведено не более 50 минут. Подготовка занимает 8 минут, каждый опыт длится 5 минут. Сколько полных опытов можно провести?","Зертхана жұмысына ең көбі 50 минут берілді. Дайындық 8 минут, бір тәжірибе 5 минут. Ең көбі неше толық тәжірибе жасауға болады?","A lab session lasts at most 50 minutes. Setup takes 8 minutes and each trial takes 5 minutes. What is the maximum number of complete trials?"],steps:[
    [["Задай переменную","Айнымалы енгіз","Choose a variable"],step(["Пусть n — число опытов. Подготовка занимает 8 минут один раз. At most ограничивает общее время сверху.", "n — тәжірибе саны. Дайындыққа бір рет 8 минут кетеді. At most уақытты жоғарыдан шектейді.", "Let n count trials. Setup takes 8 minutes once. At most gives an upper limit."],"8+5n\\le50")],
    [["Найди границу","Шекараны тап","Find the boundary"],step(["После подготовки остаётся 42 минуты. Делим на 5. Полностью поместятся 8 опытов.", "Дайындықтан кейін 42 минут қалады. 5-ке бөлеміз. 8 толық тәжірибе сыяды.", "There are 42 minutes left. Divide by 5. Eight full trials fit."],"5n\\le42\\Rightarrow n\\le8.4")],
    [["Исключи девятый опыт","Тоғызыншыны тексер","Rule out a ninth trial"],step(["Восемь опытов займут 48 минут с подготовкой. Девять уже превысят лимит.", "Сегіз тәжірибе дайындықпен 48 минут алады. Тоғыз тәжірибе шектен асады.", "Eight trials take 48 minutes including setup. Nine exceed the limit."],"48\\le50<53")]
  ]},
  deeper:step(["Почему меняется знак? Если a меньше b, то b − a положительно. После смены знаков та же положительная разность получится, когда из −a вычтем −b. Значит, −a больше −b.", "Неге таңба өзгереді? a саны b-дан кіші болса, b − a оң. Терістеген соң −a-дан −b-ны азайтсақ, сол оң айырма шығады. Демек, −a үлкен.", "If a is less than b, then b − a is positive. After negating, subtracting −b from −a gives the same positive difference. Thus −a is greater than −b."],"(-a)-(-b)=b-a>0"),
  mistake:step(["More than 10 означает строго больше 10. At least 10 допускает ровно 10. Для целых ответов первое допустимое значение будет 11 или 10 соответственно.", "More than 10 — 10-нан артық. At least 10 болса, 10 да жарайды. Ең кіші бүтін шешімдер тиісінше 11 және 10.", "More than 10 excludes 10. At least 10 includes it. The smallest valid integers are 11 and 10 respectively."]),
  takeaway:["Определи, включена ли граница. Проверь ответ и соседнее целое по исходному условию.", "Шекара кіре ме, анықта. Жауап пен көрші бүтінді бастапқы шартпен тексер.", "Check whether equality is allowed. Test the answer and its neighbor against the original constraint."],
  quickCheck:[
    {prompt:["Найди наибольшее целое x.","Ең үлкен бүтін x-ті тап.","Find the greatest integer x."],formula:"3x+1<16",answer:4},
    {prompt:["Найди наименьшее целое x.","Ең кіші бүтін x-ті тап.","Find the least integer x."],formula:"-2x\\le-12",answer:6}
  ],
  practice:[bounds.strict(3,18),bounds.negative(18,4)],check:[bounds.boxes(5,21),bounds.limit(3,19)]
});
