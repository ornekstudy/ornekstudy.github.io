import { defineLesson, problem, step, type Family } from "./chapter";

export const surfaces = {
  tiles:(a,b)=>problem(
    [`Пол ${a} м на ${a+b} м покрывают плитками 1 м на 1 м. Сколько плиток нужно без запаса?`,`${a} м және ${a+b} м еденді 1 м-ге 1 м тақташалармен жабады. Неше тақташа керек?`,`How many 1 m by 1 m tiles exactly cover a ${a} m by ${a+b} m floor?`],
    "",a*(a+b),["Сколько рядов и сколько плиток в ряду?", "Неше қатар және әр қатарда неше тақташа бар?", "Count rows and tiles per row."],
    a+b,["Посчитан один ряд. Повтори его по всей ширине.", "Бір қатарды санадың. Барлық қатарды ескер.", "That covers one row. Include every row."],
    step(["Раздели длину на сторону плитки.", "Ұзындықты тақташа қабырғасына бөл.", "Divide the length by the side of a tile."],`${a+b}/1=${a+b}`),
    step(["Умножь число плиток в ряду на число рядов.", "Қатардағы санды қатар санына көбейт.", "Multiply tiles per row by the row count."],`${a+b}\\cdot${a}=${a*(a+b)}`)),
  cut:(a,b)=>problem(
    [`Из прямоугольника ${a+2} на ${b+3} см вырезали угол 2 на 3 см. Сколько см² осталось?`,`${a+2} және ${b+3} см тіктөртбұрыштан 2 және 3 см бұрыш кесілді. Неше см² қалды?`,`A 2 by 3 cm corner is removed from a ${a+2} by ${b+3} cm rectangle. How many square centimeters remain?`],
    "",(a+2)*(b+3)-6,["Восстанови исходный прямоугольник.", "Бастапқы тіктөртбұрышты қалпына келтір.", "Restore the complete rectangle."],
    (a+2)*(b+3),["Это площадь до выреза. Удали шесть квадратных сантиметров.", "Бұл кесуге дейінгі аудан. Алты шаршы сантиметрді азайт.", "That is the original area. Subtract six square centimeters."],
    step(["Найди площадь целого.", "Толық ауданды тап.", "Find the full area."],`${a+2}\\cdot${b+3}=${(a+2)*(b+3)}`),
    step(["Вычти площадь вырезанного угла.", "Кесілген бұрыш ауданын азайт.", "Subtract the corner area."],`${(a+2)*(b+3)}-2\\cdot3=${(a+2)*(b+3)-6}`)),
  scale:(a,b)=>problem(
    [`На плане участок занимает ${a} см². Один сантиметр плана соответствует ${b} м. Найди площадь участка в м².`,`Жоспарда жер телімі ${a} см². Жоспардағы 1 см шын мәнінде ${b} м. Телімнің ауданы неше м²?`,`A plot covers ${a} square centimeters on a plan. Each centimeter represents ${b} meters. Find the actual area in square meters.`],
    "",a*b*b,["Какую площадь представляет квадрат 1 см на 1 см?", "1 см-ге 1 см шаршы қандай ауданды білдіреді?", "What area does a 1 cm by 1 cm square represent?"],
    a*b,["Ты изменил только длину. Ширина клетки тоже меняется.", "Тек ұзындықты өзгерттің. Ені де өзгереді.", "You scaled only the length. The width changes too."],
    step(["Переведи в метры обе стороны одной клетки.", "Торкөздің екі қабырғасын да метрге айналдыр.", "Convert both sides of one cell to meters."],`${b}\\cdot${b}=${b*b}`),
    step(["Умножь на число клеток.", "Торкөз санына көбейт.", "Multiply by the cell count."],`${a}\\cdot${b*b}=${a*b*b}`)),
  path:(a,b)=>problem(
    [`Внутри сада ${a+2} м на ${b+2} м вдоль всех сторон идёт дорожка шириной 1 м. Какова площадь дорожки в м²?`,`${a+2} м және ${b+2} м бақтың ішінде барлық шетін бойлай ені 1 м жол бар. Жолдың ауданы неше м²?`,`A 1 m wide path runs inside all four edges of a ${a+2} m by ${b+2} m garden. Find the path area in square meters.`],
    "",(a+2)*(b+2)-a*b,["Убери по метру с обоих концов каждого измерения.", "Әр өлшемнің екі шетінен бір метрден ал.", "Remove a meter from both ends of each dimension."],
    2*(a+b+4),["Если сложить четыре полосы полной длины, каждый угол попадёт в сумму дважды.", "Төрт жолақты толық ұзындығымен қоссаң, бұрыштар екі рет саналады.", "Four full strips count every corner twice."],
    step(["Найди площадь внутреннего прямоугольника.", "Ішкі тіктөртбұрыштың ауданын тап.", "Find the inner rectangle's area."],`(${a+2}-2)(${b+2}-2)=${a*b}`),
    step(["Вычти середину из площади сада.", "Бақ ауданынан ортасын азайт.", "Subtract the center from the whole garden."],`${(a+2)*(b+2)}-${a*b}=${(a+2)*(b+2)-a*b}`)),
} satisfies Record<string, Family>;

