import { defineLesson, problem, step, type Family } from "./chapter";

export const medianTasks = {
  middle:(a,b)=>problem(
    ["Найди медиану.", "Медиананы тап.", "Find the median."],
    `${a+b},\\ ${a+2*b},\\ ${a},\\ ${a+4*b},\\ ${a+3*b}`,a+2*b,
    ["Расположи числа по возрастанию.", "Сандарды өсу ретімен жаз.", "Sort in increasing order."],
    a,["Место в исходном списке ничего не решает. Начни с сортировки.", "Алғашқы тізімдегі орын шешпейді. Реттеп ал.", "The original order does not count. Sort first."],
    step(["Выпиши числа от меньшего к большему.", "Кішісінен үлкеніне қарай жаз.", "Order the values from least to greatest."],`${a},${a+b},${a+2*b},${a+3*b},${a+4*b}`),
    step(["Слева и справа от третьего числа осталось по два.", "Үшінші санның екі жағында екі саннан бар.", "Two values remain on each side of the third."],`M=${a+2*b}`)),
  even:(a,b)=>problem(
    ["Найди медиану четырёх значений.", "Төрт мәннің медианасын тап.", "Find the median of the four values."],
    `${a+3*b},\\ ${a},\\ ${a+4*b+1},\\ ${a+b}`,a+2*b,
    ["После сортировки зачеркни крайние числа.", "Реттеген соң шеткі сандарды сыз.", "Sort, then cross out the extremes."],
    a+b,["Это левое из двух центральных чисел. Нужна их полусумма.", "Бұл ортадағы екі санның сол жақтағысы. Қосындысын екіге бөл.", "This is the lower middle value. Average both."],
    step(["Выдели второе и третье места.", "Екінші және үшінші орынды белгіле.", "Mark positions two and three."],`${a},\\ \\boxed{${a+b}},\\ \\boxed{${a+3*b}},\\ ${a+4*b+1}`),
    step(["Найди число ровно между ними.", "Дәл ортасындағы санды тап.", "Find the number halfway between them."],`(${a+b}+${a+3*b})/2=${a+2*b}`)),
  range:(a,b)=>problem(
    [`Утром было −${a} °C, днём ${b} °C, вечером 0 °C. Чему равен размах в градусах?`,`Таңертең −${a} °C, күндіз ${b} °C, кешке 0 °C болды. Өзгеріс ауқымы неше градус?`,`Temperatures were −${a} °C, ${b} °C and 0 °C. What was the range in degrees?`],
    "",a+b,["Измерь расстояние от минимума до нуля и дальше.", "Ең кіші мәннен нөлге дейінгі және одан әрі қашықтықты тап.", "Measure from the minimum to zero and onward."],
    Math.abs(b-a),["Минимум отрицательный. При вычитании минуса расстояния складываются.", "Ең кіші мән теріс. Теріс санды азайтқанда аралықтар қосылады.", "The minimum is negative. Subtracting it adds the distances."],
    step(["Выдели крайние температуры.", "Шеткі температураларды тап.", "Identify the extremes."],`-${a}<0<${b}`),
    step(["Вычти наименьшее значение из наибольшего.", "Ең үлкен мәннен ең кішісін азайт.", "Subtract the minimum from the maximum."],`${b}-(-${a})=${a+b}`)),
  shifted:(a,b)=>problem(
    [`К временам ожидания ${a}, ${a+2}, ${a+4} и ${a+6} минут добавили ещё одно наблюдение в ${a+b+8} минут. Какой стала медиана в минутах?`,`Күту уақыты ${a}, ${a+2}, ${a+4} және ${a+6} минут болды. Тағы ${a+b+8} минуттық мән қосылды. Жаңа медиана неше минут?`,`Waits lasted ${a}, ${a+2}, ${a+4} and ${a+6} minutes. Another wait of ${a+b+8} minutes is recorded. What is the new median in minutes?`],
    "",a+4,["Сколько значений теперь?", "Енді неше мән бар?", "How many values are there now?"],
    a+3,["Это прежняя медиана четырёх наблюдений.", "Бұл төрт мәннің бұрынғы медианасы.", "That is the old four-value median."],
    step(["Новое время самое большое. Поставь его в конец.", "Жаңа уақыт ең үлкені. Соңына жаз.", "The new wait is longest. Place it last."],`${a},${a+2},${a+4},${a+6},${a+b+8}`),
    step(["Теперь одно центральное место, третье.", "Енді ортада бір орын, үшінші орын.", "There is now one central position, the third."],`M=${a+4}`)),
} satisfies Record<string, Family>;

