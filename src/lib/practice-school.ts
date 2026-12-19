import { nine } from "./series/nine";
import { ten } from "./series/ten";
import { eleven } from "./series/eleven";
import { q, f } from "./series/model";
import type { Item } from "./practice-run";

const units=[...nine,...ten,...eleven];
const factorial=(n:number):number=>n<2?1:n*factorial(n-1);
export function schoolProblem({topic,seed,level}:Item){
  const transfer=level===3||(level===2&&seed%2===1);
  const a=2+Math.floor(seed/2)%(level===1?9:15), b=2+Math.floor(seed/32)%16;
  const unit=units.find(u=>u.id===topic);
  if(unit)return (transfer?unit.transfer:unit.direct)(a,b);
  const index=2+Math.floor(seed/7)%60;
  const n=3+Math.floor(seed/37)%6, x=transfer?a+b:a, y=x+b, s=x+y, p=x*y;
  const d=transfer?3:2, k=1+seed%4;
  const ask=(prompt:string,given:string,hint:string,formula:string,answer:number,method="Подставь числа и проверь вычисления.")=>
    q(prompt,given,hint,formula,method,Number.isInteger(answer)?String(answer):"",answer);
  switch(topic.replace(/^school-9-/,"")){
    case "systems-points":return ask("При каком y точка лежит на графике?",f`y=${b}x${transfer?"^2":""}+${a},\quad x=${n}`,"Замени x заданным числом.",f`y=${b}\cdot${n}${transfer?"^2":""}+${a}`,b*n**(transfer?2:1)+a);
    case "systems-intersections": {
      const h=(seed%3-1)*b;
      return ask("Сколько общих точек у параболы и горизонтальной прямой?",f`y=(x-${x})^2+${a},\quad y=${a+h}`,"Приравняй значения y. Может ли квадрат быть отрицательным?",f`(x-${x})^2=${h}`,Math.sign(h)+1,"Положительному числу соответствуют два корня, нулю один, отрицательному ни одного.");
    }
    case "systems-substitution":return ask("Найди большую из возможных координат x.",f`x+y=${s},\quad xy=${p}`,"Вырази y через x и подставь в произведение.",f`x(${s}-x)=${p}\iff(x-${x})(x-${y})=0`,y,"Сравни корни двух множителей.");
    case "systems-models":return ask(`Площадь участка ${p} м², периметр ${2*s} м. Участок прямоугольный. Чему равна меньшая сторона в метрах?`,"","Половина периметра равна сумме сторон.",f`u+v=${s},\ uv=${p},\quad ${x}\cdot${y}=${p}`,x,"Проверь, что пара множителей даёт нужную сумму.");
    case "systems-regions":return ask("Назови наименьшее целое y, при котором точка попадает в область.",f`y>x^2+${b},\quad x=${a}`,"Найди высоту границы при указанном x.",f`y>${a*a+b}`,a*a+b+1,"Граница исключена. Поднимись на одну единицу.");
    case "systems-overlap":return ask("Сколько целых y подходит при указанном x?",f`x^2<y\le ${a*a+b},\quad x=${a}`,"Нижняя граница исключена, верхняя включена.",f`${a*a}<y\le ${a*a+b}`,b,"Вычти нижнюю границу из верхней.");
    case "combinatorics-rules":return ask(`На выбор ${a} обложек и ${b} видов бумаги${transfer?" и "+n+" переплётов":""}. Сколько разных блокнотов можно собрать, выбрав по одному варианту каждого вида?`,"","Каждый следующий выбор доступен при любом предыдущем.",f`${a}\cdot${b}${transfer?"\\cdot"+n:""}`,a*b*(transfer?n:1));
    case "combinatorics-permutations":{
      const fixed=1+Math.floor(seed/2)%6,count=fixed+n;
      return ask(`На полке ${count} разных книг. Первые ${fixed} уже стоят на своих местах. Сколькими способами можно расставить оставшиеся книги?`,
        "","Вычти число закреплённых мест. Для каждого следующего места остаётся на одну книгу меньше.",f`(${count}-${fixed})!=${n}!`,factorial(n));
    }
    case "combinatorics-arrangements": case "combinatorics-combinations":{
      const x=index+2;
      if(topic.endsWith("arrangements"))return ask(`В забеге ${x} участников. Сколькими способами можно распределить первые ${d} места без ничьих?`,"","Порядок важен. Победитель уже не может занять второе место.",f`A_{${x}}^${d}=\frac{${x}!}{${x-d}!}`,x*(x-1)*(transfer?x-2:1));
    return ask(`Из ${x} учеников выбирают команду из ${d} человек без ролей. Сколько вариантов?`,"","Раздели число упорядоченных выборов на число перестановок в команде.",f`C_{${x}}^${d}=\frac{${x}!}{${d}!\,${x-d}!}`,x*(x-1)*(transfer?x-2:1)/factorial(d));
    }
    case "combinatorics-constraints":return ask(`Из ${a} красных и ${b} синих разных карточек выбирают пару. В ней нужна хотя бы одна синяя. Сколько пар подходит?`,"","Вычти из всех пар только полностью красные.",f`C_{${a+b}}^2-C_{${a}}^2`,(a+b)*(a+b-1)/2-a*(a-1)/2);
    case "combinatorics-binomial":return ask("Найди коэффициент при указанной степени x.",f`(x+${b})^${n},\quad x^{${n-d}}`,"Выбери скобки, из которых берёшь число вместо x.",f`C_{${n}}^${d}\cdot${b}^${d}`,n*(n-1)*(transfer?n-2:1)*b**d/factorial(d));
    case "progressions-sequences":return ask(`Чему равен член последовательности с номером ${n}?`,f`a_n=${a}n${transfer?"^2":""}-${b}`,"Подставь номер вместо n.",f`a_{${n}}=${a}\cdot${n}${transfer?"^2":""}-${b}`,a*n**(transfer?2:1)-b);
    case "progressions-arithmetic-term":
    case "sequences":return ask("В арифметической прогрессии найди указанный член.",f`a_${transfer?2:1}=${a},\quad d=${b},\quad a_{${n}}=?`,"Посчитай промежутки между известным и искомым членами.",f`${a}+${n-(transfer?2:1)}\cdot${b}`,a+(n-(transfer?2:1))*b);
    case "progressions-arithmetic-sum":return ask("Найди сумму первых n членов арифметической прогрессии.",f`a_1=${a},\ d=${b},\ n=${n}`,"Умножь среднее первого и последнего членов на их число.",f`S_n=\frac{(2\cdot${a}+${n-1}\cdot${b})\cdot${n}}{2}`,(2*a+(n-1)*b)*n/2);
    case "progressions-geometric-term":
    case "progressions-geometric-sum":{
      const sum=topic.endsWith("sum"),r=transfer?-d:d;
      return ask(sum?"Найди сумму первых n членов геометрической прогрессии.":"Найди n-й член геометрической прогрессии.",f`b_1=${a},\ q=${r},\ n=${n}`,sum?"Используй формулу суммы, учитывая знак знаменателя.":"До n-го члена нужно n − 1 умножений.",sum?f`S_n=${a}\frac{(${r})^${n}-1}{${r}-1}`:f`b_n=${a}\cdot(${r})^${n-1}`,sum?a*(r**n-1)/(r-1):a*r**(n-1));
    }
    case "progressions-geometric-infinite":return ask("Найди сумму бесконечной геометрической прогрессии.",f`b_1=${x},\ q=\frac{${transfer?-1:1}}{${n}}`,"Модуль знаменателя меньше 1. Раздели первый член на 1 − q.",f`S=\frac{${x}\cdot${n}}{${n+(transfer?1:-1)}}`,x*n/(n+(transfer?1:-1)));
    case "progressions-induction":return ask(`Для суммы Sₙ первых n нечётных чисел доказывают Sₙ = n². Что нужно прибавить к Sₖ при k = ${index}, чтобы перейти к Sₖ₊₁?`,"","Нужен следующий нечётный член, а не вся сумма.",f`(k+1)^2-k^2=2k+1`,2*index+1);
    case "angles-radians":return ask("Угол равен cπ радиан. Найди c.",f`${15*index}^\circ`,"В 180° содержится π радиан.",f`c=\frac{${15*index}}{180}`,index/12);
    case "angles-circle":
    case "trigonometry":{
      const x=1+Math.floor(seed/7)%36;
      return ask("Найди значение по единичной окружности.",f`${transfer?"\\cos":"\\sin"}(${90*x}^\circ)`,"Убери полные обороты по 360°. Синус — координата y, косинус — x.",f`${90*x}^\circ\equiv ${90*(x%4)}^\circ\pmod{360^\circ}`,[0,1,0,-1][(x+Number(transfer))%4]);
    }
    case "angles-properties":return ask("Найди наименьший положительный период в градусах.",f`y=\sin(${index}t)`,"Один оборот аргумента равен 360°.",f`T=360/${index}`,360/index);
    case "angles-identity":return ask("Найди квадрат косинуса.",f`\sin^2 t=\frac{${a}}{${a+b}}`,"Квадраты синуса и косинуса в сумме дают единицу.",f`\cos^2 t=1-\frac{${a}}{${a+b}}`,b/(a+b));
    case "angles-reduction":return ask("Вычисли выражение.",f`${x}\cos(180^\circ-${k*60}^\circ)`,"Косинус дополнительного до 180° угла меняет знак.",f`-${x}\cos(${k*60}^\circ)`,-x*[1,.5,-.5,-1,-.5][k]);
    case "angles-addition":{
      const x=2+seed%27, sum=[30,90,150,180,210,270][Math.floor(seed/27)%6];
      return ask("Сверни выражение и найди значение.",f`\sin ${x}^\circ\cos ${sum-x}^\circ+\cos ${x}^\circ\sin ${sum-x}^\circ`,"Узнай формулу синуса суммы.",f`\sin(${sum}^\circ)`,[.5,1,.5,0,-.5,-1][Math.floor(seed/27)%6]);
    }
    case "angles-double":return ask("Найди косинус двойного угла.",f`\sin^2 t=\frac{${a}}{${a+b}}`,"Выбери формулу без косинуса исходного угла.",f`\cos 2t=1-2\sin^2 t`,(b-a)/(a+b));
    case "angles-products":return ask("Вычисли произведение.",f`${2*x}\cos 60^\circ\cos ${60*k}^\circ`,"Удвоенное произведение косинусов равно сумме косинусов разности и суммы.",f`${x}(\cos(${60-60*k}^\circ)+\cos(${60+60*k}^\circ))`,x*[1,.5,-.5,-1,-.5][k]);
    case "chance-events":return ask(`Вероятность дождя ${index}%. Какова вероятность, что дождя не будет? Ответ дай в процентах.`,"","События противоположны.",f`100-${index}`,100-index);
    case "chance-classical":
    case "probability":return ask(`В мешке ${a} белых и ${b} чёрных шаров. Найди вероятность вынуть ${transfer?"два белых шара подряд без возвращения":"белый шар"} наугад.`,"","Раздели число подходящих шаров на общее. После извлечения пересчитай оба числа.",f`P=\frac{${a}}{${a+b}}${transfer?"\\cdot\\frac{"+(a-1)+"}{"+(a+b-1)+"}":""}`,a/(a+b)*(transfer?(a-1)/(a+b-1):1));
    case "chance-frequency":return ask(`Из ${s} бросков ${x} дали орла. Чему равна относительная частота решки?`,"","Сначала найди число выпадений решки.",f`\frac{${s}-${x}}{${s}}`,y/s);
    case "chance-geometry":return ask(`В квадрате со стороной ${s} см отмечен квадрат со стороной ${x} см. Точку выбирают равномерно. Какова вероятность попадания в малый квадрат?`,"","Сравни площади, а не стороны.",f`P=\frac{${x}^2}{${s}^2}`,x*x/(s*s));
    case "quadratic":return ask("Найди больший корень.",f`x^2-${s}x+${p}=0`,"Нужны два числа с заданной суммой и произведением.",f`(x-${x})(x-${y})=0`,y);
    case "logarithms":return ask("Вычисли логарифм.",f`\log_{${a}} ${a**k}`,"В какую степень нужно возвести основание?",f`${a}^${k}=${a**k}`,k);
    case "derivative":return ask(`Найди значение производной в точке x = ${n}.`,f`f(x)=${a}x^${d}-${b}x`,"Показатель степени выносим вперёд и уменьшаем на один.",f`f'(x)=${a*d}x^{${d-1}}-${b}`,a*d*n**(d-1)-b);
    case "remainders":return ask(`Найди остаток от деления числа на ${b}.`,f`${b*x+a}`,"Вычти ближайшее снизу кратное делителя.",f`${b*x+a}-${Math.floor((b*x+a)/b)}\cdot${b}`,a%b);
    case "pigeonhole":return ask(`Сколько минимум шаров нужно разложить по ${b} ящикам, чтобы при любом распределении в одном из них оказалось хотя бы ${x} шаров?`,"","Сколько поместится, если в каждом ящике на один меньше?",f`${b}\cdot${x-1}+1`,b*(x-1)+1,"Ещё один шар обязательно нарушит ограничение.");
    default:throw Error("Unknown school topic");
  }
}