export const area=defineLesson("area-scale",{
  track:"unt-literacy",domain:"measurement",minutes:13,
  title:["Площадь, вырезы и масштаб","Аудан, қиықтар және масштаб","Area, cutouts and scale"],
  goal:["Находи площадь сложной фигуры и переводи площадь с плана в реальные размеры.", "Күрделі пішіннің ауданын тауып, жоспардағы ауданды нақты ауданға айналдыр.", "Find compound areas and convert a plan area to actual area."],
  idea:["У двора из прошлого урока размеры 8 м на 4 м. Сетка идёт по границе, а газон заполняет всю поверхность. Вообрази четыре ряда по восемь квадратов. Чтобы покрыть двор, нужно 32 квадрата площадью 1 м² каждый.", "Алдыңғы аула 8 м және 4 м. Тор шетін қоршайды, көгал бетін жабады. Әрқайсысында сегіз шаршыдан төрт қатар бар. Барлығы 32 шаршы метр.", "The previous yard measured 8 m by 4 m. Fence follows the edge while grass covers the surface. Four rows of eight unit squares cover 32 square meters."],
  foundation:step(["Квадратный метр — квадрат со стороной один метр. В каждой стороне 100 см, поэтому внутри сто рядов по сто квадратных сантиметров.", "Бір шаршы метр — қабырғасы бір метр шаршы. Әр қабырғада 100 см. Жүз қатардың әрқайсысында жүз шаршы сантиметр бар.", "A square meter is a square one meter on each side. Each side has 100 cm, giving 100 rows of 100 square centimeters."],"1\\,\\mathrm{m}^2=10\\,000\\,\\mathrm{cm}^2"),
  theory:[
    [["Дополни фигуру","Пішінді толықтыр","Complete the shape"],step(["Если из прямоугольника вырезан угол, мысленно верни его. Умножь длину целого на ширину, затем вычти площадь возвращённой части. Все размеры должны быть в одних единицах.", "Бұрышы кесілсе, оны ойша орнына қой. Толық ұзындық пен енді көбейтіп, қосқан бөліктің ауданын азайт. Өлшем бірліктерін теңестір.", "Restore a missing corner. Multiply full length by width and subtract the area you added. Use consistent units."],"S=ab-cd")],
    [["Меняй обе стороны","Екі қабырғаны өзгерт","Scale both directions"],step(["Если 1 см на плане означает 3 м, то 1 см² представляет квадрат 3 м на 3 м. Каждая клетка плана даёт 9 м².", "Жоспарда 1 см шындықта 3 м болса, 1 см² — 3 м-ге 3 м шаршы. Әр торкөз 9 м² береді.", "If 1 cm stands for 3 m, then 1 square centimeter represents a 3 m by 3 m square. Each cell represents 9 square meters."],"3\\cdot3=9")]
  ],
  example:{prompt:["На плане парк занимает прямоугольник 6 на 4 см. Угол 2 на 1 см отведён под киоск. Один сантиметр означает 5 м. Сколько м² останется под газон?", "Жоспарда саябақ 6 және 4 см тіктөртбұрыш. 2 және 1 см бұрыш дүңгіршекке бөлінді. 1 см шындықта 5 м. Көгалға неше м² қалады?", "A park measures 6 by 4 cm on a plan. A 2 by 1 cm corner is reserved for a kiosk. Each cm represents 5 m. How many square meters remain for grass?"],steps:[
    [["Считай на плане","Жоспардан баста","Start on the plan"],step(["В парке 24 клетки, две занимает киоск. Остаётся 22 см² на плане.", "24 торкөздің екеуі дүңгіршекке тиесілі. Жоспарда 22 см² қалады.", "The kiosk takes two of the 24 cells, leaving 22 square centimeters."],"6\\cdot4-2\\cdot1=22")],
    [["Переведи клетку","Бір торкөзді түрлендір","Convert one cell"],step(["Ширина и длина клетки в реальности по пять метров.", "Торкөздің нақты ені мен ұзындығы бес метрден.", "Both sides measure five meters in reality."],"5^2=25")],
    [["Проверь вторым способом","Басқа жолмен тексер","Check another way"],step(["22 клетки по 25 м² дают 550 м². Проверим по реальным размерам парка и киоска.", "22 торкөздің әрқайсысы 25 м², барлығы 550 м². Нақты өлшемдермен тексер.", "22 cells at 25 square meters give 550. Verify using the actual dimensions."],"30\\cdot20-10\\cdot5=550")]
  ]},
  deeper:step(["При увеличении обеих сторон в k раз периметр растёт в k раз, площадь в k² раз. При удвоении размеров в новую фигуру помещаются четыре исходных прямоугольника.", "Екі қабырғаны k есе арттырсақ, периметр k есе, аудан k² есе өседі. Екі еселегенде төрт бастапқы тіктөртбұрыш сыяды.", "Scaling both sides by k multiplies perimeter by k and area by k squared. Doubling fits four original rectangles."],"(ka)(kb)=k^2ab"),
  mistake:step(["Вычитая размеры выреза из обеих сторон, ты убираешь две длинные полосы. При маленьком вырезе из угла вычитай только его площадь.", "Қиық өлшемдерін екі қабырғадан азайтсаң, екі ұзын жолақ кетеді. Бұрыштан тек қиық ауданын азайт.", "Shortening both sides removes two whole strips. A corner cut removes only the area of that corner."]),
  takeaway:["Приведи длины к одной единице, вычти лишнюю площадь и проверь квадрат масштаба.", "Ұзындықтарды бір бірлікке келтір, артық ауданды азайт және масштаб квадратын тексер.", "Match units, remove unwanted area and check the squared scale."],
  quickCheck:[
    {prompt:["Найди площадь прямоугольника 6 на 4.", "6 мен 4 өлшемді тіктөртбұрыш ауданын тап.", "Find the area of a 6 by 4 rectangle."],answer:24},
    {prompt:["Один см на плане равен 4 м. Сколько м² представляют 2 см²?", "Жоспарда 1 см шындықта 4 м. 2 см² неше м² береді?", "One cm represents 4 m. How many square meters do 2 square cm represent?"],answer:32}
  ],
  practice:[surfaces.tiles(3,1),surfaces.cut(1,4)],check:[surfaces.scale(1,6),surfaces.path(18,6)]
});
