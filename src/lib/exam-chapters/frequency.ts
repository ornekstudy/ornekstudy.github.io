import { defineLesson, problem, step, type Family } from "./chapter";

// x is the number of books, f counts readers. Keep the table narrow enough for phones.
function table(a:number,b:number,c:number|string) {
  return `\\begin{array}{c|ccc}x&1&2&3\\\\\\hline f&${a}&${b}&${c}\\end{array}`;
}
const key=["x — книг на человека, f — число читателей.", "x — бір адамның кітап саны, f — оқырман саны.", "x is books per reader and f is the number of readers."] as const;
export const frequencies = {
  count:(a,b)=>problem(
    [key[0]+" Сколько всего читателей?",key[1]+" Барлығы неше оқырман?",key[2]+" How many readers are there?"],
    table(a,b,4),a+b+4,["В какой строке люди?", "Адамдар қай жолда?", "Which row counts people?"],
    a+2*b+12,["Так считают книги. Каждый человек входит в одну группу.", "Бұл кітаптар саны. Әр адам бір топқа кіреді.", "This counts books. Each reader belongs to one group."],
    step(["Сложи первые две группы.", "Алғашқы екі топты қос.", "Add the first two groups."],`${a}+${b}=${a+b}`),
    step(["Добавь тех, кто прочитал по три книги.", "Үш кітаптан оқығандарды қос.", "Include readers who read three each."],`${a+b}+4=${a+b+4}`)),
  missing:(a,b)=>problem(
    [`Опросили ${2*a+2*b+1} учеников. ${key[0]} Найди пропуск.`,`${2*a+2*b+1} оқушыдан сұралды. ${key[1]} Бос ұяшықты тап.`,`There are ${2*a+2*b+1} readers. ${key[2]} Find the missing frequency.`],
    table(a,b,"?"),a+b+1,["В сумме частоты дают число учеников.", "Жиіліктер қосындысы оқушылар санын береді.", "The frequencies total the number surveyed."],
    a+b,["Это уже учтённые ученики. Найди остаток.", "Бұлар есепке алынған оқушылар. Қалғанын тап.", "These are the readers already counted. Find the remainder."],
    step(["Известны две группы.", "Екі топ белгілі.", "Count the two known groups."],`${a}+${b}=${a+b}`),
    step(["Вычти их из общего числа.", "Оларды жалпы саннан азайт.", "Subtract them from the total."],`${2*a+2*b+1}-${a+b}=${a+b+1}`)),
  total:(a,b)=>problem(
    [key[0]+" Сколько книг прочитали все вместе?",key[1]+" Барлығы неше кітап оқылды?",key[2]+" How many books were read in total?"],
    table(a,b,3),a+2*b+9,["Умножь книги на одного читателя на число людей в группе.", "Бір адамның кітап санын топтағы адам санына көбейт.", "Multiply books per person by the group size."],
    a+b+3,["Это число людей. У некоторых по две или три книги.", "Бұл адам саны. Кейбірі екі не үш кітап оқыды.", "You counted people. Some read two or three books."],
    step(["По одной и по две книги.", "Бір және екі кітаптан.", "Count the one- and two-book groups."],`1\\cdot${a}+2\\cdot${b}=${a+2*b}`),
    step(["Добавь три книги каждого из трёх оставшихся читателей.", "Қалған үш оқырманның әрқайсысына үш кітаптан қос.", "Add three books for each of the last three readers."],`${a+2*b}+3\\cdot3=${a+2*b+9}`)),
  share:(a,b)=>problem(
    [key[0]+" Сколько процентов читателей прочитали хотя бы две книги?",key[1]+" Оқырмандардың неше пайызы кемінде екі кітап оқыды?",key[2]+" What percentage read at least two books?"],
    table(a,b,40-a-b),100-2.5*a,["«Хотя бы две» включает и две, и три.", "«Кемінде екі» екі мен үшті қамтиды.", "At least two includes two and three."],
    2.5*b,["Ты учёл только тех, кто прочитал ровно две.", "Тек екі кітап оқығандарды санадың.", "You counted only those who read exactly two."],
    step(["Всего 40 человек. Сложи две подходящие частоты.", "Барлығы 40 адам. Екі сәйкес жиілікті қос.", "There are 40 readers. Add both qualifying counts."],`${b}+${40-a-b}=${40-a}`),
    step(["Раздели на всех читателей и переведи в проценты.", "Барлық оқырман санына бөліп, пайызға айналдыр.", "Divide by the total and convert to percent."],`\\frac{${40-a}}{40}\\cdot100=${100-2.5*a}\\%`)),
} satisfies Record<string, Family>;

