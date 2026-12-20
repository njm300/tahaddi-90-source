import { and, eq, inArray } from "drizzle-orm";
import { db, playersTable, questionsTable } from "@workspace/db";
import { hashPassword } from "./auth";
import { logger } from "./logger";
import { ADDITIONAL_QUESTIONS } from "./additional-questions";
import { LEGACY_ENGLISH_QUESTIONS } from "./english-questions";
import { PDF_ENGLISH_QUESTIONS } from "./pdf-english-questions";
import { PDF_ENGLISH_VERBAL_QUESTIONS } from "./pdf-english-verbal-questions";
import { ACHIEVEMENT_QUESTIONS } from "./achievement-questions";
import { PDF_VERBAL_CRASH_COURSE_QUESTIONS } from "./pdf-verbal-crash-course-questions";

interface SeedQuestion {
  category: "quantitative" | "verbal" | "english" | "english_quantitative" | "english_verbal" | "achievement_physics" | "achievement_chemistry" | "achievement_biology";
  subcategory: string;
  difficulty: "easy" | "medium" | "hard";
  prompt: string;
  options: [string, string, string, string];
  correctOptionIndex: number;
  explanation: string;
  timeLimitSeconds: number;
}

const INITIAL_QUESTIONS: SeedQuestion[] = [
  // ===================== القسم الكمي - سهل =====================
  {
    category: "quantitative",
    subcategory: "الحساب والنسب",
    difficulty: "easy",
    prompt: "إذا كان سعر سلعة 200 ريال وحصلت على خصم بنسبة 15%، فما السعر الجديد للسلعة؟",
    options: ["165 ريالاً", "170 ريالاً", "175 ريالاً", "185 ريالاً"],
    correctOptionIndex: 1,
    explanation: "مقدار الخصم = 200 × (15 ÷ 100) = 30 ريالاً. إذن السعر الجديد = 200 - 30 = 170 ريالاً.",
    timeLimitSeconds: 45,
  },
  {
    category: "quantitative",
    subcategory: "الجبر",
    difficulty: "easy",
    prompt: "إذا كانت 3س + 7 = 28، فما قيمة 2س؟",
    options: ["7", "12", "14", "16"],
    correctOptionIndex: 2,
    explanation: "نطرح 7 من الطرفين: 3س = 21، ثم نقسم على 3 فتكون س = 7. إذن 2س = 2 × 7 = 14.",
    timeLimitSeconds: 40,
  },
  {
    category: "quantitative",
    subcategory: "الهندسة",
    difficulty: "easy",
    prompt: "مستطيل طوله 12 سم وعرضه 5 سم، ما محيطه؟",
    options: ["17 سم", "34 سم", "60 سم", "30 سم"],
    correctOptionIndex: 1,
    explanation: "محيط المستطيل = 2 × (الطول + العرض) = 2 × (12 + 5) = 2 × 17 = 34 سم.",
    timeLimitSeconds: 35,
  },
  {
    category: "quantitative",
    subcategory: "الإحصاء والمتوسط",
    difficulty: "easy",
    prompt: "ما المتوسط الحسابي للأعداد: 12، 18، 24، 30؟",
    options: ["20", "21", "22", "24"],
    correctOptionIndex: 1,
    explanation: "مجموع الأعداد = 12 + 18 + 24 + 30 = 84. نقسم المجموع على عددها (4): 84 ÷ 4 = 21.",
    timeLimitSeconds: 40,
  },
  {
    category: "quantitative",
    subcategory: "المتتابعات",
    difficulty: "easy",
    prompt: "ما العدد التالي في المتتابعة: 3، 7، 11، 15، ...؟",
    options: ["17", "18", "19", "21"],
    correctOptionIndex: 2,
    explanation: "هذه متتابعة حسابية يزداد كل حد فيها بمقدار 4 عن الحد السابق. إذن الحد التالي = 15 + 4 = 19.",
    timeLimitSeconds: 35,
  },
  {
    category: "quantitative",
    subcategory: "الحساب والنسب",
    difficulty: "easy",
    prompt: "يقرأ طالب 25 صفحة في الساعة الواحدة. كم صفحة يقرأ في 4 ساعات ونصف؟",
    options: ["100 صفحة", "110 صفحات", "112.5 صفحة", "115 صفحة"],
    correctOptionIndex: 2,
    explanation: "عدد الصفحات = 25 × 4.5 = (25 × 4) + (25 × 0.5) = 100 + 12.5 = 112.5 صفحة.",
    timeLimitSeconds: 45,
  },

  // ===================== القسم الكمي - متوسط =====================
  {
    category: "quantitative",
    subcategory: "النسبة والتناسب",
    difficulty: "medium",
    prompt: "إذا كانت نسبة الأولاد إلى البنات في مدرسة هي 3 : 5 وكان عدد الأولاد 120 طالباً، فما العدد الكلي للطلاب والطالبات؟",
    options: ["200", "280", "320", "360"],
    correctOptionIndex: 2,
    explanation: "قيمة الجزء الواحد = 120 ÷ 3 = 40. مجموع الأجزاء = 3 + 5 = 8 أجزاء. إذن العدد الكلي = 8 × 40 = 320.",
    timeLimitSeconds: 50,
  },
  {
    category: "quantitative",
    subcategory: "الهندسة",
    difficulty: "medium",
    prompt: "مثلث قائم الزاوية طولا ضلعي القائمة فيه 6 سم و 8 سم. ما طول الوتر؟",
    options: ["9 سم", "10 سم", "12 سم", "14 سم"],
    correctOptionIndex: 1,
    explanation: "بحسب نظرية فيثاغورس: الوتر² = 6² + 8² = 36 + 64 = 100. بأخذ الجذر التربيعي يكون طول الوتر = 10 سم.",
    timeLimitSeconds: 45,
  },
  {
    category: "quantitative",
    subcategory: "السرعة والمسافة",
    difficulty: "medium",
    prompt: "انطلقت سيارة بسرعة 90 كم/ساعة، فكم دقيقة تحتاج لقطع مسافة 135 كم؟",
    options: ["75 دقيقة", "80 دقيقة", "90 دقيقة", "105 دقائق"],
    correctOptionIndex: 2,
    explanation: "الزمن بالساعات = المسافة ÷ السرعة = 135 ÷ 90 = 1.5 ساعة. نحولها إلى دقائق: 1.5 × 60 = 90 دقيقة.",
    timeLimitSeconds: 50,
  },
  {
    category: "quantitative",
    subcategory: "الجبر والأسس",
    difficulty: "medium",
    prompt: "ما قيمة (2^5 × 2^3) ÷ 2^4؟",
    options: ["8", "16", "32", "64"],
    correctOptionIndex: 1,
    explanation: "في الضرب نجمع الأسس: 2^(5+3) = 2^8. وفي القسمة نطرح الأسس: 2^(8-4) = 2^4 = 16.",
    timeLimitSeconds: 45,
  },
  {
    category: "quantitative",
    subcategory: "المسائل الحسابية",
    difficulty: "medium",
    prompt: "ثلاثة أعداد صحيحة متتالية مجموعها 72، ما العدد الأكبر بينها؟",
    options: ["23", "24", "25", "26"],
    correctOptionIndex: 2,
    explanation: "العدد الأوسط = 72 ÷ 3 = 24. إذن الأعداد الثلاثة هي 23، 24، 25، ويكون العدد الأكبر هو 25.",
    timeLimitSeconds: 45,
  },
  {
    category: "quantitative",
    subcategory: "الإحصاء والاحتمالات",
    difficulty: "medium",
    prompt: "صندوق يحتوي على 4 كرات حمراء و 6 كرات زرقاء و 5 كرات خضراء. ما احتمال سحب كرة زرقاء عشوائياً؟",
    options: ["2/5", "1/3", "3/5", "4/15"],
    correctOptionIndex: 0,
    explanation: "إجمالي الكرات = 4 + 6 + 5 = 15 كرة. احتمال الزرقاء = 6 ÷ 15، وبالتبسيط بالقسمة على 3 يصبح 2/5.",
    timeLimitSeconds: 45,
  },

  // ===================== القسم الكمي - صعب =====================
  {
    category: "quantitative",
    subcategory: "الجبر",
    difficulty: "hard",
    prompt: "إذا كان س + ص = 10، وكان س × ص = 21، فما قيمة س² + ص²؟",
    options: ["58", "64", "79", "100"],
    correctOptionIndex: 0,
    explanation: "نعلم أن (س + ص)² = س² + 2س ص + ص². بالتعويض: 10² = س² + ص² + 2(21)، إذن 100 = س² + ص² + 42، وبالتالي س² + ص² = 58.",
    timeLimitSeconds: 60,
  },
  {
    category: "quantitative",
    subcategory: "الهندسة",
    difficulty: "hard",
    prompt: "دائرة محيطها 16ط سم، ما مساحتها؟",
    options: ["16ط سم²", "32ط سم²", "64ط سم²", "128ط سم²"],
    correctOptionIndex: 2,
    explanation: "محيط الدائرة = 2 ط نق = 16ط، إذن نصف القطر نق = 8 سم. المساحة = ط نق² = ط × 8² = 64ط سم².",
    timeLimitSeconds: 55,
  },
  {
    category: "quantitative",
    subcategory: "العمل والزمن",
    difficulty: "hard",
    prompt: "ينجز عامل مهمة في 6 ساعات، وينجزها عامل آخر في 3 ساعات. في كم ساعة ينجزانها معاً؟",
    options: ["ساعة ونصف", "ساعتان", "ساعتان ونصف", "3 ساعات"],
    correctOptionIndex: 1,
    explanation: "معدل إنجازهما معاً في الساعة = (1/6) + (1/3) = (1/6) + (2/6) = 3/6 = 1/2 من العمل. إذن ينجزان العمل كاملاً في ساعتين.",
    timeLimitSeconds: 60,
  },
  {
    category: "quantitative",
    subcategory: "النسب المركبة",
    difficulty: "hard",
    prompt: "زاد سعر سهم بنسبة 20% في الشهر الأول، ثم انخفض بنسبة 20% في الشهر الثاني. ما صافي التغير في السعر؟",
    options: ["لم يتغير (0%)", "انخفض بنسبة 4%", "زاد بنسبة 4%", "انخفض بنسبة 2%"],
    correctOptionIndex: 1,
    explanation: "نفترض السعر الأصلي 100 ريال. بعد زيادة 20% يصبح 120 ريالاً. بعد انخفاض 20% منه: 120 - 24 = 96 ريالاً. إذن انخفض صافي السعر بنسبة 4%.",
    timeLimitSeconds: 55,
  },
  {
    category: "quantitative",
    subcategory: "الأعمار",
    difficulty: "hard",
    prompt: "عمر أب الآن يساوي 3 أضعاف عمر ابنه، وبعد 12 سنة سيصبح عمر الأب ضعف عمر ابنه. ما عمر الابن الآن؟",
    options: ["10 سنوات", "12 سنة", "14 سنة", "16 سنة"],
    correctOptionIndex: 1,
    explanation: "نفرض عمر الابن س، فعمر الأب 3س. بعد 12 سنة: 3س + 12 = 2(س + 12) => 3س + 12 = 2س + 24 => س = 12 سنة.",
    timeLimitSeconds: 60,
  },
  {
    category: "quantitative",
    subcategory: "المتتابعات الهندسية",
    difficulty: "hard",
    prompt: "ما مجموع أول 10 أعداد فردية موجبة (1 + 3 + 5 + ... + 19)؟",
    options: ["90", "95", "100", "110"],
    correctOptionIndex: 2,
    explanation: "مجموع أول (ن) عدداً فردياً موجباً يساوي دائماً ن². هنا ن = 10، إذن المجموع = 10² = 100.",
    timeLimitSeconds: 50,
  },

  // ===================== القسم اللفظي - سهل =====================
  {
    category: "verbal",
    subcategory: "التناظر اللفظي",
    difficulty: "easy",
    prompt: "طبيب : مستشفى — اختر العلاقة المماثلة:",
    options: ["معلم : مدرسة", "كتاب : قراءة", "قلم : حبر", "سيارة : وقود"],
    correctOptionIndex: 0,
    explanation: "العلاقة مكانية (الشخص ومكان عمله): الطبيب يعمل في المستشفى، كما أن المعلم يعمل في المدرسة.",
    timeLimitSeconds: 35,
  },
  {
    category: "verbal",
    subcategory: "التناظر اللفظي",
    difficulty: "easy",
    prompt: "غصن : شجرة — اختر العلاقة المماثلة:",
    options: ["سماء : نجوم", "غرفة : منزل", "بحر : سمك", "مفتاح : باب"],
    correctOptionIndex: 1,
    explanation: "العلاقة جزء من كل: الغصن جزء من الشجرة، والغرفة جزء من المنزل.",
    timeLimitSeconds: 35,
  },
  {
    category: "verbal",
    subcategory: "إكمال الجمل",
    difficulty: "easy",
    prompt: "القراءة المستمرة تفتح أمام الإنسان آفاقاً واسعة من ......... وتساعده على اتخاذ قرارات ......... .",
    options: [
      "المعرفة - صائبة",
      "الخمول - سريعة",
      "الضيق - عشوائية",
      "النسيان - مؤجلة",
    ],
    correctOptionIndex: 0,
    explanation: "السياق إيجابي يمدح القراءة؛ فهي تفتح آفاق المعرفة وتؤدي إلى قرارات صائبة.",
    timeLimitSeconds: 40,
  },
  {
    category: "verbal",
    subcategory: "المفردة الشاذة",
    difficulty: "easy",
    prompt: "اختر المفردة الشاذة بين الكلمات التالية:",
    options: ["الرياض", "جدة", "الدمام", "النيل"],
    correctOptionIndex: 3,
    explanation: "الرياض وجدة والدمام مدن سعودية، بينما النيل نهر؛ لذا فهو المفردة الشاذة.",
    timeLimitSeconds: 30,
  },
  {
    category: "verbal",
    subcategory: "التناظر اللفظي",
    difficulty: "easy",
    prompt: "نحلة : عسل — اختر العلاقة المماثلة:",
    options: ["أسد : زئير", "بقرة : حليب", "طائر : عش", "صياد : شبكة"],
    correctOptionIndex: 1,
    explanation: "العلاقة إنتاجية (كائن وما ينتجه من غذاء): النحلة تنتج العسل، والبقرة تنتج الحليب.",
    timeLimitSeconds: 35,
  },
  {
    category: "verbal",
    subcategory: "إكمال الجمل",
    difficulty: "easy",
    prompt: "الصديق الحقيقي هو من يقف بجانبك في وقت ......... ويفرح لك في وقت ......... .",
    options: [
      "الشدة - الرخاء",
      "النوم - السفر",
      "الفرح - الحزن",
      "الغياب - السكون",
    ],
    correctOptionIndex: 0,
    explanation: "المقابلة اللفظية والمعنوية الصحيحة هي: يقف معك في الشدة ويفرح لك في الرخاء.",
    timeLimitSeconds: 35,
  },

  // ===================== القسم اللفظي - متوسط =====================
  {
    category: "verbal",
    subcategory: "الخطأ السياقي",
    difficulty: "medium",
    prompt: "حدد الكلمة التي لا تتفق مع سياق الجملة: «الإنسان الناجح يستفيد من أخطائه السابقة، ويحرص على تكرارها حتى يصل إلى القمة.»",
    options: ["الناجح", "أخطائه", "تكرارها", "القمة"],
    correctOptionIndex: 2,
    explanation: "الكلمة الخاطئة سياقياً هي «تكرارها»، والصواب «تجنبها»، لأن الناجح يتعلم من أخطائه ولا يكررها.",
    timeLimitSeconds: 45,
  },
  {
    category: "verbal",
    subcategory: "التناظر اللفظي",
    difficulty: "medium",
    prompt: "جنين : رضيع — اختر العلاقة المماثلة:",
    options: ["بذرة : شجرة", "هلال : بدر", "ليل : نهار", "جبل : قمة"],
    correctOptionIndex: 1,
    explanation: "العلاقة مرحلية متتابعة مباشرة (تدرج زمني): الجنين يليه مرحلة الرضيع، والهلال يليه مرحلة البدر.",
    timeLimitSeconds: 45,
  },
  {
    category: "verbal",
    subcategory: "إكمال الجمل",
    difficulty: "medium",
    prompt: "لا تقاس قيمة الإنسان بما يملك من .........، بل بما يقدمه لمجتمعه من ......... نافعة.",
    options: [
      "ثروة - أعمال",
      "أعداء - خصومات",
      "أوهام - أعذار",
      "عزلة - وعود",
    ],
    correctOptionIndex: 0,
    explanation: "الجملة توازن بين المظهر المادي (الثروة) والأثر الحقيقي المفيد للمجتمع (أعمال نافعة).",
    timeLimitSeconds: 40,
  },
  {
    category: "verbal",
    subcategory: "الخطأ السياقي",
    difficulty: "medium",
    prompt: "حدد الكلمة الخاطئة سياقياً: «التواضع من أجمل الصفات التي ترفع قدر الإنسان، وتجعله مكروهاً بين الناس.»",
    options: ["التواضع", "ترفع", "مكروهاً", "الناس"],
    correctOptionIndex: 2,
    explanation: "التواضع يجعل الإنسان محبوباً بين الناس وليس مكروهاً، لذا فإن «مكروهاً» هي الخطأ السياقي.",
    timeLimitSeconds: 40,
  },
  {
    category: "verbal",
    subcategory: "المفردة الشاذة",
    difficulty: "medium",
    prompt: "اختر المفردة الشاذة بين الكلمات التالية:",
    options: ["الحسام", "المهند", "الصارم", "الرمح"],
    correctOptionIndex: 3,
    explanation: "الحسام والمهند والصارم كلها من أسماء السيف في اللغة العربية، أما الرمح فهو سلاح مختلف.",
    timeLimitSeconds: 45,
  },
  {
    category: "verbal",
    subcategory: "التناظر اللفظي",
    difficulty: "medium",
    prompt: "إهمال : فشل — اختر العلاقة المماثلة:",
    options: ["اجتهاد : نجاح", "طعام : جوع", "دواء : مرض", "نار : ماء"],
    correctOptionIndex: 0,
    explanation: "العلاقة سبب ونتيجة: الإهمال يؤدي إلى الفشل، والاجتهاد يؤدي إلى النجاح.",
    timeLimitSeconds: 40,
  },

  // ===================== القسم اللفظي - صعب =====================
  {
    category: "verbal",
    subcategory: "الخطأ السياقي",
    difficulty: "hard",
    prompt: "حدد الكلمة الخاطئة سياقياً: «من أراد أن يحظى بثقة الآخرين فعليه أن يلتزم بالصدق في قوله، وأن يخلف وعوده مهما كانت الظروف.»",
    options: ["ثقة", "الصدق", "يخلف", "الظروف"],
    correctOptionIndex: 2,
    explanation: "كسب ثقة الآخرين يتطلب الوفاء بالوعود لا إخلافها؛ لذا فإن «يخلف» خطأ سياقي وصوابها «يفي بـ».",
    timeLimitSeconds: 45,
  },
  {
    category: "verbal",
    subcategory: "التناظر اللفظي",
    difficulty: "hard",
    prompt: "رؤوم : حنون — اختر العلاقة المماثلة:",
    options: ["جسور : شجاع", "بخيل : كريم", "طويل : قصير", "سريع : بطيء"],
    correctOptionIndex: 0,
    explanation: "العلاقة ترادف: الرؤوم بمعنى الحنون العطوف، والجسور بمعنى الشجاع المقدام.",
    timeLimitSeconds: 50,
  },
  {
    category: "verbal",
    subcategory: "إكمال الجمل",
    difficulty: "hard",
    prompt: "تُعد إدارة الوقت مهارة ......... تُمكّن الطالب من ......... أولوياته وتقليل التوتر قبل الاختبارات.",
    options: [
      "جوهرية - ترتيب",
      "ثانوية - تجاهل",
      "عقيمة - تبديد",
      "عابرة - تعقيد",
    ],
    correctOptionIndex: 0,
    explanation: "إدارة الوقت مهارة جوهرية (أساسية) هدفها ترتيب الأولويات مما يقلل التوتر.",
    timeLimitSeconds: 45,
  },
  {
    category: "verbal",
    subcategory: "استيعاب المقروء",
    difficulty: "hard",
    prompt: "«شهدت المملكة العربية السعودية تحولاً رقمياً متسارعاً جعلها تتصدر مؤشرات الحكومة الإلكترونية، بفضل الاستثمار المبكر في البنية التحتية السحابية وتأهيل الكفاءات الوطنية.» ما السبب الرئيس لهذا التصدر بحسب النص؟",
    options: [
      "زيادة عدد الأجهزة المستوردة فقط",
      "الاستثمار في البنية التحتية وتأهيل الكفاءات",
      "تقليص الخدمات الإلكترونية للجمهور",
      "الاعتماد على المعاملات الورقية",
    ],
    correctOptionIndex: 1,
    explanation: "ذكر النص صراحةً أن التصدر تحقق «بفضل الاستثمار المبكر في البنية التحتية السحابية وتأهيل الكفاءات الوطنية».",
    timeLimitSeconds: 55,
  },
  {
    category: "verbal",
    subcategory: "المفردة الشاذة",
    difficulty: "hard",
    prompt: "اختر المفردة الشاذة من حيث المعنى:",
    options: ["الإقدام", "البسالة", "الشجاعة", "الإحجام"],
    correctOptionIndex: 3,
    explanation: "الإقدام والبسالة والشجاعة ألفاظ مترادفة تدل على الجرأة، بينما الإحجام يعني التراجع والامتناع.",
    timeLimitSeconds: 45,
  },
  {
    category: "verbal",
    subcategory: "الارتباط والاختلاف",
    difficulty: "hard",
    prompt: "أي الكلمات التالية ترتبط بقوة بكلمة «البوصلة»؟",
    options: ["الجهات", "الزمن", "الحرارة", "الكتلة"],
    correctOptionIndex: 0,
    explanation: "وظيفة البوصلة الأساسية هي تحديد الجهات والاتجاهات الجغرافية.",
    timeLimitSeconds: 40,
  },
];

