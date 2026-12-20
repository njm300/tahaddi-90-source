type EnglishQuestion = {
  category: "english";
  subcategory: string;
  difficulty: "easy" | "medium" | "hard";
  prompt: string;
  options: [string, string, string, string];
  correctOptionIndex: number;
  explanation: string;
  timeLimitSeconds: number;
};

type QuestionRow = [
  subcategory: string,
  prompt: string,
  options: [string, string, string, string],
  answer: number,
  explanation: string,
  timeLimitSeconds: number,
];

function buildQuestions(difficulty: EnglishQuestion["difficulty"], rows: QuestionRow[]): EnglishQuestion[] {
  return rows.map(([subcategory, prompt, options, correctOptionIndex, explanation, timeLimitSeconds]) => ({
    category: "english",
    subcategory,
    difficulty,
    prompt,
    options,
    correctOptionIndex,
    explanation,
    timeLimitSeconds,
  }));
}

// Original English aptitude practice questions, balanced across three levels.
export const LEGACY_ENGLISH_QUESTIONS: EnglishQuestion[] = [
  ...buildQuestions("easy", [
    ["Vocabulary", "Choose the synonym of “happy.”", ["Joyful", "Angry", "Tired", "Tiny"], 0, "“Joyful” has the same meaning as “happy.”", 30],
    ["Vocabulary", "Choose the synonym of “rapid.”", ["Careful", "Quick", "Quiet", "Weak"], 1, "“Rapid” means fast or quick.", 30],
    ["Vocabulary", "Choose the opposite of “ancient.”", ["Old", "Historic", "Modern", "Rare"], 2, "“Modern” is the opposite of “ancient.”", 30],
    ["Vocabulary", "Choose the opposite of “accept.”", ["Receive", "Allow", "Agree", "Reject"], 3, "“Reject” means to refuse or not accept.", 30],
    ["Grammar", "What is the plural form of “child”?", ["Childs", "Children", "Childes", "Childrens"], 1, "The irregular plural of “child” is “children.”", 30],
    ["Grammar", "Choose the correct past tense: “Yesterday, we ___ to the museum.”", ["Go", "Goed", "Went", "Gone"], 2, "The simple past of “go” is “went.”", 35],
    ["Grammar", "Choose the correct sentence.", ["She walk to school every day.", "She walks to school every day.", "She walking to school every day.", "She walked to school every day."], 1, "With “she” in the present simple, the verb takes -s: “walks.”", 35],
    ["Grammar", "“They ___ playing football now.”", ["Are", "Is", "Was", "Be"], 0, "The present continuous with plural “they” uses “are.”", 30],
    ["Grammar", "“There ___ an apple on the table.”", ["Are", "Were", "Is", "Be"], 2, "“An apple” is singular, so the correct verb is “is.”", 30],
    ["Grammar", "“He ___ in Riyadh since 2020.”", ["Lives", "Lived", "Is living", "Has lived"], 3, "“Since 2020” with an ongoing situation calls for the present perfect.", 35],
    ["Grammar", "Choose the correct article: “It took ___ hour to finish.”", ["A", "An", "The", "No article"], 1, "“Hour” begins with a vowel sound, so use “an.”", 30],
    ["Grammar", "“Mona is good ___ solving puzzles.”", ["At", "On", "In", "For"], 0, "The usual expression is “good at” a skill or activity.", 30],
    ["Grammar", "“If it rains tomorrow, we ___ at home.”", ["Stay", "Stayed", "Will stay", "Staying"], 2, "The first conditional uses “if” + present, then “will” + base verb.", 35],
    ["Grammar", "“Neither of the answers ___ correct.”", ["Are", "Were", "Be", "Is"], 3, "“Neither” is treated as singular in standard formal English.", 35],
    ["Grammar", "Choose the correct comparative: “This road is ___ than the old one.”", ["Long", "Longer", "Longest", "More long"], 1, "The comparative form of “long” is “longer.”", 30],
    ["Grammar", "“This is the ___ meal I have ever tasted.”", ["Better", "Good", "Best", "Well"], 2, "“The” plus a comparison with all experiences requires the superlative “best.”", 30],
    ["Sentence completion", "Although the test was difficult, she ___ working.", ["Kept", "Stopped", "Avoided", "Forgot"], 0, "“Although” introduces a contrast; she continued, so “kept” fits.", 35],
    ["Sentence completion", "The match was cancelled ___ the heavy rain.", ["Because", "Because of", "Although", "Despite of"], 1, "“Because of” is followed by a noun phrase: “the heavy rain.”", 35],
    ["Analogies", "Bird is to nest as bee is to ___.", ["Web", "Stable", "Hive", "Burrow"], 2, "A nest is a bird’s home; a hive is a bee’s home.", 35],
    ["Analogies", "Doctor is to patient as teacher is to ___.", ["Driver", "Student", "Farmer", "Customer"], 1, "A doctor cares for a patient; a teacher teaches a student.", 35],
    ["Analogies", "Hot is to cold as light is to ___.", ["Bright", "Warm", "Sun", "Dark"], 3, "Hot and cold are opposites, as light and dark are opposites.", 30],
    ["Analogies", "Fish is to water as bird is to ___.", ["Air", "Tree", "Nest", "Feather"], 0, "Fish live in water; birds move through the air.", 30],
    ["Analogies", "Read is to book as listen is to ___.", ["Paper", "Picture", "Music", "Pencil"], 2, "You read a book and listen to music.", 30],
    ["Analogies", "Dog is to bark as cat is to ___.", ["Roar", "Meow", "Chirp", "Buzz"], 1, "“Bark” is the sound a dog makes; “meow” is the sound a cat makes.", 30],
    ["Reading comprehension", "Omar walks to school each morning because he wants to stay healthy. Why does Omar walk to school?", ["To save his books", "To meet his teacher", "To stay healthy", "To arrive late"], 2, "The passage directly states that Omar walks to stay healthy.", 35],
    ["Reading comprehension", "The town library is quiet and has many books. Students visit it to read and study. What is the main idea?", ["The library is a place for reading and studying.", "Students dislike books.", "The library is always noisy.", "The town has no schools."], 0, "The sentences describe the library as a useful place to read and study.", 40],
    ["Vocabulary", "A “generous” person is someone who ___.", ["Shares with others", "Avoids everyone", "Never listens", "Gets lost easily"], 0, "A generous person is willing to give or share with others.", 30],
    ["Vocabulary", "If you “borrow” a book, you ___.", ["Buy it forever", "Use it temporarily and return it", "Write a new one", "Give it away"], 1, "To borrow is to use something temporarily and return it later.", 30],
  ]),
  ...buildQuestions("medium", [
    ["Grammar", "By the time we arrived, the train ___.", ["Leaves", "Has left", "Had left", "Was leaving tomorrow"], 2, "The train left before another past event, so use the past perfect.", 40],
    ["Grammar", "If I ___ more time, I would learn another language.", ["Have", "Had", "Will have", "Am having"], 1, "The second conditional uses the past simple in the “if” clause.", 40],
    ["Grammar", "Neither the manager nor the assistants ___ available today.", ["Is", "Was", "Has", "Are"], 3, "With “neither…nor,” the verb agrees with the nearer plural subject “assistants.”", 45],
    ["Grammar", "There is ___ water left in the bottle.", ["Few", "Many", "Little", "Several"], 2, "“Water” is uncountable; “little” describes a small amount.", 35],
    ["Grammar", "___ the heavy rain, the match continued.", ["Despite", "Because", "Although of", "Since of"], 0, "“Despite” is followed directly by a noun phrase.", 40],
    ["Grammar", "The student answered the question ___.", ["Careful", "Carefully", "Carefulness", "Care"], 1, "An adverb is needed to describe how the student answered.", 35],
    ["Grammar", "“I am tired,” she said. She said that she ___ tired.", ["Is", "Has been", "Was", "Will be"], 2, "In reported speech, the present “am” usually shifts back to “was.”", 40],
    ["Grammar", "The meal ___ by the chef yesterday.", ["Prepared", "Was prepared", "Is preparing", "Has prepare"], 1, "The passive simple past is “was” + past participle.", 40],
    ["Grammar", "The scientist ___ discovered the planet received an award.", ["Which", "Whose", "Where", "Who"], 3, "Use “who” as the relative pronoun for a person.", 35],
    ["Grammar", "She enjoys both ___ and writing.", ["Read", "Reads", "Reading", "To reading"], 2, "For parallel activities after “enjoys,” use the -ing form.", 40],
    ["Vocabulary", "If a person is “reluctant,” they are ___.", ["Unwilling or hesitant", "Very excited", "Completely certain", "Easily amused"], 0, "“Reluctant” means unwilling or hesitant to do something.", 35],
    ["Vocabulary", "A “scarce” resource is ___.", ["Common", "Rare", "Broken", "Heavy"], 1, "“Scarce” means limited in supply or hard to find.", 35],
    ["Vocabulary", "An “obstacle” is something that ___.", ["Creates a celebration", "Provides a reward", "Blocks progress", "Explains a rule"], 2, "An obstacle is a barrier or difficulty that blocks progress.", 35],
    ["Vocabulary", "Choose the opposite of “expand.”", ["Increase", "Enlarge", "Extend", "Contract"], 3, "“Contract” means to become smaller, the opposite of “expand.”", 35],
    ["Vocabulary", "To “mitigate” a problem is to ___.", ["Make it less severe", "Ignore it completely", "Repeat it often", "Make it impossible"], 0, "“Mitigate” means to reduce the severity or impact of something.", 40],
    ["Analogies", "Thermometer is to temperature as scale is to ___.", ["Distance", "Weight", "Time", "Speed"], 1, "A thermometer measures temperature; a scale measures weight.", 40],
    ["Analogies", "Seed is to tree as egg is to ___.", ["Nest", "Feather", "Bird", "Wing"], 2, "A seed can develop into a tree; an egg can develop into a bird.", 40],
    ["Analogies", "Composer is to symphony as author is to ___.", ["Novel", "Library", "Reader", "Cover"], 0, "A composer creates a symphony; an author writes a novel.", 40],
    ["Grammar", "One of the students ___ won the competition.", ["Have", "Are", "Were", "Has"], 3, "The subject is the singular “one,” so the verb is “has.”", 40],
    ["Sentence completion", "The results were surprising; ___, the team repeated the experiment.", ["However", "Therefore", "For example", "Meanwhile"], 1, "Repeating an experiment follows logically from surprising results.", 40],
    ["Reading comprehension", "A city added dedicated bus lanes. During the first month, buses became more punctual, while car traffic changed very little. What is the best conclusion?", ["The bus lanes improved bus punctuality.", "Everyone stopped driving.", "The city removed its buses.", "Car traffic doubled."], 0, "The passage reports improved bus punctuality and little change in car traffic.", 45],
    ["Reading comprehension", "Lina studies in short sessions and reviews her notes every evening. Before her exams, she feels less stressed than she did last term. Which habit is most likely helping her?", ["Skipping difficult subjects", "Studying only on exam day", "Regular review in short sessions", "Avoiding all breaks"], 2, "The passage links short study sessions and daily review with less stress.", 45],
    ["Reading comprehension", "Some plants close their leaves when touched. This response may help protect them from insects, although it also uses energy. What can be inferred?", ["The response has a protective benefit and a cost.", "The plants never need sunlight.", "All insects avoid every plant.", "Touching always kills the plant."], 0, "The text gives both a possible benefit and an energy cost.", 45],
    ["Vocabulary", "A “concise” explanation is ___.", ["Very confusing", "Brief but clear", "Unrelated to the topic", "Repeated many times"], 1, "“Concise” means brief while still expressing the main points clearly.", 35],
    ["Vocabulary", "A “reliable” source is one that can be ___.", ["Ignored", "Hidden", "Trusted", "Replaced"], 2, "“Reliable” means dependable or worthy of trust.", 35],
    ["Sentence completion", "The road was closed ___ repairs were being carried out.", ["Unless", "Although", "Instead", "While"], 3, "“While” explains that the repairs were happening at the same time.", 40],
    ["Grammar", "Choose the correct sentence.", ["Each of the boxes contain a label.", "Each of the boxes contains a label.", "Each boxes contains a label.", "Each of boxes contain label."], 1, "“Each” is singular and takes the singular verb “contains.”", 45],
    ["Sentence completion", "The instructions were unclear, ___ the students asked for an example.", ["So", "But", "Unless", "Despite"], 0, "The students asked for an example as a result of the unclear instructions.", 40],
  ]),
  ...buildQuestions("hard", [
    ["Grammar", "Hardly ___ the meeting begun when the fire alarm rang.", ["Has", "Did", "Had", "Was"], 2, "After the negative adverb “hardly,” use inversion: “had the meeting begun.”", 50],
    ["Grammar", "The committee recommended that every applicant ___ a writing sample.", ["Submits", "Submit", "Submitted", "Will submit"], 1, "After “recommended that,” formal English uses the base-form subjunctive “submit.”", 50],
    ["Grammar", "If she had checked the map, she ___ the wrong turn.", ["Would avoid", "Will avoid", "Would have avoided", "Avoided"], 2, "The third conditional uses “would have” + past participle for an unreal past result.", 50],
    ["Grammar", "Not only ___ the deadline, but he also exceeded the target.", ["He met", "Did he meet", "He did meet", "Met he"], 1, "When “not only” begins the clause, subject-auxiliary inversion is used.", 50],
    ["Grammar", "The report, along with its appendices, ___ on the director’s desk.", ["Are", "Were", "Have been", "Is"], 3, "The subject is singular “report”; “along with its appendices” does not change agreement.", 50],
    ["Grammar", "Choose the sentence with correct parallel structure.", ["She values accuracy, working quickly, and to be clear.", "She values accurate work, speed, and clarity.", "She values to work accurately, speed, and being clear.", "She values accuracy, to work quickly, and clarity."], 1, "The three objects are parallel noun phrases: accurate work, speed, and clarity.", 55],
    ["Grammar", "The new policy is intended to prevent data ___ during transfer.", ["Lose", "Losing", "Loss", "Lost"], 2, "The noun “loss” completes the phrase “prevent data loss.”", 45],
    ["Grammar", "Each researcher must submit ___ findings before Friday.", ["Their", "His or her", "Them", "Theirs"], 1, "In formal singular agreement, “his or her” refers back to “each researcher.”", 50],
    ["Vocabulary", "A “pragmatic” solution is mainly ___.", ["Practical", "Theoretical", "Decorative", "Uncertain"], 0, "“Pragmatic” describes an approach focused on practical results.", 40],
    ["Vocabulary", "To “corroborate” a claim is to ___.", ["Question it repeatedly", "Support it with evidence", "Make it less specific", "Withdraw it publicly"], 1, "“Corroborate” means to confirm or support a claim with evidence.", 45],
    ["Vocabulary", "An “ambiguous” instruction is one that ___.", ["Is very brief", "Is always correct", "Has more than one possible meaning", "Uses simple words"], 2, "“Ambiguous” means open to multiple interpretations.", 40],
    ["Vocabulary", "A “meticulous” editor is ___.", ["Careless about details", "In a hurry to finish", "Unwilling to revise", "Extremely attentive to detail"], 3, "“Meticulous” describes someone who pays great attention to detail.", 40],
    ["Vocabulary", "If evidence is “compelling,” it is ___.", ["Convincing", "Unrelated", "Incomplete", "Difficult to locate"], 0, "“Compelling” evidence is persuasive and convincing.", 40],
    ["Vocabulary", "Choose the closest meaning of “obsolete.”", ["Recently improved", "No longer in use", "Widely available", "Easy to repair"], 1, "“Obsolete” means outdated or no longer used.", 40],
    ["Analogies", "Blueprint is to building as outline is to ___.", ["Paragraph", "Draft", "Essay", "Dictionary"], 2, "A blueprint plans a building; an outline plans an essay.", 45],
    ["Analogies", "Oxygen is to combustion as catalyst is to ___.", ["Reaction rate", "Fuel storage", "Heat loss", "Water pressure"], 0, "Oxygen supports combustion; a catalyst affects the rate of a reaction.", 50],
    ["Analogies", "Skepticism is to certainty as hesitation is to ___.", ["Doubt", "Delay", "Resolve", "Caution"], 2, "Skepticism contrasts with certainty; hesitation contrasts with resolve.", 50],
    ["Reading comprehension", "A study found that employees who used a flexible schedule reported higher satisfaction. However, productivity was measured only by self-reports, and the study did not include workers whose jobs require fixed shifts. Which limitation is most important?", ["The study included too many kinds of work.", "The findings may not apply to all workers, and productivity was not independently measured.", "Flexible schedules always reduce satisfaction.", "The study measured satisfaction using laboratory tests."], 1, "The sample excludes fixed-shift workers, and productivity relies only on self-reports.", 55],
    ["Reading comprehension", "A coastal town restored its wetlands. Over five years, flood damage decreased, but the town also built higher seawalls during that period. What is the strongest conclusion?", ["Wetlands alone caused all the reduction in flood damage.", "The seawalls had no effect.", "Flood risk increased in every neighborhood.", "The reduction cannot be attributed to wetlands alone from this evidence."], 3, "Because seawalls changed too, the evidence cannot isolate the wetlands’ effect.", 55],
    ["Reading comprehension", "A company tested two website designs. Design B received more clicks, but visitors using Design A completed purchases more often. If the goal is revenue rather than clicks, what should the company do?", ["Compare revenue per visitor before choosing a design.", "Choose B because clicks are always profitable.", "Remove the purchase option from A.", "Assume both designs earn the same amount."], 0, "Purchase completion matters to revenue, so revenue per visitor is the relevant comparison.", 55],
    ["Reading comprehension", "Researchers observed that students who slept longer often scored higher on a memory test. The study was observational. Which statement is justified?", ["Sleeping longer definitely caused higher scores.", "Higher scores caused students to sleep longer.", "Longer sleep was associated with higher scores, but causation is not proven.", "The test measured physical strength."], 2, "An observational association alone cannot establish cause and effect.", 50],
    ["Sentence completion", "The proposal was innovative; ___, its implementation costs made approval difficult.", ["For instance", "Nevertheless", "Similarly", "Consequently"], 1, "“Nevertheless” introduces a contrast between innovation and a practical obstacle.", 45],
    ["Sentence completion", "The historian used several independent records, ___ the conclusion was more credible.", ["Whereas", "Unless", "Thereby", "Although"], 2, "“Thereby” means “as a result,” linking the records to greater credibility.", 50],
    ["Grammar", "Choose the sentence with correct punctuation.", ["The results were clear however, the sample was small.", "The results were clear; however, the sample was small.", "The results, were clear; however the sample was small.", "The results were clear however; the sample was small."], 1, "A semicolon can join independent clauses before the conjunctive adverb “however.”", 55],
    ["Grammar", "The number of applicants ___ increased, although a number of positions ___ still open.", ["Have / is", "Has / are", "Have / are", "Has / is"], 1, "“The number” is singular (“has”); “a number of positions” is plural (“are”).", 55],
    ["Vocabulary", "A “tentative” conclusion is ___.", ["Final and unquestionable", "Based on no evidence", "Provisional and subject to change", "Unrelated to the data"], 2, "“Tentative” means provisional rather than final or certain.", 45],
    ["Reading comprehension", "A city’s average temperature rose after it replaced many trees with paved surfaces. The change occurred at the same time as a regional heat wave. Which additional evidence would best help assess the effect of tree removal?", ["Temperature records from nearby areas with similar weather but unchanged tree cover.", "A survey asking residents whether they like paving.", "A list of the city’s street names.", "The number of buses used during the previous year."], 0, "A comparable area helps separate the local tree-cover change from the regional heat wave.", 55],
    ["Reading comprehension", "A museum extended its opening hours. Visitor numbers rose, but the museum also began offering free admission on weekends. Which detail would best clarify the effect of longer hours?", ["A comparison of weekday attendance before and after the change.", "The color of the museum’s entrance sign.", "The number of paintings in storage.", "A list of nearby restaurants."], 0, "Weekday attendance helps assess longer hours without the separate weekend free-admission change.", 55],
  ]),
];
