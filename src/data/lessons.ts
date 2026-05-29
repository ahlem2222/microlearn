// Video files were not included in the archive — using placeholder URLs
const vid1 = "";
const vid2 = "";
const vid3 = "";

export type Subject = "math" | "french" | "arabic" | "english" | "science" | "history";
export type Level = "primary" | "middle" | "high";

export interface QuizQuestion {
  q: { ar: string; fr: string; en: string };
  options: { ar: string; fr: string; en: string }[];
  answer: number;
}

export interface LessonSegment {
  /** Short headline shown on the video */
  title: { ar: string; fr: string; en: string };
  /** 1-2 sentence concept explained in this short video */
  caption: { ar: string; fr: string; en: string };
  /** Big visual emoji used as the mock video frame */
  visual: string;
  /** Tailwind gradient classes for the segment background */
  gradient: string;
  /** Optional external video URL (YouTube, Vimeo, MP4, etc.) */
  videoUrl?: string;
  /** Optional custom thumbnail image for this segment (data URL or blob URL) */
  thumbnailUrl?: string;
}

export interface MindmapData {
  title?: string;
  type: "image" | "pdf" | "custom";
  url?: string;
  customData?: {
    centralNode: string;
    branches: string[];
  };
}

export interface Lesson {
  id: string;
  status?: "draft" | "published";
  title: { ar: string; fr: string; en: string };
  description: { ar: string; fr: string; en: string };
  subject: Subject;
  level: Level;
  grade: number;
  duration: number;
  emoji: string;
  gradient: string;
  /** Optional custom thumbnail image (data URL or blob URL) */
  thumbnail?: string;
  /** Short vertical "TikTok-style" video segments */
  segments: LessonSegment[];
  mindmap?: MindmapData;
  quiz: QuizQuestion[];
}