export const median = defineLesson("median-range",{
  track:"unt-literacy",domain:"data",minutes:12,
  title:["Медиана и размах","Медиана және өзгеріс ауқымы","Median and range"],
  goal:["Определи типичное время ожидания и разброс значений, даже если один результат сильно отличается.", "Бір мән ерекше болса да, әдеттегі күту уақытын және өзгеріс ауқымын тап.", "Find a typical wait and the spread even with one unusual value."],
  idea:["Четверо ждали автобус 3, 4, 5 и 40 минут. Среднее равно 13 минутам, хотя трое уехали за пять минут или быстрее. Как одним числом показать середину очереди по времени? Расставим времена по порядку.", "Төрт адам автобусты 3, 4, 5 және 40 минут күтті. Орташа уақыт 13 минут, бірақ үшеуі бес минуттан артық күтпеді. Ортасын табу үшін уақыттарды реттейік.", "Four people waited 3, 4, 5 and 40 minutes. The mean is 13 minutes, yet three left within five. To describe the middle wait, put the times in order."],
  foundation:step(["Повторяющиеся результаты принадлежат разным людям. Оставь все три записи, даже когда две равны.", "Бірдей нәтижелер әртүрлі адамдардікі. Екеуі тең болса да үш жазбаны қалдыр.", "Equal results can belong to different people. Keep all three entries even if two match."],"7,2,2\\ \\longrightarrow\\ 2,2,7"),
  theory:[
    [["Медиана показывает середину","Медиана ортаны көрсетеді","Median locates the middle"],step(["Отсортируй список. Убирай одновременно по числу с каждого края. Если осталось одно, оно и есть медиана. Если два, сложи их и раздели на два. В примере с автобусом остались 4 и 5.", "Тізімді ретте. Екі шеттен бір-бір саннан алып отыр. Біреу қалса, ол медиана. Екеу қалса, қосындысын екіге бөл. Автобус мысалында 4 пен 5 қалады.", "Sort and remove one value from each end at a time. One remaining number is the median. With two left, take their mean. The bus example leaves 4 and 5."],"M=(4+5)/2=4.5")],
    [["Размах показывает расстояние","Өзгеріс ауқымы","Range measures distance"],step(["На сколько самое долгое ожидание длиннее самого короткого? Из максимума вычти минимум. Единицы измерения остаются прежними.", "Ең ұзақ күту ең қысқасынан қаншаға артық? Ең үлкен мәннен ең кішісін азайт. Өлшем бірлігі өзгермейді.", "How much longer was the longest wait than the shortest? Subtract the minimum from the maximum. Keep the original units."],"R=40-3=37")]
  ],
  example:{prompt:["Время решения в минутах дано в порядке сдачи работ. Найди медиану и размах.", "Шешу уақыты минутпен жұмысты тапсыру ретімен берілген. Медиана мен өзгеріс ауқымын тап.", "Solution times in minutes are in submission order. Find the median and range."],formula:"9,4,12,4,7,18",steps:[
    [["Сохрани оба повтора","Қайталанған мәндерді сақта","Keep both copies"],step(["Две четвёрки учитываются отдельно.", "Екі төртті бөлек санаймыз.", "Both fours count."],"4,4,7,9,12,18")],
    [["Найди середину","Ортасын тап","Find the middle"],step(["Шесть результатов. Усредни третий и четвёртый. Получившегося числа может не быть в списке.", "Алты нәтиже бар. Үшінші мен төртіншінің ортасын тап. Медиана тізімде болмауы мүмкін.", "Six values. Average the third and fourth. The median need not appear in the list."],"M=(7+9)/2=8")],
    [["Сравни края","Шеттерін салыстыр","Compare the ends"],step(["Разница между самым быстрым и самым долгим решением равна 14 минутам.", "Ең жылдам және ең ұзақ шешімнің айырмасы 14 минут.", "The fastest and slowest times differ by 14 minutes."],"R=18-4=14")]
  ]},
  deeper:step(["Замени 40 минут в первом примере на 100. Середина всё та же, 4 и 5. Размах вырастет на 60, а среднее на 15. Поэтому при редких больших задержках полезно знать обе характеристики.", "Бірінші мысалдағы 40-ты 100-ге ауыстыр. Ортада 4 пен 5 қалады. Ауқым 60-қа, орташа мән 15-ке өседі. Сирек ұзақ кідірістерде екі сипаттама да маңызды.", "Change 40 to 100. The middle remains 4 and 5, the range rises by 60 and the mean rises by 15. Both location and spread matter when rare delays occur."]),
  mistake:step(["В записи 3, 20, 5 посередине стоит 20. После сортировки середина меняется. Медиана равна 5.", "3, 20, 5 жазбасында ортада 20 тұр. Реттеген соң медиана 5 болады.", "In 3, 20, 5 the middle entry is 20. Sorting reveals a median of 5."],"3<5<20"),
  takeaway:["Сначала упорядочь данные. Для медианы смотри в центр, для размаха на края.", "Деректерді ретте. Медиана үшін ортасына, ауқым үшін шеттеріне қара.", "Sort first. Look at the center for the median and the ends for the range."],
  quickCheck:[
    {prompt:["Чему равна медиана?", "Медиана неге тең?", "Find the median."],formula:"9,1,7,3",answer:5},
    {prompt:["Найди размах.", "Өзгеріс ауқымын тап.", "Find the range."],formula:"-3,0,2,5",answer:8}
  ],
  practice:[medianTasks.middle(1,3),medianTasks.even(6,1)],check:[medianTasks.range(4,18),medianTasks.shifted(1,19)]
});
