import { defineLesson, problem, step, type Family } from "./chapter";

export const models = {
  start:(a,b)=>problem(
    [`Бак теряет ${a} л в минуту. Через 5 минут осталось ${b} л. Сколько литров было в начале?`,`Бак минутына ${a} л су жоғалтады. 5 минуттан соң ${b} л қалды. Бастапқыда неше литр болды?`,`A tank drains at ${a} liters per minute. After 5 minutes, ${b} liters remain. How many liters were initially in the tank?`],
    "",5*a+b,["Initially означает при t = 0. Верни потерянную воду.","Initially дегеніміз t = 0. Аққан суды қайта қос.","Initially means at t = 0. Put the lost water back."],
    5*a,["Это потерянный объём. В баке ещё осталась вода.","Бұл аққан су. Бакта су қалды.","That is the amount lost. Some water remains."],
    step(["Умножь скорость убывания на время.", "Кему жылдамдығын уақытқа көбейт.", "Multiply the drain rate by the elapsed time."],`5\\cdot${a}=${5*a}`),
    step(["Сложи остаток и потери.", "Қалдық пен шығынды қос.", "Add what remains and what drained."],`V(0)=${b}+${5*a}=${5*a+b}`)),
  change:(a,b)=>problem(
    [`Высота растения в сантиметрах через t недель задана формулой. На сколько сантиметров оно вырастет с недели 2 до недели ${2+b}?`,`Өсімдіктің t аптадан кейінгі биіктігі сантиметрмен берілген. 2-аптадан ${2+b}-аптаға дейін қанша сантиметр өседі?`,`H models a plant's height in centimeters after t weeks. By how many centimeters does its height increase from week 2 to week ${2+b}?`],
    `H(t)=${a}t+12`,a*b,["By how many спрашивает об изменении. Сколько недель прошло?", "By how many өзгерісті сұрайды. Неше апта өтті?", "Find the elapsed weeks before using the weekly rate."],
    a*(b+2)+12,["Это высота в конце. Вычти высоту в начале интервала.","Бұл соңғы биіктік. Бастапқы биіктікті азайт.","That is the final height. Subtract the height at week 2."],
    step(["Найди длину промежутка.", "Аралық ұзындығын тап.", "Find the elapsed time."],`${b+2}-2=${b}`),
    step(["Начальные 12 см входят в обе высоты и сокращаются. Остаётся прирост.", "Бастапқы 12 см екі мәнде де бар, сондықтан қысқарады.", "The initial 12 cm cancels in the difference. Multiply the rate by elapsed time."],`\\Delta H=${a}\\cdot${b}=${a*b}`)),
  fee:(a,b)=>problem(
    [`Клуб берёт взнос один раз и одинаковую плату за каждое занятие. 2 занятия вместе со взносом стоят $${a+2*b}, 5 стоят $${a+5*b}. Чему равен взнос в долларах?`,`Клуб бір реттік жарна және әр сабаққа бірдей ақы алады. Жарнамен бірге 2 сабақ $${a+2*b}, ал 5 сабақ $${a+5*b} тұрады. Жарна неше доллар?`,`A club charges a one-time fee plus a constant price per class. Including the fee, 2 classes cost $${a+2*b} and 5 classes cost $${a+5*b}. What is the one-time fee in dollars?`],
    "",a,["В разности двух сумм взнос исчезнет.", "Екі соманың айырмасында жарна қысқарады.", "Subtract the totals to cancel the one-time fee."],
    a+b,["Это цена одного занятия вместе со взносом. Убери ещё одно занятие.", "Бұл бір сабақ пен жарна. Тағы бір сабақ ақысын азайт.", "That still includes one class. Subtract its price."],
    step(["Раздели доплату за три занятия на три.", "Үш сабаққа қосылған ақыны үшке бөл.", "Divide the cost of three additional classes by three."],`(${a+5*b}-${a+2*b})/3=${b}`),
    step(["Из первой суммы вычти стоимость двух занятий.", "Бірінші сомадан екі сабақтың ақысын азайт.", "Remove the two class charges from the first total."],`${a+2*b}-2\\cdot${b}=${a}`)),
  predict:(a,b)=>problem(
    [`В час 3 в зале ${a} человек, в час 5 их ${a+2*b}. По линейной модели сколько будет в час 8?`,`3-сағатта залда ${a} адам, ал 5-сағатта ${a+2*b} адам болды. Сызықтық модель бойынша 8-сағатта неше адам болады?`,`A linear model gives ${a} visitors at hour 3 and ${a+2*b} visitors at hour 5. How many visitors does the model predict at hour 8?`],
    "",a+5*b,["Начни с известного значения в час 5.", "5-сағаттағы белгілі мәннен баста.", "Start with the known value at hour 5."],
    a+8*b,["Первое наблюдение сделано в час 3. От него прошло пять часов.", "Алғашқы бақылау 3-сағатта жасалды. Содан бері бес сағат өтті.", "The first reading was at hour 3. Only five hours elapsed."],
    step(["Найди прирост за один час.", "Бір сағаттағы өсімді тап.", "Find the hourly increase."],`(${a+2*b}-${a})/2=${b}`),
    step(["От пятого часа до восьмого ещё три часа.", "Бесіншіден сегізіншіге дейін үш сағат бар.", "From hour 5 to hour 8 add three hourly increases."],`${a+2*b}+3\\cdot${b}=${a+5*b}`)),
} satisfies Record<string, Family>;

