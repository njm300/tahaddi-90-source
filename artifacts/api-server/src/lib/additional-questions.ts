export interface AdditionalQuestion {
  category: "quantitative" | "verbal";
  subcategory: string;
  difficulty: "easy" | "medium" | "hard";
  prompt: string;
  options: [string, string, string, string];
  correctOptionIndex: number;
  explanation: string;
  timeLimitSeconds: number;
}

// مجموعة تدريبية إضافية أصلية، وليست أسئلة رسمية من اختبار سابق.
export const ADDITIONAL_QUESTIONS: AdditionalQuestion[] = [
  // القسم الكمي — سهل
  {
    category: "quantitative", subcategory: "النسب المئوية", difficulty: "easy",
    prompt: "ما قيمة 25% من 240؟",
    options: ["40", "50", "60", "80"], correctOptionIndex: 2,
    explanation: "25% تساوي الربع، وربع 240 هو 240 ÷ 4 = 60.", timeLimitSeconds: 30,
  },
  {
    category: "quantitative", subcategory: "العمليات الحسابية", difficulty: "easy",
    prompt: "ما ناتج 36 ÷ 4 + 5 × 2؟",
    options: ["14", "19", "23", "28"], correctOptionIndex: 1,
    explanation: "نبدأ بالضرب والقسمة: 36 ÷ 4 = 9، و5 × 2 = 10، ثم نجمع 9 + 10 = 19.", timeLimitSeconds: 35,
  },
  {
    category: "quantitative", subcategory: "الهندسة", difficulty: "easy",
    prompt: "مثلث أطوال أضلاعه 5 سم و7 سم و8 سم. ما محيطه؟",
    options: ["18 سم", "20 سم", "21 سم", "24 سم"], correctOptionIndex: 1,
    explanation: "محيط المثلث يساوي مجموع أطوال أضلاعه: 5 + 7 + 8 = 20 سم.", timeLimitSeconds: 30,
  },
  {
    category: "quantitative", subcategory: "المتوسط الحسابي", difficulty: "easy",
    prompt: "ما المتوسط الحسابي للأعداد 6 و10 و14؟",
    options: ["8", "9", "10", "12"], correctOptionIndex: 2,
    explanation: "مجموع الأعداد 6 + 10 + 14 = 30، نقسمه على عددها وهو 3، فيكون المتوسط 10.", timeLimitSeconds: 35,
  },
  {
    category: "quantitative", subcategory: "النسبة والتناسب", difficulty: "easy",
    prompt: "إذا كان ثمن 3 دفاتر 18 ريالاً، فكم ثمن 5 دفاتر بالسعر نفسه؟",
    options: ["24 ريالاً", "27 ريالاً", "30 ريالاً", "36 ريالاً"], correctOptionIndex: 2,
    explanation: "ثمن الدفتر الواحد = 18 ÷ 3 = 6 ريالات. ثمن 5 دفاتر = 5 × 6 = 30 ريالاً.", timeLimitSeconds: 35,
  },
  {
    category: "quantitative", subcategory: "السرعة والمسافة", difficulty: "easy",
    prompt: "قطعت حافلة 180 كم في 3 ساعات بسرعة ثابتة. ما سرعتها؟",
    options: ["50 كم/ساعة", "55 كم/ساعة", "60 كم/ساعة", "65 كم/ساعة"], correctOptionIndex: 2,
    explanation: "السرعة = المسافة ÷ الزمن = 180 ÷ 3 = 60 كم/ساعة.", timeLimitSeconds: 30,
  },
  {
    category: "quantitative", subcategory: "الأسس", difficulty: "easy",
    prompt: "ما قيمة 3² + 4²؟",
    options: ["14", "25", "36", "49"], correctOptionIndex: 1,
    explanation: "3² = 9 و4² = 16، إذن المجموع 9 + 16 = 25.", timeLimitSeconds: 30,
  },
  {
    category: "quantitative", subcategory: "الزمن", difficulty: "easy",
    prompt: "بدأت حصة الساعة 8:20 واستمرت 75 دقيقة. متى انتهت؟",
    options: ["9:25", "9:30", "9:35", "9:45"], correctOptionIndex: 2,
    explanation: "نضيف 60 دقيقة إلى 8:20 فتصبح 9:20، ثم نضيف 15 دقيقة، فتنتهي الحصة 9:35.", timeLimitSeconds: 35,
  },
  // القسم الكمي — متوسط
  {
    category: "quantitative", subcategory: "النسب المئوية", difficulty: "medium",
    prompt: "سلعة سعرها 250 ريالاً، خُفّض سعرها 20% ثم أضيفت ضريبة 10% على السعر المخفض. ما السعر النهائي؟",
    options: ["200 ريال", "210 ريالات", "220 ريالاً", "225 ريالاً"], correctOptionIndex: 2,
    explanation: "بعد الخصم: 250 × 0.8 = 200 ريال. الضريبة 10% من 200 تساوي 20 ريالاً، فيكون السعر النهائي 220 ريالاً.", timeLimitSeconds: 55,
  },
  {
    category: "quantitative", subcategory: "العمل والزمن", difficulty: "medium",
    prompt: "ينجز عامل ربع مهمة في ساعتين. إذا حافظ على المعدل نفسه، فكم ساعة يحتاج لإنجاز المهمة كاملة؟",
    options: ["6 ساعات", "8 ساعات", "10 ساعات", "12 ساعة"], correctOptionIndex: 1,
    explanation: "إذا كان إنجاز ربع المهمة يستغرق ساعتين، فالمهمة كاملة تحتاج أربعة أضعاف ذلك: 2 × 4 = 8 ساعات.", timeLimitSeconds: 45,
  },
  {
    category: "quantitative", subcategory: "الأعمار", difficulty: "medium",
    prompt: "عمر سارة الآن 14 سنة، وعمر أختها 8 سنوات. بعد كم سنة يصبح مجموع عمريهما 34 سنة؟",
    options: ["4 سنوات", "5 سنوات", "6 سنوات", "7 سنوات"], correctOptionIndex: 2,
    explanation: "مجموع عمريهما الآن 14 + 8 = 22. بعد س سنوات يصبح المجموع 22 + 2س = 34، ومنه س = 6.", timeLimitSeconds: 45,
  },
  {
    category: "quantitative", subcategory: "الاحتمالات", difficulty: "medium",
    prompt: "كيس فيه 3 كرات حمراء وكرَتان زرقاوان. ما احتمال سحب كرة حمراء؟",
    options: ["1/5", "2/5", "3/5", "3/2"], correctOptionIndex: 2,
    explanation: "عدد الكرات الكلي 5، والحمراء 3؛ إذن احتمال الحمراء = 3 من 5، أي 3/5.", timeLimitSeconds: 40,
  },
  {
    category: "quantitative", subcategory: "المتتابعات", difficulty: "medium",
    prompt: "ما الحد التالي في المتتابعة: 2، 6، 18، 54، ...؟",
    options: ["108", "144", "162", "216"], correctOptionIndex: 2,
    explanation: "كل حد يساوي الحد السابق مضروباً في 3؛ إذن الحد التالي = 54 × 3 = 162.", timeLimitSeconds: 35,
  },
  {
    category: "quantitative", subcategory: "الهندسة", difficulty: "medium",
    prompt: "ما مساحة دائرة نصف قطرها 5 سم؟ (استخدم ط = 3.14)",
    options: ["31.4 سم²", "50 سم²", "78.5 سم²", "157 سم²"], correctOptionIndex: 2,
    explanation: "مساحة الدائرة = ط × نق² = 3.14 × 5² = 3.14 × 25 = 78.5 سم².", timeLimitSeconds: 45,
  },
  {
    category: "quantitative", subcategory: "السرعة والمسافة", difficulty: "medium",
    prompt: "انطلقت سيارة الساعة 10:00 صباحاً بسرعة 80 كم/ساعة. كم تقطع حتى الساعة 12:30؟",
    options: ["160 كم", "180 كم", "200 كم", "240 كم"], correctOptionIndex: 2,
    explanation: "الزمن = ساعتان ونصف. المسافة = السرعة × الزمن = 80 × 2.5 = 200 كم.", timeLimitSeconds: 45,
  },
  {
    category: "quantitative", subcategory: "الكسور", difficulty: "medium",
    prompt: "ما ناتج 3/4 − 1/3؟",
    options: ["2/7", "5/12", "1/2", "7/12"], correctOptionIndex: 1,
    explanation: "المقام المشترك الأصغر هو 12: 3/4 = 9/12 و1/3 = 4/12. الفرق = 9 − 4 = 5/12.", timeLimitSeconds: 45,
  },
  // القسم الكمي — صعب
  {
    category: "quantitative", subcategory: "الجبر", difficulty: "hard",
    prompt: "إذا كان 2س − 3 = 11، فما قيمة س²؟",
    options: ["36", "42", "49", "64"], correctOptionIndex: 2,
    explanation: "نضيف 3 للطرفين فنحصل على 2س = 14، ثم س = 7. إذن س² = 49.", timeLimitSeconds: 45,
  },
  {
    category: "quantitative", subcategory: "النسب المئوية", difficulty: "hard",
    prompt: "ارتفع عدد الطلاب من 400 إلى 460. ما نسبة الزيادة؟",
    options: ["12%", "15%", "16%", "20%"], correctOptionIndex: 1,
    explanation: "مقدار الزيادة = 460 − 400 = 60. نسبة الزيادة = 60 ÷ 400 × 100 = 15%.", timeLimitSeconds: 50,
  },
  {
    category: "quantitative", subcategory: "الهندسة", difficulty: "hard",
    prompt: "مستطيل محيطه 50 سم، وطوله يزيد على عرضه بـ5 سم. ما مساحته؟",
    options: ["100 سم²", "125 سم²", "150 سم²", "175 سم²"], correctOptionIndex: 2,
    explanation: "نصف المحيط = الطول + العرض = 25. إذا كان العرض ع، فالطول ع + 5، لذا 2ع + 5 = 25 ومنها ع = 10 والطول 15. المساحة = 150 سم².", timeLimitSeconds: 60,
  },
  {
    category: "quantitative", subcategory: "الاحتمالات", difficulty: "hard",
    prompt: "عند رمي حجر نرد مرة واحدة، ما احتمال ظهور عدد أولي؟",
    options: ["1/3", "1/2", "2/3", "5/6"], correctOptionIndex: 1,
    explanation: "الأعداد الأولية على حجر النرد هي 2 و3 و5، أي 3 نتائج من أصل 6. الاحتمال = 3/6 = 1/2.", timeLimitSeconds: 45,
  },
  {
    category: "quantitative", subcategory: "المتوسط الحسابي", difficulty: "hard",
    prompt: "متوسط 5 أعداد يساوي 18. إذا أضفنا إليها العدد 30، فما متوسط الأعداد الستة؟",
    options: ["19", "20", "21", "22"], correctOptionIndex: 1,
    explanation: "مجموع الأعداد الخمسة = 5 × 18 = 90. بعد إضافة 30 يصبح المجموع 120، والمتوسط الجديد = 120 ÷ 6 = 20.", timeLimitSeconds: 50,
  },
  {
    category: "quantitative", subcategory: "الأعداد الصحيحة", difficulty: "hard",
    prompt: "ما أصغر عدد صحيح موجب يقبل القسمة على 6 و8 معاً؟",
    options: ["12", "18", "24", "48"], correctOptionIndex: 2,
    explanation: "نبحث عن المضاعف المشترك الأصغر للعددين 6 و8. مضاعفاتهما المشتركة تبدأ بـ24، فهو أصغر عدد يقبل القسمة عليهما.", timeLimitSeconds: 45,
  },
  {
    category: "quantitative", subcategory: "العمل والزمن", difficulty: "hard",
    prompt: "يملأ أنبوب خزاناً في 4 ساعات، ويفرغه أنبوب آخر في 12 ساعة. إذا عملا معاً والخزان فارغ، فكم ساعة يحتاج ليمتلئ؟",
    options: ["5 ساعات", "6 ساعات", "8 ساعات", "10 ساعات"], correctOptionIndex: 1,
    explanation: "معدل الملء الصافي في الساعة = 1/4 − 1/12 = 3/12 − 1/12 = 2/12 = 1/6 من الخزان؛ لذا يحتاج 6 ساعات.", timeLimitSeconds: 60,
  },
  {
    category: "quantitative", subcategory: "المتطابقات الجبرية", difficulty: "hard",
    prompt: "إذا كان أ + ب = 12 وأ − ب = 4، فما قيمة أ × ب؟",
    options: ["24", "28", "32", "36"], correctOptionIndex: 2,
    explanation: "بجمع المعادلتين نحصل على 2أ = 16، ومنه أ = 8. بالتعويض: ب = 4. إذن أ × ب = 8 × 4 = 32.", timeLimitSeconds: 50,
  },
  // القسم اللفظي — سهل
  {
    category: "verbal", subcategory: "التناظر اللفظي", difficulty: "easy",
    prompt: "قلم : كتابة — اختر العلاقة المماثلة:",
    options: ["مفتاح : فتح", "باب : منزل", "كتاب : مكتبة", "بحر : ماء"], correctOptionIndex: 0,
    explanation: "العلاقة أداة واستخدامها؛ القلم يُستخدم للكتابة، والمفتاح يُستخدم للفتح.", timeLimitSeconds: 35,
  },
  {
    category: "verbal", subcategory: "المفردة الشاذة", difficulty: "easy",
    prompt: "اختر المفردة الشاذة:",
    options: ["تفاح", "موز", "جزر", "برتقال"], correctOptionIndex: 2,
    explanation: "التفاح والموز والبرتقال فواكه، أما الجزر فهو من الخضروات.", timeLimitSeconds: 30,
  },
  {
    category: "verbal", subcategory: "إكمال الجمل", difficulty: "easy",
    prompt: "من جدّ في طلب العلم نال .........، ومن صبر على مشقته حقق ......... .",
    options: ["الجهل - التردد", "المعرفة - النجاح", "الراحة - الكسل", "النسيان - التعب"], correctOptionIndex: 1,
    explanation: "الاجتهاد في طلب العلم يؤدي إلى المعرفة، والصبر على المشقة يساعد على تحقيق النجاح.", timeLimitSeconds: 40,
  },
  {
    category: "verbal", subcategory: "التناظر اللفظي", difficulty: "easy",
    prompt: "شتاء : برد — اختر العلاقة المماثلة:",
    options: ["صيف : حر", "ربيع : مطر", "ليل : قمر", "نهار : غروب"], correctOptionIndex: 0,
    explanation: "العلاقة فصل وما يغلب عليه من طقس: الشتاء يرتبط بالبرد، والصيف يرتبط بالحر.", timeLimitSeconds: 35,
  },
  {
    category: "verbal", subcategory: "المفردة الشاذة", difficulty: "easy",
    prompt: "أي الكلمات التالية لا تنتمي إلى مجموعة وسائل النقل؟",
    options: ["قطار", "طائرة", "سفينة", "مكتبة"], correctOptionIndex: 3,
    explanation: "القطار والطائرة والسفينة وسائل نقل، أما المكتبة فهي مكان لحفظ الكتب وقراءتها.", timeLimitSeconds: 30,
  },
  {
    category: "verbal", subcategory: "إكمال الجمل", difficulty: "easy",
    prompt: "تزداد الثقة بين الناس عندما يسود بينهم ......... والوفاء بالعهود.",
    options: ["الصدق", "التسرع", "الجدال", "الإهمال"], correctOptionIndex: 0,
    explanation: "الصدق والوفاء بالعهود صفتان تعززان الثقة بين الناس.", timeLimitSeconds: 35,
  },
  {
    category: "verbal", subcategory: "المعاني", difficulty: "easy",
    prompt: "ما أقرب معنى لكلمة «متأنٍ»؟",
    options: ["متسرع", "متمهل", "غاضب", "متحير"], correctOptionIndex: 1,
    explanation: "متأنٍ تعني متمهلاً ومتروياً في تصرفه، وضدها المتسرع.", timeLimitSeconds: 30,
  },
  {
    category: "verbal", subcategory: "التناظر اللفظي", difficulty: "easy",
    prompt: "عين : إبصار — اختر العلاقة المماثلة:",
    options: ["أذن : سمع", "يد : مشي", "قدم : لمس", "أنف : كلام"], correctOptionIndex: 0,
    explanation: "العلاقة عضو وحاسة يؤديها: العين للإبصار، والأذن للسمع.", timeLimitSeconds: 35,
  },
  // القسم اللفظي — متوسط
  {
    category: "verbal", subcategory: "الخطأ السياقي", difficulty: "medium",
    prompt: "حدد الكلمة غير المناسبة في الجملة: «يحرص الباحث على توثيق مصادره بدقة، لأن الأمانة العلمية تزيد من ضعف بحثه.»",
    options: ["الباحث", "توثيق", "الأمانة", "ضعف"], correctOptionIndex: 3,
    explanation: "الأمانة العلمية تزيد من قوة البحث لا ضعفه؛ لذا الكلمة غير المناسبة هي «ضعف»، والصواب «قوة».", timeLimitSeconds: 45,
  },
  {
    category: "verbal", subcategory: "التناظر اللفظي", difficulty: "medium",
    prompt: "مطر : نبات — اختر العلاقة المماثلة:",
    options: ["غذاء : نمو", "كتاب : مؤلف", "قلم : ورق", "سحاب : سماء"], correctOptionIndex: 0,
    explanation: "العلاقة سبب ونتيجة: المطر يساعد على نمو النبات، والغذاء يساعد على النمو.", timeLimitSeconds: 40,
  },
  {
    category: "verbal", subcategory: "إكمال الجمل", difficulty: "medium",
    prompt: "لا يكفي أن يضع الإنسان أهدافاً واضحة، بل ينبغي أن يتبعها بخطوات ......... نحو تحقيقها.",
    options: ["عملية", "متناقضة", "عشوائية", "مؤجلة"], correctOptionIndex: 0,
    explanation: "السياق يوضح أن الأهداف تحتاج إلى خطوات عملية قابلة للتنفيذ حتى تتحقق.", timeLimitSeconds: 40,
  },
  {
    category: "verbal", subcategory: "المفردة الشاذة", difficulty: "medium",
    prompt: "اختر المفردة الشاذة من حيث نوع الكلمة:",
    options: ["اجتهد", "تأمل", "استفاد", "مجتهد"], correctOptionIndex: 3,
    explanation: "اجتهد وتأمل واستفاد أفعال ماضية، أما «مجتهد» فهي اسم فاعل.", timeLimitSeconds: 40,
  },
  {
    category: "verbal", subcategory: "استيعاب المقروء", difficulty: "medium",
    prompt: "«تساعد الأشجار في المدن على تلطيف الجو، كما توفر الظل وتحد من الغبار. لذلك تهتم البلديات بزيادة المساحات الخضراء.» ما الفكرة الرئيسة؟",
    options: ["صعوبة زراعة الأشجار", "فوائد الأشجار في المدن", "أسباب زيادة الغبار", "تاريخ إنشاء البلديات"], correctOptionIndex: 1,
    explanation: "النص يعدد فوائد الأشجار في المدن، وهي تلطيف الجو وتوفير الظل والحد من الغبار.", timeLimitSeconds: 50,
  },
  {
    category: "verbal", subcategory: "التناظر اللفظي", difficulty: "medium",
    prompt: "مؤلف : رواية — اختر العلاقة المماثلة:",
    options: ["رسام : لوحة", "قارئ : كتاب", "طبيب : دواء", "مزارع : سوق"], correctOptionIndex: 0,
    explanation: "العلاقة صانع وما يصنعه: المؤلف يكتب الرواية، والرسام يرسم اللوحة.", timeLimitSeconds: 40,
  },
  {
    category: "verbal", subcategory: "المعاني", difficulty: "medium",
    prompt: "ما أقرب معنى لكلمة «يستقصي» في عبارة: «يستقصي الباحث الحقائق قبل إصدار الحكم»؟",
    options: ["يتجاهل", "يتتبع ويبحث", "يختصر", "يعارض"], correctOptionIndex: 1,
    explanation: "يستقصي تعني يتتبع الأمر ويبحث في تفاصيله للوصول إلى الحقائق.", timeLimitSeconds: 45,
  },
  {
    category: "verbal", subcategory: "الخطأ السياقي", difficulty: "medium",
    prompt: "حدد الكلمة غير المناسبة: «يستمع المتحدث الجيد إلى آراء الآخرين باهتمام، ويقاطعهم باستمرار ليظهر احترامه لهم.»",
    options: ["الجيد", "باهتمام", "يقاطعهم", "احترامه"], correctOptionIndex: 2,
    explanation: "مقاطعة الآخرين لا تظهر الاحترام؛ الأنسب «يناقشهم» أو «ينتظر دورهم»، لذا كلمة «يقاطعهم» هي غير المناسبة.", timeLimitSeconds: 45,
  },
  // القسم اللفظي — صعب
  {
    category: "verbal", subcategory: "التناظر اللفظي", difficulty: "hard",
    prompt: "غموض : إيضاح — اختر العلاقة المماثلة:",
    options: ["مرض : علاج", "ليل : مساء", "قوة : شدة", "بحر : ساحل"], correctOptionIndex: 0,
    explanation: "العلاقة مشكلة وما يزيلها: الإيضاح يزيل الغموض، والعلاج يزيل المرض.", timeLimitSeconds: 45,
  },
  {
    category: "verbal", subcategory: "الخطأ السياقي", difficulty: "hard",
    prompt: "حدد الكلمة الخاطئة سياقياً: «تتطلب دراسة الظواهر العلمية دقة في الملاحظة، واستنتاجاً متسرعاً قبل فحص الأدلة.»",
    options: ["الظواهر", "دقة", "متسرعاً", "الأدلة"], correctOptionIndex: 2,
    explanation: "الاستنتاج العلمي السليم يأتي بعد فحص الأدلة والتأني، لا بالتسرع؛ لذا الكلمة الخاطئة هي «متسرعاً».", timeLimitSeconds: 50,
  },
  {
    category: "verbal", subcategory: "إكمال الجمل", difficulty: "hard",
    prompt: "كلما ازداد الإنسان ......... بمحدودية معرفته، أصبح أكثر استعداداً لتقبل ......... الجديدة.",
    options: ["وعياً - الأفكار", "غروراً - الأخطاء", "جهلاً - الشائعات", "تردداً - العقبات"], correctOptionIndex: 0,
    explanation: "الوعي بحدود المعرفة يدفع الإنسان إلى الانفتاح وتقبل الأفكار الجديدة، وهذا هو الترابط المنطقي للجملة.", timeLimitSeconds: 45,
  },
  {
    category: "verbal", subcategory: "استيعاب المقروء", difficulty: "hard",
    prompt: "«لا تعني وفرة المعلومات بالضرورة جودة القرار؛ إذ يحتاج متخذ القرار إلى التحقق من مصادرها، ومقارنة البدائل، وفهم النتائج المتوقعة.» ما الشرط الذي يركز عليه النص قبل اتخاذ القرار؟",
    options: ["اختيار أسرع البدائل", "الاعتماد على مصدر واحد", "التحقق والمقارنة وفهم النتائج", "جمع أكبر عدد ممكن من المعلومات فقط"], correctOptionIndex: 2,
    explanation: "يشير النص إلى ثلاثة أمور: التحقق من المصادر، ومقارنة البدائل، وفهم النتائج المتوقعة.", timeLimitSeconds: 55,
  },
  {
    category: "verbal", subcategory: "التناظر اللفظي", difficulty: "hard",
    prompt: "بذرة : إنبات — اختر العلاقة الأقرب:",
    options: ["فكرة : ابتكار", "كتاب : ورق", "مفتاح : قفل", "ماء : نهر"], correctOptionIndex: 0,
    explanation: "العلاقة بداية تؤدي إلى نمو أو نتيجة: البذرة تنبت، والفكرة قد تقود إلى ابتكار.", timeLimitSeconds: 45,
  },
  {
    category: "verbal", subcategory: "المفردة الشاذة", difficulty: "hard",
    prompt: "اختر المفردة الشاذة من حيث الدلالة:",
    options: ["الإنصاف", "العدل", "القسط", "الجور"], correctOptionIndex: 3,
    explanation: "الإنصاف والعدل والقسط تدل على إعطاء الحقوق، أما الجور فيعني الظلم ومخالفة العدل.", timeLimitSeconds: 40,
  },
  {
    category: "verbal", subcategory: "الخطأ السياقي", difficulty: "hard",
    prompt: "حدد الكلمة غير المناسبة: «تتميز الحجة القوية بوضوح مقدماتها وترابطها، وباعتمادها على أدلة موثوقة لا صلة لها بالنتيجة.»",
    options: ["القوية", "ترابطها", "موثوقة", "لا صلة"], correctOptionIndex: 3,
    explanation: "الأدلة في الحجة القوية يجب أن تكون مرتبطة بالنتيجة وتدعمها؛ لذا «لا صلة» هي العبارة غير المناسبة.", timeLimitSeconds: 50,
  },
  {
    category: "verbal", subcategory: "استيعاب المقروء", difficulty: "hard",
    prompt: "«تسهم القراءة المتعمقة في بناء فهم مترابط، بينما يؤدي الاكتفاء بالعناوين إلى معرفة سطحية قد تخفي الفروق بين الآراء.» ما أثر الاكتفاء بالعناوين بحسب النص؟",
    options: ["زيادة القدرة على المقارنة", "تكوين معرفة سطحية", "فهم جميع التفاصيل", "إزالة الاختلاف بين الآراء"], correctOptionIndex: 1,
    explanation: "يذكر النص صراحة أن الاكتفاء بالعناوين يؤدي إلى معرفة سطحية قد تخفي الفروق بين الآراء.", timeLimitSeconds: 55,
  },
];
