import type { Localized, TrackId } from "./exams";
import { followupTopics } from "./exam-followup-lessons";
import { thirdTopics } from "./exam-third-lessons";
import { chapterTopics } from "./exam-chapters";

export type ExamStudyStep = { text: Localized; formula?: string };

type ExamQuestionPrompt = {
  prompt: Localized;
  formula?: string;
  answer: number;
};

export type ExamLessonQuestion = ExamQuestionPrompt & {
  id: string;
  hint?: Localized;
  mistake?: { answer: number; note: Localized };
  steps: readonly ExamStudyStep[];
};

export type ExamTopic = {
  id: string;
  track: TrackId;
  title: Localized;
  goal: Localized;
  domain: string;
  minutes: number;
  theory: readonly ExamStudyStep[];
  example: { prompt: Localized; formula?: string; steps: readonly ExamStudyStep[] };
  practice: readonly ExamLessonQuestion[];
  check: readonly ExamLessonQuestion[];
  quickCheck: readonly [ExamQuestionPrompt, ExamQuestionPrompt];
};

const starterTopics: Record<TrackId, ExamTopic> = {
  "sat-math": {
    id: "linear-equations",
    track: "sat-math",
    title: ["Линейные уравнения", "Сызықтық теңдеулер", "Linear equations"],
    goal: ["Потренируйся находить неизвестное число, даже если в уравнении есть скобки.", "Теңдеуде жақша болса да, белгісіз санды табуды үйрен.", "Learn to find the unknown even when the equation has parentheses."],
    domain: "algebra",
    minutes: 12,
    quickCheck: [
      { prompt: ["Найди x.", "x-ті тап.", "Find x."], formula: "2x+5=21", answer: 8 },
      { prompt: ["Найди x.", "x-ті тап.", "Find x."], formula: "3(x-1)=x+7", answer: 5 },
    ],
    theory: [
      { text: ["Уравнение говорит, что выражения слева и справа равны. Чтобы равенство сохранилось, прибавляй или вычитай одно и то же с обеих сторон. Умножать и делить также можно, если число отлично от нуля.", "Теңдеудің екі жағындағы өрнектер тең. Теңдікті сақтау үшін екі жаққа да бірдей сан қос немесе азайт. Екі жағын бірдей нөлден өзге санға көбейтуге не бөлуге болады.", "An equation says both expressions have the same value. Add or subtract the same amount on each side to preserve equality. You can also multiply or divide both sides by the same nonzero number."] },
      { text: ["Если x только внутри скобок, часто удобнее сначала убрать внешнюю операцию. Если x уже с обеих сторон, раскрой скобки, собери члены с x в одной части и числа в другой.", "x тек жақшаның ішінде болса, алдымен сыртқы амалды алып тастау ыңғайлы. x екі жақта да болса, жақшаны ашып, x бар мүшелерді бір жаққа, сандарды екінші жаққа жина.", "When x appears only inside parentheses, it can be easier to undo the outside operations first. When x appears on both sides, expand and collect the x terms on one side and the constants on the other."] },
    ],
    example: {
      prompt: ["Найди x и проверь подстановкой.", "x-ті тап та, орнына қойып тексер.", "Find x and check by substitution."],
      formula: "2(x-3)+4=16",
      steps: [
        { text: ["Вычти 4 из обеих частей. Это оставляет снаружи скобок только множитель 2.", "Екі жақтан 4-ті азайт. Жақшаның сыртында тек 2 көбейткіші қалады.", "Subtract 4 from both sides. Only the multiplier 2 remains outside the parentheses."], formula: "2(x-3)=12" },
        { text: ["Раздели обе части на 2, затем прибавь 3. Теперь x остался один.", "Екі жақты 2-ге бөл, содан кейін екі жаққа 3 қос. x жалғыз қалды.", "Divide both sides by 2, then add 3. Now x is isolated."], formula: "x-3=6\\quad\\Longrightarrow\\quad x=9" },
        { text: ["Подставь 9 в исходное уравнение. Левая часть равна правой.", "Бастапқы теңдеуге 9-ды қой. Сол жақ оң жаққа тең.", "Substitute 9 in the original equation. The two sides agree."], formula: "2(9-3)+4=16" },
      ],
    },
    practice: [
      {
        id: "study-sat-linear-basic-v1",
        prompt: ["Найди x.", "x-ті тап.", "Solve for x."],
        formula: "3x+4=28",
        answer: 8,
        hint: ["Сначала убери +4 одним действием с обеими частями.", "Алдымен екі жақтан да 4-ті азайт.", "Undo the +4 on both sides first."],
        mistake: { answer: 24, note: ["24 — это значение 3x. Раздели обе части на 3, чтобы найти x.", "24 — 3x-тің мәні. x-ті табу үшін екі жақты 3-ке бөл.", "24 is the value of 3x. Divide both sides by 3 to get x."] },
        steps: [
          { text: ["Вычти 4. Теперь раздели обе части на 3.", "4-ті азайт. Екі жақты 3-ке бөл.", "Subtract 4, then divide both sides by 3."], formula: "3x=24\\quad\\Longrightarrow\\quad x=8" },
          { text: ["Проверь результат подстановкой.", "Нәтижені орнына қойып тексер.", "Check by substitution."], formula: "3\\cdot 8+4=28" },
        ],
      },
      {
        id: "study-sat-linear-group-v1",
        prompt: ["Найди x, если переменная есть в обеих частях.", "Айнымалы теңдеудің екі жағында да бар. x-ті тап.", "Find x in the equation with a variable on both sides."],
        formula: "4(x+1)-6=2x+6",
        answer: 4,
        hint: ["Умножь на 4 и x, и 1. Затем вычти 2x из обеих частей.", "x-ті де, 1-ді де 4-ке көбейт. Содан кейін екі жақтан 2x-ті азайт.", "Multiply both x and 1 by 4. Then subtract 2x from both sides."],
        steps: [
          { text: ["Раскрой скобки и собери числа слева. Четвёрка умножает оба слагаемых в скобках.", "Жақшаны ашып, сол жақтағы сандарды біріктір. Төртті жақшадағы екі мүшеге де көбейт.", "Expand and combine the constants on the left. The 4 multiplies both terms inside the parentheses."], formula: "4x+4-6=2x+6\\quad\\Longrightarrow\\quad 4x-2=2x+6" },
          { text: ["Отними 2x от обеих частей, затем прибавь 2. Поделив на 2, получишь x. При подстановке 4 обе стороны равны 14.", "Екі жақтан 2x-ті азайт, содан кейін 2 қос. 2-ге бөліп, x-ті тап. 4-ті қойғанда екі жағы да 14-ке тең.", "Subtract 2x from both sides, add 2 to both sides, then divide by 2. Substituting 4 makes both sides equal to 14."], formula: "2x=8\\quad\\Longrightarrow\\quad x=4" },
        ],
      },
      {
        id: "study-sat-linear-context-v1",
        prompt: ["Музей берёт $6 за каждый билет и $4 за всё бронирование. Всего заплатили $34. Сколько купили билетов?", "Мұражайдың әр билеті $6. Бүкіл бронь үшін қосымша ақы $4. Барлығы $34 төленді. Неше билет сатып алынды?", "A museum charges $6 per ticket plus a single $4 booking fee. The total is $34. How many tickets were bought?"],
        answer: 5,
        hint: ["Напиши уравнение для x билетов. Плата $4 прибавляется один раз.", "x билет үшін теңдеу жаз. $4 ақы бір рет қосылады.", "Write an equation for x tickets. Add the $4 fee just once."],
        steps: [
          { text: ["Цена x билетов равна 6x. После добавления сбора получается 34.", "x билеттің бағасы 6x. Оған бір реттік ақыны қосқанда 34 шығады.", "The tickets cost 6x. Adding the one-time fee gives 34."], formula: "6x+4=34" },
          { text: ["Вычти сбор из общей суммы и раздели остаток на цену билета.", "Жалпы сомадан бронь ақысын азайт та, қалғанын бір билет бағасына бөл.", "Subtract the fee from the total and divide by the ticket price."], formula: "x=(34-4)/6=5" },
        ],
      },
    ],
    check: [
      {
        id: "study-sat-linear-both-v1",
        prompt: ["Найди x, если переменная стоит с обеих сторон.", "Айнымалы екі жақта да бар. x-ті тап.", "What value of x satisfies the equation?"],
        formula: "5(x-2)+3=2x+8",
        answer: 5,
        steps: [
          { text: ["Умножь на 5 каждое слагаемое в скобках. Слева получится 5x − 7.", "Жақшадағы әр мүшені 5-ке көбейт. Сол жақта 5x − 7 шығады.", "Multiply both terms in parentheses by 5. The left side becomes 5x − 7."], formula: "5x-7=2x+8" },
          { text: ["Вычти 2x из обеих частей, прибавь 7 и раздели на 3.", "Екі жақтан 2x-ті азайт, 7 қос және 3-ке бөл.", "Subtract 2x from both sides, add 7, and divide by 3."], formula: "3x=15\\quad\\Longrightarrow\\quad x=5" },
        ],
      },
      {
        id: "study-sat-linear-negative-v1",
        prompt: ["Найди x.", "x-ті тап.", "What is the value of x?"],
        formula: "7-2(x+1)=3x-10",
        answer: 3,
        steps: [
          { text: ["Перед скобками −2. Он умножается и на x, и на 1. Собери числа слева.", "Жақшаның алдында −2 тұр. Оны x-ке де, 1-ге де көбейт. Сол жақтағы сандарды біріктір.", "Distribute −2 to both x and 1, then combine the constants on the left."], formula: "5-2x=3x-10" },
          { text: ["Прибавь 2x и 10 к обеим частям, затем раздели на 5.", "Екі жаққа 2x пен 10-ды қос, содан кейін 5-ке бөл.", "Add 2x and 10 to both sides, then divide by 5."], formula: "15=5x\\quad\\Longrightarrow\\quad x=3" },
        ],
      },
    ],
  },
  "unt-profile": {
    id: "quadratic-equations",
    track: "unt-profile",
    title: ["Квадратные уравнения и теорема Виета", "Квадрат теңдеулер және Виет теоремасы", "Quadratic equations and Vieta’s formulas"],
    goal: ["Находить корни по отдельности и вычислять их сумму по коэффициентам.","Түбірлерді жеке табу және коэффициенттер арқылы қосындысын есептеу.","Find individual roots and calculate their sum from the coefficients."],
    domain: "equations",
    minutes: 15,
    quickCheck: [
      { prompt: ["Найди меньший корень.", "Кіші түбірді тап.", "Find the smaller root."], formula: "x^2-8x+12=0", answer: 2 },
      { prompt: ["Найди произведение корней.", "Түбірлердің көбейтіндісін тап.", "Find the product of the roots."], formula: "3x^2-8x+4=0", answer: 4 / 3 },
    ],
    theory: [
      { text: ["Сначала добейся нуля справа. Тогда a — число перед x², b — перед x, а c — число без x. Знак входит в коэффициент. Посмотрим, откуда берётся минус перед 5x.","Алдымен оң жақта нөл қалдыр. Сонда a — x² алдындағы, b — x алдындағы сан, ал c — бос мүше. Таңбаны да ескер. 5x алдында минус қалай пайда болатынын көрейік.","First make the right side zero. Then a multiplies x², b multiplies x and c is the constant. Keep each sign. Let’s see why 5x gets a minus sign."], formula: "\\begin{gathered}ax^2+bx+c=0,\\\\[3pt]a\\ne0\\end{gathered}" },
      { text: ["На графике нули при 1 и 4. Их сумма 5, произведение 4. Теорема Виета даёт те же числа сразу из уравнения. Для суммы поменяй знак b и раздели на a. Для произведения раздели c на a. Если известна только сумма, по ней одной пару не определить.","Графиктің нөлдері 1 және 4. Қосындысы 5, көбейтіндісі 4. Виет теоремасы бойынша қосындыны табу үшін b таңбасын өзгертіп, a-ға бөл. Көбейтінді үшін c-ны a-ға бөл. Тек қосынды арқылы жұпты анықтау мүмкін емес.","The graph has zeros at 1 and 4. They add to 5 and multiply to 4. Vieta’s formulas give both results directly. Reverse the sign of b and divide by a for the sum. Divide c by a for the product. The sum alone cannot identify the pair."], formula: "\\begin{gathered}x_1+x_2=-\\frac ba,\\\\[3pt]x_1x_2=\\frac ca\\end{gathered}" },
      { text: ["Если нужен отдельный корень и множители трудно подобрать, вычисли D. При D > 0 знаки плюс и минус дают два корня. При D = 0 они совпадают. При D < 0 действительных корней нет.", "Бір түбір керек болып, көбейткіштерді табу қиын болса, D-ні есепте. D > 0 болса, плюс пен минус екі түбір береді. D = 0 болса, түбірлер бірдей. D < 0 болса, нақты түбір жоқ.", "If you need an individual root and cannot factor easily, compute D. When D > 0, the plus and minus signs give two roots. When D = 0, the two values coincide. When D < 0, there are no real roots."], formula: "\\begin{gathered}D=b^2-4ac,\\\\[3pt]x_{1,2}=\\frac{-b\\pm\\sqrt D}{2a}\\,(D\\ge 0)\\end{gathered}" },
    ],
    example: {
      prompt: ["Найди оба корня, затем проверь их сумму.", "Екі түбірді тап, содан кейін қосындысын тексер.", "Find both roots, then check their sum."],
      formula: "x^2-7x+12=0",
      steps: [
        { text: ["Ищем два числа с произведением 12 и суммой 7. Проверим пары по очереди. 1 и 12 дают 13, 2 и 6 дают 8, а 3 и 4 дают ровно 7. При раскрытии скобок −3x и −4x сложатся в −7x.","Көбейтіндісі 12, қосындысы 7 болатын жұпты іздейміз. 1 мен 12 қосындысы 13, 2 мен 6 қосындысы 8, ал 3 пен 4 қосындысы 7. Жақшаларды ашқанда −3x пен −4x қосылып, −7x шығады.","We need a product of 12 and a sum of 7. The pairs 1 and 12, 2 and 6, and 3 and 4 add to 13, 8, and 7 respectively. Expanding the factors combines −3x and −4x into −7x."], formula: "(x-3)(x-4)=0" },
        { text: ["Если x − 3 = 0, то x = 3 и первый множитель обнуляет всё произведение. Точно так же x = 4 обнуляет второй множитель. Это два разных способа получить ноль.","x − 3 = 0 болса, x = 3 және бірінші көбейткіш көбейтіндіні нөлге айналдырады. x = 4 болса, екінші көбейткіш нөл болады.","When x − 3 = 0, x = 3 and the first factor makes the whole product zero. Similarly x = 4 makes the second factor zero. Either is enough."], formula: "x\\in\\{3,4\\}" },
        { text: ["По Виету сумма должна быть −b/a. Получилось 7 и по формуле, и по найденным корням.", "Виет бойынша қосынды −b/a-ға тең. Формуладан да, түбірлерді қосқанда да 7 шығады.", "Vieta’s formula gives −b/a for the sum. Both the formula and the computed roots give 7."], formula: "3+4=7=-(-7)/1" },
      ],
    },
    practice: [
      {
        id: "study-unt-profile-smaller-v1",
        prompt: ["Найди меньший корень.", "Кіші түбірді тап.", "Find the smaller root."],
        formula: "x^2-6x+8=0",
        answer: 2,
        hint: ["Какие числа дают 6 в сумме и 8 при умножении?", "Қосындысы 6, көбейтіндісі 8 болатын сандар қандай?", "Which numbers add to 6 and multiply to 8?"],
        mistake: { answer: 4, note: ["4 — один из корней. Условие просит меньший из двух.", "4 — түбірлердің бірі. Есепте екі түбірдің кішісі сұралған.", "4 is a root. The question asks for the smaller of the two."] },
        steps: [
          { text: ["2 + 4 = 6, а 2 · 4 = 8. Разложи левую часть.", "2 + 4 = 6 және 2 · 4 = 8. Сол жақты көбейткіштерге жікте.", "2 + 4 = 6 and 2 × 4 = 8. Factor the left side."], formula: "(x-2)(x-4)=0" },
          { text: ["Из 2 и 4 выбери меньшее число.", "2 мен 4-тің кішісін таңда.", "Choose the smaller of 2 and 4."], formula: "x=2" },
        ],
      },
      {
        id: "study-unt-profile-negative-v1",
        prompt: ["Найди отрицательный корень.", "Теріс түбірді тап.", "Find the negative root."],
        formula: "x^2+3x-10=0",
        answer: -5,
        mistake: {answer: 2, note: ["2 действительно даёт ноль. Но просят отрицательный корень. Произведение равно −10. На какое число нужно умножить 2?", "2 шынында да түбір. Бірақ теріс түбірді табу керек. 2-ні қандай санға көбейтсең −10 шығады?", "2 is a root, but the question asks for the negative one. What number times 2 gives −10?"]},
        hint: ["Произведение корней отрицательно. Значит, числа разного знака, а их сумма равна −3.", "Түбірлердің көбейтіндісі теріс. Олардың таңбалары әртүрлі, қосындысы −3.", "The product is negative. The roots have opposite signs and their sum is −3."],
        steps: [
          { text: ["Числа −5 и 2 дают сумму −3 и произведение −10. Проверь разложение.", "−5 пен 2-нің қосындысы −3, көбейтіндісі −10. Жіктеуді тексер.", "−5 and 2 add to −3 and multiply to −10. Verify the factorization."], formula: "(x+5)(x-2)=0" },
          { text: ["Отрицательный корень получается из x + 5 = 0.", "Теріс түбір x + 5 = 0 теңдеуінен шығады.", "The negative root comes from x + 5 = 0."], formula: "x=-5" },
        ],
      },
      {
        id: "study-unt-profile-sum-v1",
        prompt: ["У уравнения два действительных корня. Найди их сумму.", "Теңдеудің екі нақты түбірі бар. Олардың қосындысын тап.", "The equation has two real roots. Find their sum."],
        formula: "2x^2-7x+3=0",
        answer: 7 / 2,
        hint: ["Коэффициент при x² равен 2. В формуле суммы нужно разделить −b на a.", "x²-тің коэффициенті 2. Түбірлердің қосындысы үшін −b-ны a-ға бөл.", "The coefficient of x² is 2. The sum is −b divided by a."],
        mistake: { answer: 7, note: ["Число 7 равно −b. Для суммы корней его нужно разделить ещё на 2.", "7 саны −b-ға тең. Қосындыны табу үшін оны 2-ге бөлу керек.", "7 is −b. Divide it by 2 to get the sum."] },
        steps: [
          { text: ["Выпиши коэффициент a = 2 и коэффициент b = −7 вместе со знаком.", "a = 2 және b = −7 коэффициенттерін таңбаларымен жаз.", "Identify a = 2 and b = −7, including the sign."], formula: "a=2,\\quad b=-7" },
          { text: ["Подставь в формулу суммы. Оба корня по отдельности считать не нужно.", "Қосынды формуласына қой. Әр түбірді бөлек есептеу қажет емес.", "Use the sum formula. There is no need to compute the roots individually."], formula: "x_1+x_2=-(-7)/2=7/2" },
          { text: ["Для проверки можно разложить левую часть. Получатся корни 1/2 и 3. Они дают ту же сумму.", "Тексеру үшін сол жақты жіктеуге болады. 1/2 және 3 түбірлері шығады. Олардың қосындысы да сондай.", "To check, factor the left side. The roots 1/2 and 3 give the same sum."], formula: "2x^2-7x+3=(2x-1)(x-3)" },
        ],
      },
    ],
    check: [
      {
        id: "study-unt-profile-rearrange-v1",
        prompt: ["У уравнения два действительных корня. Найди их сумму.", "Теңдеудің екі нақты түбірі бар. Олардың қосындысын тап.", "The equation has two real roots. Find their sum."],
        formula: "3x^2+6=11x",
        answer: 11 / 3,
        mistake: { answer: 11, note: ["Число 11 даёт только числитель −b. Перед x² стоит 3. На что нужно разделить 11 по формуле −b/a?", "11 — тек алым, яғни −b. x² алдындағы коэффициент 3. −b/a формуласында 11-ді неге бөлесің?", "11 is just the numerator, −b. The coefficient of x² is 3. What do you divide 11 by in −b/a?"] },
        steps: [
          { text: ["Вычти 11x из обеих частей. Теперь видно, что b = −11, а a = 3.", "Екі жақтан 11x-ті азайт. Енді b = −11, a = 3 екені көрінеді.", "Subtract 11x from both sides. The coefficients are now b = −11 and a = 3."], formula: "3x^2-11x+6=0" },
          { text: ["Применяй формулу суммы к коэффициентам нового уравнения.", "Жаңа түрдегі теңдеудің коэффициенттерін қосынды формуласына қой.", "Apply the sum formula to the rearranged equation."], formula: "x_1+x_2=-(-11)/3=11/3" },
        ],
      },
      {
        id: "study-unt-profile-fraction-v1",
        prompt: ["Найди больший корень.", "Үлкен түбірді тап.", "Find the larger root."],
        formula: "2x^2+7x=-3",
        answer: -1 / 2,
        mistake: {answer: -3, note: ["−3 подходит, но второй корень ближе к нулю. Среди отрицательных чисел он больше.", "−3 жарайды, бірақ екінші түбір нөлге жақынырақ, сондықтан үлкен.","−3 works, but the other negative root is closer to zero, so it is greater."]},
        steps: [
          { text: ["Прибавь 3 к обеим частям. Теперь a = 2, b = 7, c = 3.", "Екі жаққа 3 қос. Енді a = 2, b = 7, c = 3.", "Add 3 to both sides. Now a = 2, b = 7, c = 3."], formula: "2x^2+7x+3=0" },
          { text: ["Вычисли дискриминант. Из 25 извлекаем корень и получаем 5.", "Дискриминантты есепте. 25-тің квадрат түбірі 5.", "Compute the discriminant. The square root of 25 is 5."], formula: "D=49-4\\cdot2\\cdot3=25" },
          { text: ["Раздели каждую сумму на 4. Получатся −1/2 и −3. Ближе к нулю первое число, оно и больше.", "Әр алымды 4-ке бөл. −1/2 және −3 шығады. Біріншісі нөлге жақын, сондықтан үлкен.", "Divide each numerator by 4. Of the two negative roots, −1/2 is closer to zero and therefore greater."], formula: "(-7+5)/4=-1/2>-3" },
        ],
      },
    ],
  },
  "unt-literacy": {
    id: "percentages",
    track: "unt-literacy",
    title: ["Проценты и скидки", "Пайыздар және жеңілдіктер", "Percentages and discounts"],
    goal: ["Находи цену после изменения и восстанавливай исходную цену по новой.", "Өзгерістен кейінгі бағаны есепте және жаңа баға бойынша бастапқысын тап.", "Find a changed price and recover the original from the new price."],
    domain: "quantitative",
    minutes: 12,
    quickCheck: [
      { prompt: ["Товар стоил 8 000 ₸. Сколько тенге он стоит после скидки 25%?", "Тауар 8 000 ₸ тұрды. 25% жеңілдіктен кейін ол неше теңге тұрады?", "An item cost ₸8,000. What is its price in tenge after a 25% discount?"], answer: 6000 },
      { prompt: ["После повышения на 10% цена стала 11 000 ₸. Сколько тенге товар стоил раньше?", "10% көтерілгеннен кейін баға 11 000 ₸ болды. Тауар бұрын неше теңге тұрған?", "After a 10% increase the price is ₸11,000. What was the original price in tenge?"], answer: 10000 },
    ],
    theory: [
      { text: ["Начальная цена — 100%. При скидке 20% остаётся 80%, или 0,8 исходной цены. При росте на 20% получается 120%, или 1,2 исходной цены.", "Бастапқы баға — 100%. 20% жеңілдіктен кейін оның 80%-ы, яғни 0,8 бөлігі қалады. 20% өскенде 120%, яғни бастапқы бағаның 1,2 есесі шығады.", "The original price is 100%. A 20% discount leaves 80%, or 0.8 times the original. A 20% increase makes it 120%, or 1.2 times the original."] },
      { text: ["Чтобы получить новую цену, умножь исходную на нужную долю. Чтобы вернуться от новой цены к исходной, раздели на эту же долю. При последовательных изменениях умножай доли.", "Жаңа бағаны табу үшін бастапқы бағаны тиісті коэффициентке көбейт. Жаңа бағадан бастапқысына қайту үшін сол коэффициентке бөл. Бірнеше өзгеріс болса, коэффициенттерді көбейт.", "To get the new price, multiply by the factor. To go from the new price back to the original, divide by the same factor. For successive changes, multiply the factors."] },
    ],
    example: {
      prompt: ["После скидки 20% кроссовки стоят 9 600 ₸. Какова цена до скидки?", "20% жеңілдіктен кейін аяқкиім 9 600 ₸ тұрады. Жеңілдікке дейінгі баға қанша?", "After a 20% discount, shoes cost ₸9,600. What was the original price?"],
      steps: [
        { text: ["Обозначь исходную цену через x. После скидки покупатель платит 80% этой цены.", "Бастапқы бағаны x деп ал. Жеңілдіктен кейін сатып алушы оның 80%-ын төлейді.", "Let x be the original price. After the discount, the customer pays 80% of that price."], formula: "0.8x=9600" },
        { text: ["Раздели 9 600 на 0,8. Ты ищешь целое по известной части.", "9 600-ді 0,8-ге бөл. Белгілі бөлігі бойынша бүтінін тауып жатырсың.", "Divide 9,600 by 0.8. You are finding the whole from a known part."], formula: "x=9600/0.8=12000" },
        { text: ["Проверь в прямом направлении: 80% от 12 000 ₸ — 9 600 ₸.", "Кері тексер: 12 000 ₸-нің 80%-ы — 9 600 ₸.", "Check in the forward direction: 80% of ₸12,000 is ₸9,600."], formula: "12000\\cdot0.8=9600" },
      ],
    },
    practice: [
      {
        id: "study-unt-literacy-forward-v1",
        prompt: ["Куртка стоит 15 000 ₸. Сколько тенге она будет стоить после скидки 10%?", "Күрте 15 000 ₸ тұрады. 10% жеңілдіктен кейін бағасы неше теңге?", "A jacket costs ₸15,000. What is its price in tenge after a 10% discount?"],
        answer: 13500,
        hint: ["После скидки 10% покупатель платит 90% исходной цены.", "10% жеңілдіктен кейін сатып алушы бастапқы бағаның 90%-ын төлейді.", "A 10% discount means paying 90% of the original price."],
        mistake: { answer: 1500, note: ["1 500 ₸ — размер скидки. Вычти его из исходной цены.", "1 500 ₸ — жеңілдік сомасы. Оны бастапқы бағадан азайт.", "₸1,500 is the discount. Subtract it from the original price."] },
        steps: [
          { text: ["Скидка составляет десятую часть цены.", "Жеңілдік бағаның оннан біріне тең.", "The discount is one tenth of the price."], formula: "15000\\cdot0.1=1500" },
          { text: ["Вычти скидку из исходной цены.", "Жеңілдікті бастапқы бағадан азайт.", "Subtract the discount from the original price."], formula: "15000-1500=13500" },
        ],
      },
      {
        id: "study-unt-literacy-reverse-v1",
        prompt: ["После скидки 30% рюкзак стоит 9 100 ₸. Сколько тенге он стоил до скидки?", "30% жеңілдіктен кейін сөмке 9 100 ₸ тұрады. Жеңілдікке дейін неше теңге тұрған?", "A backpack costs ₸9,100 after a 30% discount. What was its original price in tenge?"],
        answer: 13000,
        mistake: { answer: 11830, note: ["9 100 ₸ — это 70% исходной цены. Если прибавить 30% к 9 100, получится процент от другой суммы. Какое число при умножении на 0,7 даёт 9 100?", "9 100 ₸ — бастапқы бағаның 70%-ы. Оған 30% қоссаң, пайыз басқа сомадан есептеледі. Қандай санды 0,7-ге көбейткенде 9 100 шығады?", "9,100 is 70% of the original price. Adding 30% uses a different base. What number times 0.7 gives 9,100?"] },
        hint: ["9 100 ₸ — это 70% исходной цены. Как найти целое по части?", "9 100 ₸ — бастапқы бағаның 70%-ы. Бөлігі бойынша бүтінді қалай табасың?", "₸9,100 is 70% of the original price. How do you get the whole from that part?"],
        steps: [
          { text: ["Из 100% вычти 30%. Новая цена равна 0,7 от исходной.", "100%-дан 30%-ды азайт. Жаңа баға бастапқы бағаның 0,7 бөлігі.", "Subtract 30% from 100%. The new price is 0.7 times the original."], formula: "0.7x=9100" },
          { text: ["Раздели обе части на 0,7.", "Екі жақты 0,7-ге бөл.", "Divide both sides by 0.7."], formula: "x=9100/0.7=13000" },
        ],
      },
      {
        id: "study-unt-literacy-series-v1",
        prompt: ["Товар стоил 20 000 ₸. Цену снизили на 20%, затем повысили на 10% от новой цены. Сколько тенге он стоит теперь?", "Тауар 20 000 ₸ тұрған. Бағасын 20% төмендетті, содан соң жаңа бағаны 10% көтерді. Қазір неше теңге тұрады?", "An item costs ₸20,000. Its price drops by 20%, then rises by 10% of the reduced price. What is its final price in tenge?"],
        answer: 17600,
        hint: ["Найди цену после первого изменения. Вторые 10% берутся уже от неё.", "Алғашқы өзгерістен кейінгі бағаны тап. Екінші 10% сол жаңарған бағадан есептеледі.", "Find the price after the first change. The 10% increase uses that new price."],
        mistake: { answer: 18000, note: ["20% и 10% относятся к разным ценам. После скидки прибавь 10% от 16 000 ₸.", "20% бен 10% әртүрлі бағадан алынады. Жеңілдіктен кейін 16 000 ₸-нің 10%-ын қос.", "The two percentages use different prices. After the discount, add 10% of ₸16,000."] },
        steps: [
          { text: ["После скидки остаётся 80% исходной цены.", "Жеңілдіктен кейін бастапқы бағаның 80%-ы қалады.", "The discount leaves 80% of the original price."], formula: "20000\\cdot0.8=16000" },
          { text: ["После повышения цена равна 110% от 16 000 ₸.", "Көтерілген баға 16 000 ₸-нің 110%-ына тең.", "The increased price is 110% of ₸16,000."], formula: "16000\\cdot1.1=17600" },
        ],
      },
    ],
    check: [
      {
        id: "study-unt-literacy-increase-v1",
        prompt: ["После повышения на 15% цена стала 17 250 ₸. Сколько тенге она составляла до повышения?", "15% көтерілгеннен кейін баға 17 250 ₸ болды. Көтерілгенге дейін неше теңге болған?", "After a 15% increase, a price is ₸17,250. What was the original price in tenge?"],
        answer: 15000,
        steps: [
          { text: ["Новая цена — 115% исходной.", "Жаңа баға — бастапқы бағаның 115%-ы.", "The new price is 115% of the original."], formula: "1.15x=17250" },
          { text: ["Чтобы восстановить исходную, раздели новую цену на 1,15.", "Бастапқы бағаны табу үшін жаңа бағаны 1,15-ке бөл.", "To recover the original price, divide the new price by 1.15."], formula: "x=17250/1.15=15000" },
        ],
      },
      {
        id: "study-unt-literacy-same-rate-v1",
        prompt: ["Цена 24 000 ₸ выросла на 25%, а затем уменьшилась на 25% от повышенной цены. Сколько тенге товар стоит теперь?", "24 000 ₸ баға 25% көтерілді, кейін көтерілген бағадан 25% төмендеді. Тауар қазір неше теңге тұрады?", "A ₸24,000 price rises by 25%, then drops by 25% of the higher price. What is the final price in tenge?"],
        answer: 22500,
        mistake: { answer: 24000, note: ["Проценты одинаковые, но суммы разные. Прибавили четверть от 24 000 ₸. Теперь нужно вычесть четверть уже от 30 000 ₸. Какая четверть больше?", "Алдымен 24 000 ₸ сомасының төрттен бірін қостық. Енді 30 000 ₸ сомасының төрттен бірін азайтамыз. Қайсысы көбірек?", "The rates match, but the prices differ. You added a quarter of ₸24,000. Now subtract a quarter of ₸30,000. Which quarter is larger?"] },
        steps: [
          { text: ["Сначала умножь на 1,25. Повышенная цена — 30 000 ₸.", "Алдымен 1,25-ке көбейт. Көтерілген баға — 30 000 ₸.", "First multiply by 1.25. The higher price is ₸30,000."], formula: "24000\\cdot1.25=30000" },
          { text: ["После скидки остаётся 75% от 30 000 ₸. Одинаковые проценты относятся к разным суммам.", "Жеңілдіктен кейін 30 000 ₸-нің 75%-ы қалады. Пайыздар бірдей, бірақ есептелетін сомалар әртүрлі.", "After the discount, 75% of ₸30,000 remains. Equal percentages are applied to different amounts."], formula: "30000\\cdot0.75=22500" },
        ],
      },
    ],
  },
};

export const examTopics: Record<TrackId, readonly [ExamTopic, ...ExamTopic[]]> = {
  "sat-math": [starterTopics["sat-math"], followupTopics["sat-math"], thirdTopics["sat-math"], ...chapterTopics["sat-math"]],
  "unt-profile": [starterTopics["unt-profile"], followupTopics["unt-profile"], thirdTopics["unt-profile"], ...chapterTopics["unt-profile"]],
  "unt-literacy": [starterTopics["unt-literacy"], followupTopics["unt-literacy"], thirdTopics["unt-literacy"], ...chapterTopics["unt-literacy"]],
};

const allTopics = Object.values(examTopics).flat();
export const examLessonQuestions = allTopics.flatMap(topic => [...topic.practice, ...topic.check]);

export function findExamTopic(id: string) {
  return allTopics.find(topic => topic.id === id);
}

export function topicForActivity(id: string) {
  return findExamTopic(id) ?? allTopics.find(topic => topic.track === id);
}

export function examTopicHref(topic: ExamTopic) {
  const base = "/preparation/" + topic.track + "/study";
  return examTopics[topic.track][0].id === topic.id ? base : base + "/" + topic.id;
}

export function examLessonPositionId(topic: ExamTopic) {
  return "exam:" + topic.id;
}
