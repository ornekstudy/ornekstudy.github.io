import { defineLesson, problem, step, type Family } from "./chapter";

export const borders = {
  fence:(a,b)=>problem(
    [`Сад имеет форму прямоугольника со сторонами ${a} м и ${a+b} м. Сколько метров ограды нужно по всему краю?`,`Тіктөртбұрышты бақтың қабырғалары ${a} м және ${a+b} м. Толық қоршауға неше метр қажет?`,`A rectangular garden measures ${a} m by ${a+b} m. How many meters of fence enclose it completely?`],
    "",2*(2*a+b),["Начни с двух соседних сторон.", "Екі көршілес қабырғадан баста.", "Start with two adjacent sides."],
    2*a+b,["Ты обошёл половину сада. Остались ещё две такие стороны.", "Бақтың жартысын айналдың. Тағы осындай екі қабырға бар.", "You covered half the boundary. Two matching sides remain."],
    step(["Сложи длину и ширину.", "Ұзындығы мен енін қос.", "Add length and width."],`${a}+${a+b}=${2*a+b}`),
    step(["Удвой результат, чтобы вернуться к началу.", "Бастапқы орынға оралу үшін нәтижені екі еселе.", "Double to complete the trip around the garden."],`P=2\\cdot${2*a+b}=${2*(2*a+b)}`)),
  width:(a,b)=>problem(
    [`Периметр прямоугольника ${4*a+2*b} см, длина ${a+b} см. Найди ширину в сантиметрах.`,`Тіктөртбұрыштың периметрі ${4*a+2*b} см, ұзындығы ${a+b} см. Енін сантиметрмен тап.`,`A rectangle has perimeter ${4*a+2*b} cm and length ${a+b} cm. Find its width in centimeters.`],
    "",a,["Что останется в половине периметра?", "Периметрдің жартысы неге тең?", "What does half the perimeter represent?"],
    2*a,["Это две ширины вместе. Раздели их сумму пополам.", "Бұл екі еннің қосындысы. Екіге бөл.", "That is the sum of both widths. Halve it."],
    step(["В половину периметра входят одна длина и одна ширина.", "Жарты периметр бір ұзындық пен бір еннен тұрады.", "Half the perimeter contains one length and one width."],`${4*a+2*b}/2=${2*a+b}`),
    step(["Вычти известную длину.", "Белгілі ұзындықты азайт.", "Subtract the known length."],`${2*a+b}-${a+b}=${a}`)),
  wall:(a,b)=>problem(
    [`Площадка ${a} м на ${a+b} м длинной стороной примыкает к стене. Сколько метров сетки нужно на три свободные стороны?`,`${a} м және ${a+b} м өлшемді алаңның ұзын жағы қабырғаға тірелген. Қалған үш жағына неше метр тор қажет?`,`A ${a} m by ${a+b} m yard has one longer side against a wall. How many meters of mesh cover the three free sides?`],
    "",3*a+b,["Отметь сторону, где уже есть стена.", "Қабырғасы бар жағын белгіле.", "Mark the side already covered by the wall."],
    4*a+2*b,["Весь периметр включает стену. Убери одну длинную сторону.", "Толық периметрге қабырға кіреді. Бір ұзын жағын алып таста.", "The full perimeter includes the wall. Remove one long side."],
    step(["Обе короткие стороны свободны.", "Екі қысқа жағы да бос.", "Both short sides need mesh."],`2\\cdot${a}=${2*a}`),
    step(["Добавь оставшуюся длинную сторону.", "Қалған ұзын жағын қос.", "Include the remaining long side."],`${2*a}+${a+b}=${3*a+b}`)),
  gate:(a,b)=>problem(
    [`У квадратного двора со стороной ${a+b} м оставляют проём шириной ${b} м. Сколько метров забора потребуется?`,`Қабырғасы ${a+b} м шаршы аулада ені ${b} м қақпа орны қалдырылады. Неше метр қоршау керек?`,`A square yard has side ${a+b} m. A single ${b} m opening is left for a gate. How many meters of fencing are needed?`],
    "",4*a+3*b,["Сколько проёмов во всём заборе?", "Бүкіл қоршауда неше қақпа бар?", "How many openings are there in total?"],
    4*a,["Ты вычел проём из каждой стороны. Проём всего один.", "Әр жақтан қақпа енін азайттың. Қақпа біреу ғана.", "You removed a gate from every side. There is only one."],
    step(["Сначала вычисли полный периметр квадрата.", "Алдымен шаршының толық периметрін тап.", "First find the entire square perimeter."],`4\\cdot${a+b}=${4*(a+b)}`),
    step(["Вычти ширину проёма один раз.", "Қақпа енін бір рет азайт.", "Subtract the opening once."],`${4*(a+b)}-${b}=${4*a+3*b}`)),
} satisfies Record<string, Family>;