export const model = defineLesson("linear-models",{
  track:"sat-math",domain:"algebra",minutes:14,
  title:["Линейная модель по условию","Мәтіннен сызықтық модель құру","Building a linear model"],
  goal:["Различай начальное значение и скорость изменения. Восстанови их по двум наблюдениям.", "Бастапқы мән мен өзгеріс жылдамдығын ажырат. Оларды екі бақылаудан тап.", "Distinguish starting value from rate and recover both from two observations."],
  idea:["Через две минуты в баке 16 литров, через пять минут 25 литров. Можно ли узнать, сколько было в самом начале? Да, если вода прибывала равномерно. Сначала найдём прибавку за минуту, затем вернёмся к нулевой минуте.", "Екі минуттан соң бакта 16 литр, бес минуттан соң 25 литр болды. Су бірқалыпты құйылса, бастапқы көлемді табуға болады. Минуттық өсімді тап та, нөлінші минутқа орал.", "A tank holds 16 liters after two minutes and 25 after five. Can we recover the starting amount? With constant inflow, find the increase per minute and work back to minute zero."],
  foundation:step(["За три минуты добавилось 9 литров. Чтобы получить литры за одну минуту, раздели литры на минуты. Слово per указывает единицу сравнения.", "Үш минутта 9 литр қосылды. Бір минуттағы өсім үшін литрді минутқа бөл. Per сөзі бірлікке шаққандағы шаманы білдіреді.", "Nine liters were added over three minutes. Divide liters by minutes to find liters per minute."],"(25-16)/(5-2)=3"),
  theory:[
    [["Что означает per","Per нені білдіреді","Read the rate"],step(["В записи V(t) буква t обозначает время, V — объём. Коэффициент при t показывает, сколько литров меняется за минуту. При сливе он отрицательный.", "V(t) жазуында t — уақыт, V — көлем. t коэффициенті көлемнің минут сайынғы өзгерісін береді. Су ақса, ол теріс.", "In V(t), t is time and V is volume. The coefficient of t measures change per minute. Draining makes it negative."],"V(t)=mt+b")],
    [["Что означает initial","Initial нені білдіреді","Find the initial value"],step(["Initial value — значение при t = 0. В примере за две минуты уже добавили 6 литров. Чтобы узнать старт, вычти их из 16.", "Initial value — t = 0 кезіндегі мән. Екі минутта 6 литр қосылды. Бастапқы көлем үшін оны 16-дан азайт.", "The initial value is the value at t = 0. Six liters entered during the first two minutes. Subtract them from 16."],"b=16-2\\cdot3=10")],
  ],
  example:{prompt:["Через 2 часа высота свечи 18 см, через 5 часов 12 см. Свеча сгорает равномерно. Какой была её начальная высота в сантиметрах?","Шамның биіктігі 2 сағаттан кейін 18 см, 5 сағаттан кейін 12 см. Шам бірқалыпты жанады. Бастапқы биіктігі неше сантиметр еді?","A candle is 18 cm tall after 2 hours and 12 cm tall after 5 hours. It burns at a constant rate. What was its initial height, in cm?"],steps:[
    [["Определи направление","Бағытты анықта","Find the direction"],step(["Свеча стала короче на 6 см за 3 часа. За час изменение равно −2 см.", "Шам үш сағатта 6 см қысқарды. Сағатына өзгеріс −2 см.", "The candle loses 6 cm in 3 hours, a change of −2 cm per hour."],"m=\\frac{12-18}{5-2}=-2")],
    [["Вернись к началу","Басына орал","Work backward"],step(["Initial height — высота до горения. К двум часам уже сгорели 4 см. Верни их.", "Initial height — жанғанға дейінгі биіктік. Екі сағатта 4 см жанып кетті. Оны қайта қос.", "Initial height means before burning. Add back the 4 cm already lost by hour two."],"b=18+2\\cdot2=22")],
    [["Проверь вторую точку","Екінші нүктені тексер","Check the other point"],step(["Через пять часов высота должна составить 12 см. Совпало.", "Бес сағаттан кейін 12 см болуы керек. Сәйкес келді.", "At hour five the model should give 12 cm. It does."],"H(5)=22-2\\cdot5=12")]
  ]},
  deeper:step(["Изменение отсчитывают от любой известной точки. Эта запись полезна, когда при нулевом времени наблюдений нет. Модель свечи имеет смысл только до её полного сгорания.", "Өзгерісті кез келген белгілі нүктеден санауға болады. Бұл бастапқы бақылау жоқта ыңғайлы. Шам моделі толық жанып біткенше ғана жарамды.", "Measure change from any known point, even without a reading at zero. The candle model only makes sense until the candle burns out."],"y=y_1+m(x-x_1)"),
  mistake:step(["Первое указанное число может относиться ко второй минуте. Проверь время у каждого измерения, прежде чем назвать его начальным.", "Алғашқы берілген сан екінші минутқа қатысты болуы мүмкін. Бастапқы мәнді атамас бұрын уақытты тексер.", "The first observation may be at minute two. Check the time attached to each reading before calling it the initial value."]),
  takeaway:["Per подсказывает скорость изменения. Initial означает при нуле. Проверь модель на втором наблюдении.", "Per өзгеріс жылдамдығын, initial нөлдегі мәнді көрсетеді. Модельді екінші бақылаумен тексер.", "Per suggests a rate. Initial means at zero. Check against a second reading."],
  quickCheck:[
    {prompt:["Чему равно V(0)?","V(0) неге тең?","What is V(0)?"],formula:"V(t)=9-2t",answer:9},
    {prompt:["Найди изменение y за единицу x на прямой через точки.", "Берілген нүктелер арқылы өтетін түзудің көлбеулік коэффициентін тап.", "Find the rate of change of y per unit x on the line."],formula:"(1,8),\\ (4,2)",answer:-2}
  ],
  practice:[models.start(4,18),models.change(3,18)],check:[models.fee(18,7),models.predict(20,3)]
});