export const LESSONS: Lesson[] = [
  {
    id: "demo-lesson",
    title: { ar: "درس تجريبي (فيديو حقيقي)", fr: "Leçon Démo (Vidéo réelle)", en: "Demo Lesson (Real Video)" },
    description: {
      ar: "شاهد فيديوهات تعليمية حقيقية من داخل التطبيق",
      fr: "Regardez de vraies vidéos éducatives depuis l'application",
      en: "Watch real educational videos from within the app",
    },
    subject: "science",
    level: "primary",
    grade: 1,
    duration: 5,
    emoji: "Video",
    gradient: "from-purple-500 to-indigo-400",
    segments: [
      {
        title: { ar: "الجزء الأول", fr: "Partie 1", en: "Part 1" },
        caption: { ar: "شرح مفاهيم أساسية", fr: "Explication des concepts de base", en: "Explanation of basic concepts" },
        visual: "PlayCircle",
        gradient: "from-blue-400 to-cyan-300",
        videoUrl: vid1,
      },
      {
        title: { ar: "الجزء الثاني", fr: "Partie 2", en: "Part 2" },
        caption: { ar: "تطبيق عملي", fr: "Application pratique", en: "Practical application" },
        visual: "FlaskConical",
        gradient: "from-emerald-400 to-teal-300",
        videoUrl: vid2,
      },
      {
        title: { ar: "الجزء الثالث", fr: "Partie 3", en: "Part 3" },
        caption: { ar: "خاتمة وتلخيص", fr: "Conclusion et résumé", en: "Conclusion and summary" },
        visual: "Lightbulb",
        gradient: "from-amber-400 to-orange-300",
        videoUrl: vid3,
      },
    ],
    quiz: [
      {
        q: { ar: "هل الفيديو واضح؟", fr: "La vidéo est-elle claire ?", en: "Is the video clear?" },
        options: [
          { ar: "نعم", fr: "Oui", en: "Yes" },
          { ar: "لا", fr: "Non", en: "No" },
          { ar: "ربما", fr: "Peut-être", en: "Maybe" },
          { ar: "غير متأكد", fr: "Pas sûr", en: "Not sure" },
        ],
        answer: 0,
      },
    ],
  },
  {
    id: "fractions-101",
    title: { ar: "الكسور الأساسية", fr: "Les fractions de base", en: "Basic Fractions" },
    description: {
      ar: "تعلّم كيف تجمع وتطرح الكسور بسهولة",
      fr: "Apprends à additionner et soustraire les fractions",
      en: "Learn to add and subtract fractions easily",
    },
    subject: "math",
    level: "primary",
    grade: 1,
    duration: 3,
    emoji: "Divide",
    gradient: "from-blue-400 to-cyan-300",
    segments: [
      {
        title: { ar: "ما هو الكسر؟", fr: "C'est quoi une fraction ?", en: "What is a fraction?" },
        caption: {
          ar: "الكسر يعني جزءاً من كلٍّ. مثل قطعة بيتزا من 8 قطع 🍕",
          fr: "Une fraction = une part d'un tout. Comme une part de pizza sur 8 🍕",
          en: "A fraction is a part of a whole — like one slice of an 8-slice pizza 🍕",
        },
        visual: "🍕",
        gradient: "from-rose-400 via-orange-400 to-amber-300",
      },
      {
        title: { ar: "البسط والمقام", fr: "Numérateur & dénominateur", en: "Numerator & denominator" },
        caption: {
          ar: "العدد فوق الخط = البسط، والعدد تحت الخط = المقام",
          fr: "Le nombre du haut = numérateur, celui du bas = dénominateur",
          en: "Top number = numerator, bottom number = denominator",
        },
        visual: "Divide",
        gradient: "from-blue-500 via-cyan-400 to-sky-300",
      },
      {
        title: { ar: "جمع الكسور", fr: "Additionner les fractions", en: "Adding fractions" },
        caption: {
          ar: "نفس المقام؟ اجمع البسطين فقط: 1/4 + 2/4 = 3/4 ✅",
          fr: "Même dénominateur ? On additionne juste les numérateurs : 1/4 + 2/4 = 3/4",
          en: "Same denominator? Just add the tops: 1/4 + 2/4 = 3/4 ✅",
        },
        visual: "Calculator",
        gradient: "from-emerald-500 via-teal-400 to-cyan-300",
      },
    ],
    quiz: [
      {
        q: { ar: "كم يساوي 1/2 + 1/2؟", fr: "Combien vaut 1/2 + 1/2 ?", en: "What is 1/2 + 1/2?" },
        options: [
          { ar: "1", fr: "1", en: "1" },
          { ar: "1/4", fr: "1/4", en: "1/4" },
          { ar: "2/4", fr: "2/4", en: "2/4" },
          { ar: "2", fr: "2", en: "2" },
        ],
        answer: 0,
      },
      {
        q: { ar: "أيّ كسر أكبر؟", fr: "Quelle fraction est la plus grande ?", en: "Which fraction is bigger?" },
        options: [
          { ar: "1/4", fr: "1/4", en: "1/4" },
          { ar: "1/2", fr: "1/2", en: "1/2" },
          { ar: "1/8", fr: "1/8", en: "1/8" },
          { ar: "1/10", fr: "1/10", en: "1/10" },
        ],
        answer: 1,
      },
      {
        q: { ar: "3/4 - 1/4 = ؟", fr: "3/4 - 1/4 = ?", en: "3/4 - 1/4 = ?" },
        options: [
          { ar: "2/4", fr: "2/4", en: "2/4" },
          { ar: "1/2", fr: "1/2", en: "1/2" },
          { ar: "كلاهما صحيح", fr: "Les deux sont corrects", en: "Both are correct" },
          { ar: "1", fr: "1", en: "1" },
        ],
        answer: 2,
      },
    ],
  },
  {
    id: "verbs-present",
    title: { ar: "الفعل المضارع", fr: "Le présent de l'indicatif", en: "Present Tense" },
    description: {
      ar: "أتقن تصريف الأفعال في الزمن الحاضر",
      fr: "Maîtrise la conjugaison au présent",
      en: "Master verb conjugation in the present tense",
    },
    subject: "french",
    level: "middle",
    grade: 1,
    duration: 4,
    emoji: "PenTool",
    gradient: "from-rose-400 to-orange-300",
    segments: [
      {
        title: { ar: "ما هو المضارع؟", fr: "Le présent, c'est quoi ?", en: "What is the present?" },
        caption: {
          ar: "زمن يصف ما يحدث الآن أو بشكل دائم",
          fr: "Un temps qui décrit ce qui se passe maintenant ou habituellement",
          en: "A tense for what happens now or regularly",
        },
        visual: "⏱️",
        gradient: "from-rose-500 via-pink-400 to-orange-300",
      },
      {
        title: { ar: "Être", fr: "Être", en: "To be" },
        caption: {
          ar: "Je suis · Tu es · Il/Elle est · Nous sommes · Vous êtes · Ils sont",
          fr: "Je suis · Tu es · Il/Elle est · Nous sommes · Vous êtes · Ils sont",
          en: "Je suis · Tu es · Il/Elle est · Nous sommes · Vous êtes · Ils sont",
        },
        visual: "Sparkles",
        gradient: "from-amber-400 via-orange-400 to-rose-400",
      },
      {
        title: { ar: "Avoir", fr: "Avoir", en: "To have" },
        caption: {
          ar: "J'ai · Tu as · Il/Elle a · Nous avons · Vous avez · Ils ont",
          fr: "J'ai · Tu as · Il/Elle a · Nous avons · Vous avez · Ils ont",
          en: "J'ai · Tu as · Il/Elle a · Nous avons · Vous avez · Ils ont",
        },
        visual: "🤝",
        gradient: "from-violet-500 via-fuchsia-400 to-rose-300",
      },
    ],
    quiz: [
      {
        q: { ar: "تصريف 'être' للضمير 'je'؟", fr: "Conjugaison de 'être' pour 'je' ?", en: "'be' for 'I'?" },
        options: [
          { ar: "suis", fr: "suis", en: "am" },
          { ar: "es", fr: "es", en: "are" },
          { ar: "est", fr: "est", en: "is" },
          { ar: "sont", fr: "sont", en: "are (pl)" },
        ],
        answer: 0,
      },
      {
        q: { ar: "'avoir' مع 'nous'؟", fr: "'avoir' avec 'nous' ?", en: "'have' with 'we'?" },
        options: [
          { ar: "ai", fr: "ai", en: "have (I)" },
          { ar: "as", fr: "as", en: "have (you)" },
          { ar: "avons", fr: "avons", en: "have (we)" },
          { ar: "ont", fr: "ont", en: "have (they)" },
        ],
        answer: 2,
      },
    ],
  },
  {
    id: "photosynthesis",
    title: { ar: "البناء الضوئي", fr: "La photosynthèse", en: "Photosynthesis" },
    description: {
      ar: "كيف تصنع النباتات غذاءها من الشمس",
      fr: "Comment les plantes fabriquent leur nourriture",
      en: "How plants make food from sunlight",
    },
    subject: "science",
    level: "middle",
    grade: 2,
    duration: 5,
    emoji: "🌱",
    gradient: "from-green-400 to-emerald-300",
    segments: [
      {
        title: { ar: "النبات يأكل الضوء!", fr: "La plante mange la lumière !", en: "Plants eat light!" },
        caption: {
          ar: "النبات يحوّل ضوء الشمس إلى طاقة وغذاء",
          fr: "La plante transforme la lumière du soleil en énergie",
          en: "Plants turn sunlight into energy and food",
        },
        visual: "☀️",
        gradient: "from-amber-400 via-yellow-400 to-orange-300",
      },
      {
        title: { ar: "ثلاثة مكوّنات", fr: "Trois ingrédients", en: "Three ingredients" },
        caption: {
          ar: "الضوء + الماء + ثاني أكسيد الكربون → غذاء + أكسجين",
          fr: "Lumière + eau + CO₂ → nourriture + oxygène",
          en: "Light + water + CO₂ → food + oxygen",
        },
        visual: "💧",
        gradient: "from-cyan-500 via-sky-400 to-blue-300",
      },
      {
        title: { ar: "الأوراق هي المصنع", fr: "Les feuilles, l'usine", en: "Leaves are the factory" },
        caption: {
          ar: "الكلوروفيل الأخضر في الأوراق يلتقط الضوء",
          fr: "La chlorophylle verte capte la lumière",
          en: "Green chlorophyll in leaves captures the light",
        },
        visual: "🌿",
        gradient: "from-emerald-500 via-green-400 to-teal-300",
      },
      {
        title: { ar: "نتيجة سحرية", fr: "Résultat magique", en: "Magic result" },
        caption: {
          ar: "النبات يكبر وينتج الأكسجين الذي نتنفّسه",
          fr: "La plante grandit et libère l'oxygène que nous respirons",
          en: "The plant grows and releases the oxygen we breathe",
        },
        visual: "🌳",
        gradient: "from-teal-500 via-emerald-400 to-lime-300",
      },
    ],
    quiz: [
      {
        q: {
          ar: "ما الغاز الذي تمتصه النباتات؟",
          fr: "Quel gaz les plantes absorbent-elles ?",
          en: "Which gas do plants absorb?",
        },
        options: [
          { ar: "الأكسجين", fr: "Oxygène", en: "Oxygen" },
          { ar: "ثاني أكسيد الكربون", fr: "Dioxyde de carbone", en: "Carbon dioxide" },
          { ar: "النيتروجين", fr: "Azote", en: "Nitrogen" },
          { ar: "الهيليوم", fr: "Hélium", en: "Helium" },
        ],
        answer: 1,
      },
      {
        q: {
          ar: "أين تحدث عملية البناء الضوئي؟",
          fr: "Où se produit la photosynthèse ?",
          en: "Where does photosynthesis happen?",
        },
        options: [
          { ar: "الجذور", fr: "Racines", en: "Roots" },
          { ar: "الأوراق", fr: "Feuilles", en: "Leaves" },
          { ar: "الزهور", fr: "Fleurs", en: "Flowers" },
          { ar: "الجذع", fr: "Tronc", en: "Trunk" },
        ],
        answer: 1,
      },
      {
        q: {
          ar: "ما المنتج الأساسي للبناء الضوئي؟",
          fr: "Quel est le produit principal ?",
          en: "What is the main product?",
        },
        options: [
          { ar: "الماء", fr: "Eau", en: "Water" },
          { ar: "الجلوكوز", fr: "Glucose", en: "Glucose" },
          { ar: "الملح", fr: "Sel", en: "Salt" },
          { ar: "البروتين", fr: "Protéine", en: "Protein" },
        ],
        answer: 1,
      },
    ],
  },
  {
    id: "pythagoras",
    title: { ar: "نظرية فيثاغورس", fr: "Théorème de Pythagore", en: "Pythagorean Theorem" },
    description: {
      ar: "العلاقة الشهيرة في المثلث القائم",
      fr: "La relation célèbre du triangle rectangle",
      en: "The famous right-triangle relationship",
    },
    subject: "math",
    level: "high",
    grade: 1,
    duration: 6,
    emoji: "Ruler",
    gradient: "from-blue-500 to-indigo-400",
    segments: [
      {
        title: { ar: "المثلث القائم", fr: "Le triangle rectangle", en: "The right triangle" },
        caption: {
          ar: "مثلث به زاوية قائمة (90°). الضلع المقابل يُسمى الوتر",
          fr: "Un triangle avec un angle droit. Le côté opposé = hypoténuse",
          en: "A triangle with a 90° angle. The opposite side is the hypotenuse",
        },
        visual: "Ruler",
        gradient: "from-blue-500 via-indigo-400 to-violet-300",
      },
      {
        title: { ar: "القانون السحري", fr: "La formule magique", en: "The magic formula" },
        caption: {
          ar: "a² + b² = c² حيث c هو الوتر",
          fr: "a² + b² = c² où c est l'hypoténuse",
          en: "a² + b² = c² where c is the hypotenuse",
        },
        visual: "Sparkles",
        gradient: "from-indigo-500 via-violet-400 to-fuchsia-300",
      },
      {
        title: { ar: "مثال 3-4-5", fr: "Exemple 3-4-5", en: "Example 3-4-5" },
        caption: {
          ar: "3² + 4² = 9 + 16 = 25 = 5² ✅",
          fr: "3² + 4² = 9 + 16 = 25 = 5² ✅",
          en: "3² + 4² = 9 + 16 = 25 = 5² ✅",
        },
        visual: "Calculator",
        gradient: "from-fuchsia-500 via-pink-400 to-rose-300",
      },
    ],
    quiz: [
      {
        q: { ar: "a² + b² = ؟", fr: "a² + b² = ?", en: "a² + b² = ?" },
        options: [
          { ar: "c", fr: "c", en: "c" },
          { ar: "c²", fr: "c²", en: "c²" },
          { ar: "2c", fr: "2c", en: "2c" },
          { ar: "ab", fr: "ab", en: "ab" },
        ],
        answer: 1,
      },
      {
        q: {
          ar: "إذا a=3 وb=4 فما c؟",
          fr: "Si a=3 et b=4, c=?",
          en: "If a=3 and b=4, what is c?",
        },
        options: [
          { ar: "5", fr: "5", en: "5" },
          { ar: "7", fr: "7", en: "7" },
          { ar: "12", fr: "12", en: "12" },
          { ar: "25", fr: "25", en: "25" },
        ],
        answer: 0,
      },
    ],
  },
  {
    id: "alphabet-arabic",
    title: { ar: "الحروف الأبجدية", fr: "Alphabet arabe", en: "Arabic Alphabet" },
    description: {
      ar: "تعرّف على الحروف العربية بطريقة ممتعة",
      fr: "Découvre les lettres arabes en t'amusant",
      en: "Discover Arabic letters in a fun way",
    },
    subject: "arabic",
    level: "primary",
    grade: 1,
    duration: 3,
    emoji: "أ",
    gradient: "from-emerald-400 to-teal-300",
    segments: [
      {
        title: { ar: "كم حرفاً؟", fr: "Combien de lettres ?", en: "How many letters?" },
        caption: {
          ar: "الأبجدية العربية تتكوّن من 28 حرفاً",
          fr: "L'alphabet arabe a 28 lettres",
          en: "The Arabic alphabet has 28 letters",
        },
        visual: "📚",
        gradient: "from-emerald-500 via-teal-400 to-cyan-300",
      },
      {
        title: { ar: "أوّل الحروف", fr: "La première lettre", en: "First letter" },
        caption: {
          ar: "الألف (أ) هي أوّل حرف وأبسطها شكلاً",
          fr: "Alif (أ) est la première et la plus simple",
          en: "Alif (أ) is the first and simplest letter",
        },
        visual: "أ",
        gradient: "from-amber-400 via-orange-300 to-rose-300",
      },
    ],
    quiz: [
      {
        q: { ar: "كم عدد حروف الأبجدية العربية؟", fr: "Combien de lettres ?", en: "How many letters?" },
        options: [
          { ar: "26", fr: "26", en: "26" },
          { ar: "28", fr: "28", en: "28" },
          { ar: "30", fr: "30", en: "30" },
          { ar: "24", fr: "24", en: "24" },
        ],
        answer: 1,
      },
      {
        q: { ar: "أوّل حرف؟", fr: "Première lettre ?", en: "First letter?" },
        options: [
          { ar: "ب", fr: "ب", en: "ب" },
          { ar: "أ", fr: "أ", en: "أ" },
          { ar: "ت", fr: "ت", en: "ت" },
          { ar: "ث", fr: "ث", en: "ث" },
        ],
        answer: 1,
      },
    ],
  },
  {
    id: "ww2-summary",
    title: { ar: "الحرب العالمية الثانية", fr: "Seconde Guerre mondiale", en: "World War II" },
    description: {
      ar: "أهم أحداث القرن العشرين باختصار",
      fr: "Les événements clés du XXe siècle",
      en: "Key events of the 20th century",
    },
    subject: "history",
    level: "high",
    grade: 3,
    duration: 7,
    emoji: "📜",
    gradient: "from-amber-500 to-orange-400",
    segments: [
      {
        title: { ar: "البداية", fr: "Le début", en: "The beginning" },
        caption: {
          ar: "بدأت في 1 سبتمبر 1939 بغزو ألمانيا لبولندا",
          fr: "Débute le 1er septembre 1939 avec l'invasion de la Pologne",
          en: "Started Sep 1, 1939 with Germany's invasion of Poland",
        },
        visual: "🗓️",
        gradient: "from-slate-600 via-zinc-500 to-stone-400",
      },
      {
        title: { ar: "المعسكران", fr: "Les deux camps", en: "The two sides" },
        caption: {
          ar: "الحلفاء (USA, UK, URSS...) ضد دول المحور (ألمانيا، إيطاليا، اليابان)",
          fr: "Les Alliés contre l'Axe (Allemagne, Italie, Japon)",
          en: "Allies vs the Axis (Germany, Italy, Japan)",
        },
        visual: "⚔️",
        gradient: "from-red-600 via-rose-500 to-orange-400",
      },
      {
        title: { ar: "النهاية", fr: "La fin", en: "The end" },
        caption: {
          ar: "انتهت في 1945 باستسلام ألمانيا ثم اليابان",
          fr: "Se termine en 1945 par la capitulation de l'Allemagne puis du Japon",
          en: "Ended in 1945 with the surrender of Germany then Japan",
        },
        visual: "🕊️",
        gradient: "from-amber-500 via-orange-400 to-yellow-300",
      },
    ],
    quiz: [
      {
        q: { ar: "متى بدأت؟", fr: "Quand a-t-elle commencé ?", en: "When did it start?" },
        options: [
          { ar: "1914", fr: "1914", en: "1914" },
          { ar: "1939", fr: "1939", en: "1939" },
          { ar: "1945", fr: "1945", en: "1945" },
          { ar: "1929", fr: "1929", en: "1929" },
        ],
        answer: 1,
      },
      {
        q: { ar: "متى انتهت؟", fr: "Quand s'est-elle terminée ?", en: "When did it end?" },
        options: [
          { ar: "1945", fr: "1945", en: "1945" },
          { ar: "1944", fr: "1944", en: "1944" },
          { ar: "1946", fr: "1946", en: "1946" },
          { ar: "1950", fr: "1950", en: "1950" },
        ],
        answer: 0,
      },
    ],
  },
  {
    id: "english-tenses",
    title: { ar: "الأزمنة الإنجليزية", fr: "Les temps en anglais", en: "English Tenses" },
    description: {
      ar: "Past, Present, Future في درس واحد",
      fr: "Past, Present, Future en une leçon",
      en: "Past, Present, Future in one lesson",
    },
    subject: "english",
    level: "middle",
    grade: 3,
    duration: 5,
    emoji: "🔤",
    gradient: "from-violet-400 to-purple-300",
    segments: [
      {
        title: { ar: "Present Simple", fr: "Présent simple", en: "Present Simple" },
        caption: {
          ar: "I play · She plays — للحقائق والعادات",
          fr: "I play · She plays — pour les faits et habitudes",
          en: "I play · She plays — for facts and habits",
        },
        visual: "🟢",
        gradient: "from-emerald-500 via-green-400 to-lime-300",
      },
      {
        title: { ar: "Past Simple", fr: "Passé simple", en: "Past Simple" },
        caption: {
          ar: "I played · She went — لما حدث وانتهى",
          fr: "I played · She went — pour ce qui est terminé",
          en: "I played · She went — for finished actions",
        },
        visual: "🟠",
        gradient: "from-orange-500 via-amber-400 to-yellow-300",
      },
      {
        title: { ar: "Future", fr: "Futur", en: "Future" },
        caption: {
          ar: "I will play · I am going to play — للمستقبل",
          fr: "I will play · I am going to play — pour le futur",
          en: "I will play · I am going to play — for the future",
        },
        visual: "🔵",
        gradient: "from-blue-500 via-indigo-400 to-violet-300",
      },
    ],
    quiz: [
      {
        q: { ar: "I ___ to school yesterday.", fr: "I ___ to school yesterday.", en: "I ___ to school yesterday." },
        options: [
          { ar: "go", fr: "go", en: "go" },
          { ar: "went", fr: "went", en: "went" },
          { ar: "going", fr: "going", en: "going" },
          { ar: "gone", fr: "gone", en: "gone" },
          { ar: "gone", fr: "gone", en: "gone" },
        ],
        answer: 1,
      },
      {
        q: { ar: "She ___ a book now.", fr: "She ___ a book now.", en: "She ___ a book now." },
        options: [
          { ar: "read", fr: "read", en: "read" },
          { ar: "reads", fr: "reads", en: "reads" },
          { ar: "is reading", fr: "is reading", en: "is reading" },
          { ar: "reading", fr: "reading", en: "reading" },
        ],
        answer: 2,
      },
    ],
  },
  {
    id: "solar-system",
    title: { ar: "النظام الشمسي", fr: "Le système solaire", en: "Solar System" },
    description: {
      ar: "كواكب مجموعتنا الشمسية بإيجاز",
      fr: "Les planètes de notre système",
      en: "The planets of our system",
    },
    subject: "science",
    level: "primary",
    grade: 1,
    duration: 4,
    emoji: "🪐",
    gradient: "from-indigo-500 to-purple-400",
    segments: [
      {
        title: { ar: "الشمس", fr: "Le Soleil", en: "The Sun" },
        caption: {
          ar: "نجم في مركز نظامنا، يمنحنا الضوء والحرارة",
          fr: "Une étoile au centre, qui nous donne lumière et chaleur",
          en: "A star at the center giving us light and warmth",
        },
        visual: "☀️",
        gradient: "from-yellow-400 via-orange-400 to-red-400",
      },
      {
        title: { ar: "8 كواكب", fr: "8 planètes", en: "8 planets" },
        caption: {
          ar: "عطارد، الزهرة، الأرض، المريخ، المشتري، زحل، أورانوس، نبتون",
          fr: "Mercure, Vénus, Terre, Mars, Jupiter, Saturne, Uranus, Neptune",
          en: "Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune",
        },
        visual: "🪐",
        gradient: "from-indigo-600 via-purple-500 to-fuchsia-400",
      },
      {
        title: { ar: "الأكبر", fr: "La plus grande", en: "The biggest" },
        caption: {
          ar: "المشتري هو الكوكب العملاق في مجموعتنا",
          fr: "Jupiter est la planète géante de notre système",
          en: "Jupiter is the giant planet of our system",
        },
        visual: "🟠",
        gradient: "from-orange-500 via-amber-400 to-rose-400",
      },
    ],
    quiz: [
      {
        q: { ar: "كم عدد الكواكب؟", fr: "Combien de planètes ?", en: "How many planets?" },
        options: [
          { ar: "7", fr: "7", en: "7" },
          { ar: "8", fr: "8", en: "8" },
          { ar: "9", fr: "9", en: "9" },
          { ar: "10", fr: "10", en: "10" },
        ],
        answer: 1,
      },
      {
        q: { ar: "أكبر كوكب؟", fr: "Plus grande planète ?", en: "Largest planet?" },
        options: [
          { ar: "الأرض", fr: "Terre", en: "Earth" },
          { ar: "المشتري", fr: "Jupiter", en: "Jupiter" },
          { ar: "زحل", fr: "Saturne", en: "Saturn" },
          { ar: "المريخ", fr: "Mars", en: "Mars" },
        ],
        answer: 1,
      },
    ],
  },
];

export const SUBJECT_COLORS: Record<Subject, string> = {
  math: "bg-[var(--subject-math)] text-white",
  french: "bg-[var(--subject-french)] text-white",
  arabic: "bg-[var(--subject-arabic)] text-white",
  english: "bg-[var(--subject-english)] text-white",
  science: "bg-[var(--subject-science)] text-white",
  history: "bg-[var(--subject-history)] text-white",
};

export const GRADIENTS: { label: string; value: string }[] = [
  { label: "Sky", value: "from-blue-400 to-cyan-300" },
  { label: "Mint", value: "from-emerald-400 to-teal-300" },
  { label: "Sunset", value: "from-rose-400 to-orange-300" },
  { label: "Indigo", value: "from-indigo-500 to-purple-400" },
  { label: "Amber", value: "from-amber-500 to-orange-400" },
  { label: "Violet", value: "from-violet-400 to-purple-300" },
  { label: "Forest", value: "from-green-400 to-emerald-300" },
  { label: "Ocean", value: "from-blue-500 to-indigo-400" },
];