export const frequency=defineLesson("frequency-tables",{
  track:"unt-literacy",domain:"data",minutes:13,
  title:["Таблицы частот и доли","Жиілік кестелері мен үлестер","Frequency tables and proportions"],
  goal:["Научись читать таблицу, отличать число людей от числа предметов и выбирать знаменатель для доли.", "Кестеден адам мен зат санын ажыратып, үлестің бөлімін таңда.", "Read a table, distinguish people from items and choose the denominator."],
  idea:["Один ученик прочитал три книги. В опросе это один человек, а в подсчёте книг три экземпляра. Вопрос решает, какую строку таблицы использовать.", "Бір оқушы үш кітап оқыды. Сауалнамада бұл бір адам, ал кітап саны үшеу. Қай жолды қолдану керегін сұрақ анықтайды.", "One reader finished three books. That is one person in the survey and three items in the book total. Read the question before choosing a row."],
  foundation:step(["Частота показывает, сколько раз встретилось значение. В списке 1, 2, 2, 2, 3 двойка встретилась три раза.", "Жиілік мәннің неше рет кездескенін көрсетеді. 1, 2, 2, 2, 3 тізімінде екі саны үш рет кездеседі.", "Frequency counts occurrences. In 1, 2, 2, 2, 3 the value 2 occurs three times."],table(1,3,1)),
  theory:[
    [["Прочитай один столбец","Бір бағанды оқы","Read one column"],step(["Вверху x — книг на человека. Под ним f — людей. Средний столбец данных читается так — три человека прочитали по две книги. Это шесть книг.", "Жоғарыда x — бір адам оқыған кітап саны. Төменде f — адам саны. Ортадағы бағанда үш адам екі кітаптан оқыды. Барлығы алты кітап.", "The top row x gives books per person, the bottom row f gives people. The middle data column means three people read two books each, six books in total."],table(1,3,1))],
    [["Определи целое","Бүтінді анықта","Define the whole"],step(["Среди всех пяти читателей трое прочитали ровно две книги. Делим число подходящих людей на число всех людей. Количество книг в знаменатель не входит.", "Бес оқырманның үшеуі дәл екі кітап оқыды. Сәйкес адам санын барлық адам санына бөлеміз. Бөлімге кітап санын қоймаймыз.", "Three of the five readers read exactly two books. Divide qualifying readers by all readers. Books do not belong in the denominator."],"3/(1+3+1)=0.6=60\\%")]
  ],
  example:{prompt:["Верхняя строка — книг за месяц, нижняя — учеников. Какой процент учеников прочитал больше одной книги?", "Жоғарғы жолда айына оқылған кітап саны, төменде оқушы саны. Неше пайызы бір кітаптан артық оқыды?", "Top row shows books per month, bottom row shows students. What percentage read more than one book?"],formula:table(6,9,5),steps:[
    [["Посчитай всех","Барлығын сана","Count everyone"],step(["Складывай нижнюю строку.", "Төменгі жолды қос.", "Sum the bottom row."],"6+9+5=20")],
    [["Выбери подходящих","Сәйкестерін таңда","Select the group"],step(["Больше одной означает две или три.", "Бірден артық дегеніміз екі немесе үш.", "More than one means two or three."],"9+5=14")],
    [["Проверь долю","Үлесті тексер","Check the share"],step(["14 из 20 дают 70%. Остальные 6 из 20 дают 30%. Вместе 100%.", "20-ның 14-і 70%. Қалған 6-уы 30%. Барлығы 100%.", "14 out of 20 gives 70%. The other 6 account for 30%. Together they give 100%."],"14/20=7/10=70\\%")]
  ]},
  deeper:step(["В той же таблице найди медиану без длинного списка. Места 1–6 заняты единицами, 7–15 двойками. Оба центральных места, 10 и 11, попали в двойки. Медиана равна 2.", "Сол кестеден медиананы тап. 1–6 орындарда бірліктер, 7–15 орындарда екіліктер. Ортадағы 10 және 11 орындарда екі тұр. Медиана 2.", "Find the median without listing all entries. Positions 1–6 hold ones and 7–15 hold twos. Both central positions, 10 and 11, are twos. The median is 2."]),
  mistake:step(["Если вопрос начинается со слов «среди прочитавших больше одной», целое меняется. Теперь в группе 14 человек, из них 5 прочитали три книги. Доля будет 5/14.", "«Бірден артық кітап оқығандардың ішінде» десе, топ өзгереді. Енді 14 адамның 5-еуі үш кітап оқыды. Үлес 5/14.", "Among readers of more than one book changes the whole. Now 5 of 14 read three books. The fraction is 5/14."]),
  takeaway:["Прочитай один столбец словами. Затем определи, кого считаешь и с какой группой сравниваешь.", "Бір бағанды сөзбен оқы. Кімді санап, қай топпен салыстыратыныңды анықта.", "Say one column in words. Then identify whom you count and the group you compare with."],
  quickCheck:[
    {prompt:["Сколько наблюдений в таблице частот?", "Жиілік кестесінде неше бақылау бар?", "How many observations are there?"],formula:table(4,3,2),answer:9},
    {prompt:["Сколько процентов наблюдений имеют x = 2?", "Бақылаулардың неше пайызында x = 2?", "What percentage of observations have x = 2?"],formula:table(3,5,2),answer:50}
  ],
  practice:[frequencies.count(1,6),frequencies.missing(18,4)],check:[frequencies.total(7,1),frequencies.share(18,8)]
});