export async function seedDatabase(): Promise<void> {
  try {
    const legacyEnglishPrompts = LEGACY_ENGLISH_QUESTIONS.map((question) => question.prompt);
    await db
      .update(questionsTable)
      .set({ isActive: false })
      .where(
        and(
          eq(questionsTable.category, "english"),
          inArray(questionsTable.prompt, legacyEnglishPrompts),
        ),
      );

    const englishQuantPrompts = PDF_ENGLISH_QUESTIONS.map((question) => question.prompt);
    await db
      .update(questionsTable)
      .set({ category: "english_quantitative" })
      .where(
        and(
          eq(questionsTable.category, "english"),
          eq(questionsTable.isActive, true),
          inArray(questionsTable.prompt, englishQuantPrompts),
        ),
      );

    const existingPrompts = await db
      .select({ prompt: questionsTable.prompt })
      .from(questionsTable);
    const knownPrompts = new Set(existingPrompts.map((row) => row.prompt));
    const questionsToAdd = [
      ...INITIAL_QUESTIONS,
      ...ADDITIONAL_QUESTIONS,
      ...PDF_ENGLISH_QUESTIONS,
      ...PDF_ENGLISH_VERBAL_QUESTIONS,
      ...ACHIEVEMENT_QUESTIONS,
      ...PDF_VERBAL_CRASH_COURSE_QUESTIONS,
    ].filter((question) => !knownPrompts.has(question.prompt));

    if (questionsToAdd.length > 0) {
      await db.insert(questionsTable).values(questionsToAdd);
      logger.info(
        {
          inserted: questionsToAdd.length,
          total: existingPrompts.length + questionsToAdd.length,
        },
        "Added new practice questions",
      );
    }

    // Seed default admin account with 0 points (so it never appears as fake leaderboard data)
    const existingAdmin = await db
      .select({ id: playersTable.id })
      .from(playersTable)
      .where(eq(playersTable.username, "admin"))
      .limit(1);

    if (existingAdmin.length === 0) {
      await db.insert(playersTable).values({
        displayName: "مدير تحدي 90",
        username: "admin",
        passwordHash: hashPassword("admin123"),
        avatar: "shield",
        role: "admin",
        totalPoints: 0,
      });
      logger.info("Seeded default admin account (username: admin)");
    }
  } catch (err) {
    logger.error({ err }, "Error while seeding database");
  }
}
