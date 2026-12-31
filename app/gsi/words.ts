/** The words on the map. Ordinary dictionary words, not papers. */

/** "Research" in some of the languages used in each area of world.json. */
export const RESEARCH: Record<string, string[]> = {
  arabic: ["بحث"],
  coast: ["Ìwádìí", "Bincike", "Nchọcha"],
  sahel: ["Recherche", "Bincike"],
  congo: ["Recherche", "Utafiti"],
  horn: ["ምርምር"],
  somali: ["Cilmi-baaris"],
  swahili: ["Utafiti"],
  south: ["Ucwaningo"],
  middle: ["Tsvakurudzo", "Research"],
  lusophone: ["Investigação"],
  malagasy: ["Fikarohana"],
  brazil: ["Pesquisa"],
  spanish: ["Investigación"],
  english: ["Research"],
  turkish: ["Araştırma"],
  persian: ["پژوهش"],
  steppe: ["Зерттеу", "Tadqiqot"],
  mongolia: ["Судалгаа"],
  urdu: ["تحقیق"],
  india: ["अनुसंधान"],
  bengal: ["গবেষণা"],
  china: ["研究"],
  korea: ["연구"],
  mekong: ["Nghiên cứu", "การวิจัย", "သုတေသန"],
  malay: ["Penelitian", "Penyelidikan"],
  philippines: ["Pananaliksik"],
};

/** The search: three words in twelve languages. `at` moves the label off its place, in map units. */
export const LANGS = [
  { code: "zu", name: "isiZulu", at: [-120, -50], words: ["impilo", "amanzi", "isikole"] },
  { code: "sw", name: "Kiswahili", at: [-150, -40], words: ["afya", "maji", "shule"] },
  { code: "es", name: "Español", at: [150, 0], words: ["salud", "agua", "escuela"] },
  { code: "pt", name: "Português", at: [150, 30], words: ["saúde", "água", "escola"] },
  { code: "ig", name: "Igbo", at: [165, -190], words: ["ahụike", "mmiri", "ụlọ akwụkwọ"] },
  { code: "yo", name: "Yorùbá", at: [215, -112], words: ["ìlera", "omi", "ilé-ìwé"] },
  { code: "fr", name: "Français", at: [195, -20], words: ["santé", "eau", "école"] },
  { code: "ha", name: "Hausa", at: [250, 32], words: ["lafiya", "ruwa", "makaranta"] },
  { code: "am", name: "አማርኛ", at: [-140, -20], words: ["ጤና", "ውሃ", "ትምህርት ቤት"] },
  { code: "ar", name: "العربية", at: [30, 60], words: ["صحة", "ماء", "مدرسة"] },
  { code: "hi", name: "हिन्दी", at: [30, 70], words: ["स्वास्थ्य", "पानी", "विद्यालय"] },
  { code: "bn", name: "বাংলা", at: [-140, 10], words: ["স্বাস্থ্য", "পানি", "বিদ্যালয়"] },
];
export const TOPICS = ["health", "water", "school"];