export const perimeter = defineLesson("boundary-length",{
  track:"unt-literacy",domain:"measurement",minutes:11,
  title:["Периметр и длина ограды","Периметр және қоршау ұзындығы","Perimeter and fencing"],
  goal:["Определи по условию, какие отрезки нужно сложить и какие оставить без ограды.", "Шарттан қай кесінділерді қосу керегін, қай жерге қоршау қажет еместігін анықта.", "Identify which edges need fencing and which to leave out."],
  idea:["Представь, что ты протянул верёвку вокруг школьного двора. Её длина равна периметру. Если вдоль одной стороны уже стоит здание, для забора понадобится меньше материала. Сначала проведи пальцем по нужной части границы.", "Мектеп ауласын жіппен айналдыра қоршадың делік. Жіп ұзындығы периметрге тең. Бір жағында ғимарат тұрса, қоршауға материал аз кетеді. Керек шекараны саусағыңмен жүргізіп шық.", "Stretch a rope all the way around the schoolyard. Its length is the perimeter. If a building borders one side, you need less fence. Trace the required edges first."],
  foundation:step(["Периметр измеряют в единицах длины. Сначала приведи длины к одной единице. Например, метр и 40 сантиметров дают 140 сантиметров.", "Периметр ұзындық бірлігімен өлшенеді. Барлығын бір бірлікке келтір. Бір метр және 40 сантиметр бірге 140 сантиметр.", "Perimeter uses length units. Convert before adding. One meter and 40 centimeters make 140 centimeters."],"100+40=140"),
  theory:[
    [["Обойди все стороны","Барлық қабырғаны айнал","Walk all four sides"],step(["У прямоугольника противоположные стороны равны. В полном обходе длина a и ширина b встретятся по два раза.", "Тіктөртбұрыштың қарама-қарсы қабырғалары тең. Толық айналымда a ұзындығы мен b ені екі реттен кездеседі.", "Opposite sides of a rectangle match. One full circuit includes length a and width b twice each."],"\\begin{aligned}P&=a+b+a+b\\\\&=2(a+b)\\end{aligned}")],
    [["Отметь исключения","Ерекше бөліктерді белгіле","Mark exceptions"],step(["Если ограду ставят только с трёх сторон, сложи эти три длины. Если есть вход, вычти ширину входа только из того участка, где он расположен.", "Қоршау үш жаққа қойылса, сол үш ұзындықты қос. Кіреберіс енін тек ол орналасқан бөліктен азайт.", "For three fenced sides add only those three lengths. Subtract an entrance only from the edge that contains it."])]
  ],
  example:{prompt:["Участок 8 м на 4 м примыкает длинной стороной к зданию. На противоположной стороне оставят вход 2 м. Сколько метров сетки купить?", "Өлшемі 8 м және 4 м алаң ұзын жағымен ғимаратқа тірелген. Қарсы жақта ені 2 м кіреберіс қалады. Неше метр тор алу керек?", "An 8 m by 4 m yard touches a building along a long edge. The opposite edge has a 2 m entrance. How many meters of mesh are needed?"],steps:[
    [["Исключи стену","Қабырғаны алып таста","Exclude the wall"],step(["Верхние 8 м уже закрыты. По бокам нужно по 4 м.", "Жоғарғы 8 м жабық. Екі бүйірге 4 метрден қажет.", "The top 8 m are covered. Each short side needs 4 m."],"4+4=8")],
    [["Оставь проход","Жол қалдыр","Leave the entrance"],step(["Нижняя сторона длиной 8 м. Два метра оставляем свободными.", "Төменгі жақ 8 м. Екі метрін бос қалдырамыз.", "Leave two meters open on the 8 m lower edge."],"8-2=6")],
    [["Сложи и проверь","Қосып тексер","Add and verify"],step(["Получилось 14 м сетки. Если вернуть стену и проход, выйдет полный периметр 24 м.", "14 м тор қажет. Қабырға мен кіреберісті қоссақ, толық периметр 24 м шығады.", "The mesh totals 14 m. Adding the wall and gate back gives the full 24 m perimeter."],"\\begin{gathered}8+6=14\\\\14+8+2=24\\end{gathered}")]
  ]},
  deeper:step(["Если обе стороны прямоугольника увеличить в k раз, каждый отрезок границы удлинится в k раз. Поэтому и периметр умножится на k.", "Екі өлшемді де k есе арттырсақ, шекараның әр кесіндісі k есе ұзарады. Периметр де k есе артады.", "Scaling both dimensions by k multiplies every boundary segment, and hence the perimeter, by k."],"2(ka+kb)=kP"),
  mistake:step(["Умножая 8 м на 4 м, ты получишь 32 м². Это место для газона. Сетку отмеряют вдоль края в метрах.", "8 м мен 4 м-ді көбейтсең, 32 м² шығады. Бұл көгал ауданы. Торды шетімен метрмен өлшейді.", "Multiplying 8 m by 4 m gives 32 square meters of grass. Mesh runs along the edge in meters."]),
  takeaway:["Обведи нужные участки, приведи длины к одной единице и сложи их.", "Қажетті бөліктерді белгілеп, ұзындықтарды бір бірлікке келтір де қос.", "Trace the required edges, convert to one unit and add."],
  quickCheck:[
    {prompt:["Периметр прямоугольника 6 на 3?", "6 және 3 қабырғалы тіктөртбұрыштың периметрі қандай?", "Find the perimeter of a 6 by 3 rectangle."],answer:18},
    {prompt:["Сколько метров ограды нужно на три стороны квадрата со стороной 5 м?", "Қабырғасы 5 м шаршының үш жағына неше метр қоршау қажет?", "How many meters cover three sides of a 5 m square?"],answer:15}
  ],
  practice:[borders.fence(4,1),borders.width(18,5)],check:[borders.wall(6,1),borders.gate(18,3)]
});
