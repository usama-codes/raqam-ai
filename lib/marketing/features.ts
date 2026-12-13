// lib/marketing/features.ts — Public feature catalogue.
//
// Single source for the landing-page feature carousel and the per-feature
// pages under /features/[slug]. Every claim here must describe something the
// shipped app actually does (AGENTS.md P2/P5: no overselling, no invented
// numbers). Copy is bilingual because the marketing surface is public and has
// no Convex user (and so no LanguageProvider) to read a preference from.

export type MarketingLang = "ur" | "en";

export type FeatureIconName =
  | "message"
  | "mic"
  | "phone"
  | "receipt"
  | "upload"
  | "wallet"
  | "target"
  | "chart"
  | "calculator"
  | "bell"
  | "book"
  | "shield"
  | "keyboard";

export interface FeatureCopy {
  /** Short card title */
  title: string;
  /** One-line hook shown on the card */
  tagline: string;
  /** Paragraph at the top of the feature page */
  summary: string;
  /** What it does, 3–4 concrete points */
  points: string[];
  /** A short sample exchange (illustrative; labelled as an example in UI) */
  example: { user: string; raqam: string };
  /** How to use it, in order */
  steps: string[];
}

export interface Feature {
  slug: string;
  icon: FeatureIconName;
  /** Accent used for the card icon tile; all pass 4.5:1 on white for text */
  accent: string;
  /** Soft tint behind the icon */
  tint: string;
  ur: FeatureCopy;
  en: FeatureCopy;
}

export const FEATURES: readonly Feature[] = [
  {
    slug: "assistant",
    icon: "message",
    accent: "#0F5132",
    tint: "#E6EFE9",
    ur: {
      title: "اردو میں مالی گفتگو",
      tagline: "اپنے پیسوں کے بارے میں ویسے ہی پوچھیں جیسے کسی دوست سے",
      summary:
        "رقم کا معاون آپ کے سوال اردو، انگریزی یا رومن اردو میں سمجھتا ہے اور جواب آپ کے اپنے لین دین، بجٹ اور اہداف دیکھ کر دیتا ہے۔",
      points: [
        "اردو، انگریزی اور رومن اردو، تینوں میں سوال پوچھیں",
        "جواب آپ کے محفوظ ڈیٹا سے آتا ہے، اندازوں سے نہیں",
        "ڈیٹا کم ہو تو صاف بتا دیتا ہے کہ ابھی اندازہ نہیں لگایا جا سکتا",
        "پچھلی گفتگو محفوظ رہتی ہے، جب چاہیں دوبارہ کھولیں",
      ],
      example: {
        user: "اس مہینے کھانے پر کتنا خرچ ہوا؟",
        raqam: "آپ کے لین دین کے مطابق اس مہینے کھانے پر Rs. 8,400 خرچ ہوئے، جو پچھلے مہینے سے کچھ کم ہے۔",
      },
      steps: [
        "سائیڈ بار سے «معاون» کھولیں",
        "اپنا سوال لکھیں اور Enter دبائیں",
        "جواب پڑھیں یا «سنیں» بٹن سے آواز میں سنیں",
      ],
    },
    en: {
      title: "Money chat in Urdu",
      tagline: "Ask about your money the way you'd ask a friend",
      summary:
        "Raqam's assistant understands questions in Urdu, English or Roman Urdu and answers from your own transactions, budgets and goals.",
      points: [
        "Ask in Urdu, English or Roman Urdu",
        "Answers come from your saved data, not guesses",
        "When there isn't enough data, it says so plainly",
        "Past conversations are saved so you can pick them up again",
      ],
      example: {
        user: "How much did I spend on food this month?",
        raqam: "According to your transactions you spent Rs. 8,400 on food this month, a little less than last month.",
      },
      steps: [
        "Open “Assistant” from the sidebar",
        "Type your question and press Enter",
        "Read the reply, or press “Listen” to hear it",
      ],
    },
  },
  {
    slug: "voice",
    icon: "mic",
    accent: "#31518F",
    tint: "#EDF1FA",
    ur: {
      title: "بول کر پوچھیں",
      tagline: "لکھنا مشکل ہو تو مائیک دبائیں اور اردو میں بولیں",
      summary:
        "مائیک بٹن دبا کر اپنی بات اردو میں کہیں۔ رقم پہلے آپ کو لکھا ہوا متن دکھاتا ہے تاکہ آپ دیکھ لیں کہ بات صحیح سمجھی گئی، پھر جواب دیتا ہے۔",
      points: [
        "اردو اور ملی جلی اردو انگریزی آواز سمجھتا ہے",
        "بھیجنے سے پہلے لکھا ہوا متن آپ کے سامنے آتا ہے",
        "آواز سے بتایا گیا خرچ بھی تصدیق کارڈ سے ہو کر محفوظ ہوتا ہے",
        "جواب بھی آواز میں سن سکتے ہیں، خاتون یا مرد کی آواز میں",
      ],
      example: {
        user: "«آج پانچ سو روپے کا پیٹرول ڈلوایا»",
        raqam: "میں نے سمجھا: خرچ Rs. 500، زمرہ: ٹرانسپورٹ، تاریخ: آج۔ کیا محفوظ کر دوں؟",
      },
      steps: [
        "معاون میں مائیک بٹن دبائیں",
        "اپنی بات بولیں، پھر روک دیں",
        "لکھا ہوا متن دیکھیں اور بھیج دیں",
      ],
    },
    en: {
      title: "Ask by voice",
      tagline: "When typing is hard, hold the mic and speak Urdu",
      summary:
        "Press the mic and say it in Urdu. Raqam first shows you the transcript so you can check it heard you right, then replies.",
      points: [
        "Understands Urdu and mixed Urdu–English speech",
        "You see the transcript before anything is sent",
        "Expenses you speak still go through a confirmation card",
        "Replies can be read aloud in a female or male voice",
      ],
      example: {
        user: "“Aaj paanch sau ka petrol dalwaya”",
        raqam: "I understood: expense Rs. 500, category: transport, date: today. Shall I save it?",
      },
      steps: [
        "Press the mic button in the assistant",
        "Say what you want, then stop",
        "Check the transcript and send it",
      ],
    },
  },
  {
    slug: "call",
    icon: "phone",
    accent: "#0B3B26",
    tint: "#FDF3D8",
    ur: {
      title: "رقم کو کال کریں",
      tagline: "ہاتھ خالی نہ ہوں تو بس بات کریں، رقم بول کر جواب دے گا",
      summary:
        "کال موڈ میں رقم سے فون کی طرح بات کریں۔ آپ بولتے ہیں، رقم سنتا ہے اور اردو میں بول کر جواب دیتا ہے، بغیر اسکرین دیکھے۔",
      points: [
        "مسلسل آواز میں گفتگو، بار بار بٹن دبانے کی ضرورت نہیں",
        "رقم کے جواب قدرتی اردو آواز میں",
        "رقمیں اور انگریزی اصطلاحات صاف انداز میں بولی جاتی ہیں",
        "کال ختم کریں تو پوری گفتگو چیٹ میں محفوظ رہتی ہے",
      ],
      example: {
        user: "«میرا بجٹ کیسا جا رہا ہے؟»",
        raqam: "«کھانے کا بجٹ اسی فیصد استعمال ہو چکا ہے، باقی سب ٹھیک ہیں۔»",
      },
      steps: [
        "معاون میں «کال» بٹن دبائیں",
        "مائیک کی اجازت دیں اور بولنا شروع کریں",
        "بات ختم ہو تو کال بند کر دیں",
      ],
    },
    en: {
      title: "Call Raqam",
      tagline: "Hands busy? Just talk, and Raqam talks back",
      summary:
        "Call mode lets you talk to Raqam like a phone call. You speak, Raqam listens and answers out loud in Urdu, no screen needed.",
      points: [
        "Continuous voice conversation, no button for every turn",
        "Replies in a natural Urdu voice",
        "Amounts and English terms are spoken clearly",
        "When you hang up, the conversation is saved in chat",
      ],
      example: {
        user: "“How is my budget going?”",
        raqam: "“Your food budget is 80% used; everything else is on track.”",
      },
      steps: [
        "Press “Call” in the assistant",
        "Allow the microphone and start talking",
        "Hang up when you're done",
      ],
    },
  },
  {
    slug: "receipts",
    icon: "receipt",
    accent: "#6B3990",
    tint: "#F5EDF9",
    ur: {
      title: "رسید کی تصویر سے خرچ",
      tagline: "رسید کی تصویر لیں، رقم تفصیل خود پڑھ لے گا",
      summary:
        "دکان کی رسید کی تصویر اپ لوڈ کریں۔ رقم دکان کا نام، رقم اور تاریخ پڑھ کر ایک فارم میں بھرتا ہے، جسے آپ درست کر کے محفوظ کرتے ہیں۔",
      points: [
        "JPEG، PNG یا WebP تصویر قبول کرتا ہے",
        "دکان، رقم، تاریخ اور جہاں ممکن ہو اشیاء پڑھتا ہے",
        "ہر خانہ محفوظ کرنے سے پہلے قابل ترمیم ہوتا ہے",
        "تصویر صاف نہ ہو تو ہاتھ سے درج کرنے کا راستہ موجود ہے",
      ],
      example: {
        user: "[رسید کی تصویر]",
        raqam: "دکان: الفتح اسٹور، رقم: Rs. 2,350، تاریخ: آج۔ کچھ بدلنا ہو تو بدل دیں، پھر تصدیق کریں۔",
      },
      steps: [
        "معاون میں رسید کا بٹن دبائیں",
        "تصویر لیں یا فائل چنیں",
        "نکالی گئی تفصیل دیکھیں، درست کریں اور محفوظ کریں",
      ],
    },
    en: {
      title: "Expenses from a receipt",
      tagline: "Snap a receipt and Raqam reads the details",
      summary:
        "Upload a photo of a shop receipt. Raqam reads the shop name, amount and date into a form that you correct and then save.",
      points: [
        "Accepts JPEG, PNG or WebP photos",
        "Reads shop, amount, date and line items where legible",
        "Every field is editable before saving",
        "If the photo is unclear, you can enter it by hand",
      ],
      example: {
        user: "[photo of a receipt]",
        raqam: "Shop: Al-Fatah Store, amount: Rs. 2,350, date: today. Change anything you need, then confirm.",
      },
      steps: [
        "Press the receipt button in the assistant",
        "Take a photo or choose a file",
        "Review the details, correct them and save",
      ],
    },
  },
  {
    slug: "import",
    icon: "upload",
    accent: "#1B6B45",
    tint: "#E6EFE9",
    ur: {
      title: "بینک اسٹیٹمنٹ درآمد",
      tagline: "پورے مہینے کا حساب ایک فائل سے",
      summary:
        "اپنے بینک کی CSV اسٹیٹمنٹ اپ لوڈ کریں۔ رقم تاریخ، رقم اور تفصیل کے کالم خود پہچانتا ہے، زمرے تجویز کرتا ہے اور دہرائے گئے لین دین نشان زد کرتا ہے۔",
      points: [
        "تاریخ، رقم اور تفصیل کے کالم خود بخود پہچانتا ہے",
        "پہلے سے موجود لین دین کو دہرا ہونے کی نشاندہی کرتا ہے",
        "محفوظ کرنے سے پہلے پوری فہرست دیکھیں اور قطاریں ہٹائیں",
        "یا تو پوری منتخب فہرست محفوظ ہوتی ہے یا کچھ بھی نہیں",
      ],
      example: {
        user: "[statement.csv، 48 قطاریں]",
        raqam: "48 لین دین ملے، ان میں سے 3 پہلے سے موجود لگتے ہیں۔ دیکھ کر تصدیق کریں۔",
      },
      steps: [
        "«اسٹیٹمنٹ درآمد» صفحہ کھولیں",
        "اپنی CSV فائل چنیں",
        "جائزہ لیں، غیر ضروری قطاریں ہٹائیں اور تصدیق کریں",
      ],
    },
    en: {
      title: "Bank statement import",
      tagline: "A whole month of records from one file",
      summary:
        "Upload your bank's CSV statement. Raqam detects the date, amount and description columns, suggests categories and flags duplicates.",
      points: [
        "Auto-detects date, amount and description columns",
        "Flags transactions you've already recorded",
        "Review the full list and drop rows before saving",
        "Either the whole selected batch saves, or nothing does",
      ],
      example: {
        user: "[statement.csv, 48 rows]",
        raqam: "Found 48 transactions; 3 look like ones you already have. Review and confirm.",
      },
      steps: [
        "Open the “Import statement” page",
        "Choose your CSV file",
        "Review, untick rows you don't want, and confirm",
      ],
    },
  },
  {
    slug: "budgets",
    icon: "wallet",
    accent: "#C4622D",
    tint: "#FBEEE6",
    ur: {
      title: "ماہانہ بجٹ",
      tagline: "ہر زمرے کی حد مقرر کریں اور خرچ پر نظر رکھیں",
      summary:
        "ہر مہینے کے لیے کھانے، ٹرانسپورٹ، بلوں اور دوسرے زمروں کی حد طے کریں۔ رقم ہر نئے خرچ کے ساتھ بتاتا ہے کہ کتنا استعمال ہوا اور کتنا باقی ہے۔",
      points: [
        "ہر زمرے کی الگ حد، جب چاہیں بدلیں",
        "رنگوں سے واضح: سبز، پیلا، نارنجی اور سرخ",
        "اسی فیصد پر انتباہ اور سو فیصد پر الرٹ",
        "معاون پچھلے مہینوں کی بنیاد پر بجٹ تجویز کر سکتا ہے",
      ],
      example: {
        user: "مجھے کھانے کا بجٹ کتنا رکھنا چاہیے؟",
        raqam: "پچھلے تین مہینوں میں اوسط Rs. 7,200 خرچ ہوا۔ Rs. 6,000 کا بجٹ تقریباً 17٪ بچت دے گا۔ کیا لاگو کر دوں؟",
      },
      steps: [
        "«بجٹ» صفحہ کھولیں",
        "زمرے چنیں اور ہر ایک کی حد لکھیں",
        "خرچ درج کرتے رہیں، بجٹ خود اپ ڈیٹ ہوتا ہے",
      ],
    },
    en: {
      title: "Monthly budgets",
      tagline: "Set a limit per category and watch your spending",
      summary:
        "Set monthly limits for food, transport, bills and more. With every new expense Raqam shows how much is used and how much is left.",
      points: [
        "A separate limit per category, editable any time",
        "Clear colours: green, yellow, orange and red",
        "A warning at 80% and an alert at 100%",
        "The assistant can suggest budgets from past months",
      ],
      example: {
        user: "What should my food budget be?",
        raqam: "You averaged Rs. 7,200 over the last three months. A Rs. 6,000 budget would save about 17%. Apply it?",
      },
      steps: [
        "Open the “Budgets” page",
        "Pick categories and enter a limit for each",
        "Keep logging expenses; the budget updates itself",
      ],
    },
  },
  {
    slug: "goals",
    icon: "target",
    accent: "#0F5132",
    tint: "#FDF3D8",
    ur: {
      title: "بچت کے اہداف",
      tagline: "موٹر سائیکل، شادی یا ایمرجنسی فنڈ، ہدف بنائیں اور بڑھتا دیکھیں",
      summary:
        "کسی بھی چیز کے لیے بچت کا ہدف بنائیں، رقم اور آخری تاریخ طے کریں، اور ہر جمع کے ساتھ پیش رفت دیکھیں۔",
      points: [
        "نام، ہدف کی رقم اور اختیاری آخری تاریخ",
        "ہر جمع کے ساتھ پیش رفت کی پٹی آگے بڑھتی ہے",
        "معاون بتا سکتا ہے کہ موجودہ رفتار سے ہدف کب پورا ہوگا",
        "ڈیش بورڈ پر سب اہداف ایک نظر میں",
      ],
      example: {
        user: "موٹر سائیکل کا ہدف کب تک پورا ہوگا؟",
        raqam: "اگر آپ ہر مہینے Rs. 10,000 جمع کرتے رہیں تو باقی Rs. 60,000 تقریباً 6 مہینے میں پورے ہوں گے۔",
      },
      steps: [
        "«اہداف» صفحہ کھولیں اور نیا ہدف بنائیں",
        "ہدف کی رقم اور تاریخ لکھیں",
        "جب بچت کریں تو رقم جمع کریں",
      ],
    },
    en: {
      title: "Savings goals",
      tagline: "A bike, a wedding or an emergency fund: set it and watch it grow",
      summary:
        "Create a savings goal for anything, set an amount and an optional deadline, and see progress with every contribution.",
      points: [
        "Name, target amount and optional deadline",
        "The progress bar moves with each contribution",
        "The assistant can estimate when you'll reach it at your current pace",
        "All goals at a glance on the dashboard",
      ],
      example: {
        user: "When will my bike goal be done?",
        raqam: "If you keep adding Rs. 10,000 a month, the remaining Rs. 60,000 takes about 6 months.",
      },
      steps: [
        "Open “Goals” and create a new goal",
        "Enter the target amount and date",
        "Add money to it whenever you save",
      ],
    },
  },
  {
    slug: "dashboard",
    icon: "chart",
    accent: "#14231B",
    tint: "#F1EEE4",
    ur: {
      title: "ایک نظر میں پورا حساب",
      tagline: "آمدنی، خرچ، بچت اور رجحان، سب ایک صفحے پر",
      summary:
        "ڈیش بورڈ آپ کے اصل لین دین سے بنتا ہے: اس مہینے کی آمدنی اور خرچ، بچت کی شرح، زمرہ وار خرچ، چھ مہینے کا رجحان اور آنے والے بل۔",
      points: [
        "اس مہینے کی آمدنی، خرچ اور بچت",
        "زمرہ وار خرچ اور بجٹ کا استعمال",
        "چھ مہینوں کا خرچ کا رجحان",
        "آنے والے بل اور اہداف کی پیش رفت",
      ],
      example: {
        user: "[ڈیش بورڈ کھولا]",
        raqam: "اس مہینے بچت: Rs. 12,500 · آمدنی کا 18٪ بچا",
      },
      steps: [
        "لاگ اِن کریں، ڈیش بورڈ پہلا صفحہ ہے",
        "کسی بھی کارڈ سے تفصیل والے صفحے پر جائیں",
        "سب سے اوپر سے سیدھا رقم سے سوال پوچھیں",
      ],
    },
    en: {
      title: "Everything at a glance",
      tagline: "Income, spending, savings and trends on one page",
      summary:
        "The dashboard is built from your real transactions: this month's income and spending, savings rate, spending by category, a six-month trend and upcoming bills.",
      points: [
        "This month's income, spending and savings",
        "Spending by category and budget usage",
        "A six-month spending trend",
        "Upcoming bills and goal progress",
      ],
      example: {
        user: "[opens the dashboard]",
        raqam: "Saved this month: Rs. 12,500 · 18% of income kept",
      },
      steps: [
        "Sign in; the dashboard is the first page",
        "Jump from any card to its detail page",
        "Ask Raqam a question straight from the top",
      ],
    },
  },
  {
    slug: "afford",
    icon: "calculator",
    accent: "#31518F",
    tint: "#EDF1FA",
    ur: {
      title: "کیا میں یہ خرید سکتا ہوں؟",
      tagline: "بڑا خرچ کرنے سے پہلے حساب لگوا لیں",
      summary:
        "رقم آپ کی آمدنی، طے شدہ اخراجات، بجٹ اور اہداف کو ملا کر بتاتا ہے کہ کوئی خرچ اس مہینے ممکن ہے یا نہیں۔ حساب کوڈ کرتا ہے، اندازہ AI نہیں لگاتا۔",
      points: [
        "مہینے کے آخر تک خرچ کا اندازہ",
        "«اگر کھانے کا خرچ 30٪ کم کروں تو؟» جیسے سوالات",
        "غیر یقینی صورتحال صاف بتائی جاتی ہے",
        "ہر عدد آپ کے اپنے لین دین سے",
      ],
      example: {
        user: "کیا میں اس مہینے Rs. 15,000 کا فون لے سکتا ہوں؟",
        raqam: "موجودہ رفتار سے مہینے کے آخر میں تقریباً Rs. 9,000 بچیں گے، اس لیے پورا فون اس مہینے مشکل ہے۔ اگلے مہینے تک انتظار بہتر رہے گا۔",
      },
      steps: [
        "معاون میں اپنا سوال پوچھیں",
        "رقم آپ کا ڈیٹا دیکھ کر حساب لگاتا ہے",
        "جواب کے ساتھ وجہ اور اندازے کی حد بھی دیکھیں",
      ],
    },
    en: {
      title: "Can I afford this?",
      tagline: "Run the numbers before a big purchase",
      summary:
        "Raqam combines your income, committed expenses, budgets and goals to tell you whether a purchase fits this month. Code does the arithmetic; the AI doesn't guess it.",
      points: [
        "End-of-month spending projection",
        "What-if questions like “what if I cut food by 30%?”",
        "Uncertainty is stated plainly",
        "Every figure comes from your own transactions",
      ],
      example: {
        user: "Can I buy a Rs. 15,000 phone this month?",
        raqam: "At your current pace about Rs. 9,000 will be left at month end, so the full phone is a stretch this month. Waiting until next month is safer.",
      },
      steps: [
        "Ask your question in the assistant",
        "Raqam calculates from your data",
        "See the reasoning and how certain the estimate is",
      ],
    },
  },
  {
    slug: "alerts",
    icon: "bell",
    accent: "#B3261E",
    tint: "#F6E6E4",
    ur: {
      title: "بروقت انتباہ",
      tagline: "بجٹ ختم ہونے سے پہلے اور غیر معمولی خرچ پر خبردار",
      summary:
        "رقم آپ کے خرچ پر نظر رکھتا ہے اور ضرورت کے وقت بتاتا ہے: بجٹ کی حد قریب ہو، کسی زمرے میں خرچ معمول سے بہت زیادہ ہو، یا کوئی بل آنے والا ہو۔",
      points: [
        "بجٹ 80٪ اور 100٪ پر انتباہ",
        "تین مہینے کی اوسط سے 30٪ زیادہ خرچ پر نشاندہی",
        "آنے والے بلوں کی یاد دہانی",
        "ترتیبات سے ای میل یا SMS پر بھی منگوائیں، یا بند کر دیں",
      ],
      example: {
        user: "[نیا خرچ درج ہوا]",
        raqam: "کھانے کا بجٹ 82٪ استعمال ہو چکا ہے۔ مہینے میں 9 دن باقی ہیں۔",
      },
      steps: [
        "بجٹ بنائیں اور خرچ درج کرتے رہیں",
        "انتباہ ڈیش بورڈ اور معاون میں نظر آئیں گے",
        "«ترتیبات» میں طے کریں کہ کون سے انتباہ چاہئیں",
      ],
    },
    en: {
      title: "Timely alerts",
      tagline: "A heads-up before a budget runs out and on unusual spending",
      summary:
        "Raqam watches your spending and speaks up when it matters: a budget nearing its limit, a category far above normal, or a bill coming due.",
      points: [
        "Budget warnings at 80% and 100%",
        "Flags spending 30% above your three-month average",
        "Reminders for upcoming bills",
        "Get them by email or SMS too, or turn them off, in Settings",
      ],
      example: {
        user: "[a new expense is logged]",
        raqam: "Your food budget is 82% used, with 9 days left in the month.",
      },
      steps: [
        "Create a budget and keep logging expenses",
        "Alerts appear on the dashboard and in the assistant",
        "Choose which alerts you want in Settings",
      ],
    },
  },
  {
    slug: "literacy",
    icon: "book",
    accent: "#6B5B2E",
    tint: "#FDF3D8",
    ur: {
      title: "مالی باتیں آسان زبان میں",
      tagline: "مہنگائی، کمیٹی، سود اور زکوٰۃ، روزمرہ مثالوں سے",
      summary:
        "مالیات کی مشکل اصطلاحات کا مطلب پوچھیں۔ رقم انہیں سادہ اردو اور پاکستانی زندگی کی مثالوں سے سمجھاتا ہے، اور جہاں انگریزی لفظ عام ہو وہ ساتھ لکھ دیتا ہے۔",
      points: [
        "مہنگائی، سود، منافع، کمیٹی اور زکوٰۃ کے مالی پہلو",
        "JazzCash، Easypaisa، Raast اور بینک اکاؤنٹ کی بنیادی باتیں",
        "انگریزی اصطلاح کے ساتھ اردو وضاحت",
        "یہ تعلیم ہے، پیشہ ورانہ سرمایہ کاری کا مشورہ نہیں",
      ],
      example: {
        user: "مہنگائی کیا ہوتی ہے؟",
        raqam: "جب چیزوں کی قیمتیں وقت کے ساتھ بڑھتی ہیں تو اسے مہنگائی کہتے ہیں۔ جیسے پچھلے سال جو آٹا Rs. 100 کا تھا وہ اب زیادہ کا ہے، یعنی آپ کے سو روپے کی طاقت کم ہو گئی۔",
      },
      steps: [
        "معاون کھولیں",
        "کسی بھی مالی اصطلاح کا مطلب پوچھیں",
        "مثال یا مزید وضاحت مانگیں",
      ],
    },
    en: {
      title: "Money ideas made simple",
      tagline: "Inflation, committees, interest and zakat, with everyday examples",
      summary:
        "Ask what a financial term means. Raqam explains it in plain Urdu with examples from Pakistani life, keeping the common English word alongside.",
      points: [
        "Inflation, interest, profit, committees and the financial side of zakat",
        "Basics of JazzCash, Easypaisa, Raast and bank accounts",
        "Urdu explanations next to the English term",
        "Education, not professional investment advice",
      ],
      example: {
        user: "What is inflation?",
        raqam: "Inflation is prices rising over time. Flour that cost Rs. 100 last year costs more now, so your hundred rupees buys less.",
      },
      steps: [
        "Open the assistant",
        "Ask what any money term means",
        "Ask for an example or more detail",
      ],
    },
  },
  {
    slug: "confirm",
    icon: "shield",
    accent: "#0F5132",
    tint: "#E6EFE9",
    ur: {
      title: "آپ کی تصدیق کے بغیر کچھ نہیں",
      tagline: "رقم پہلے دکھاتا ہے، آپ ہاں کہیں تو محفوظ کرتا ہے",
      summary:
        "جب بھی رقم کوئی لین دین، بجٹ یا ہدف بنانا یا بدلنا چاہے، وہ پہلے ایک تصدیقی کارڈ دکھاتا ہے۔ آپ تصدیق کریں تو ہی تبدیلی ہوتی ہے۔ رقم کبھی پیسے منتقل یا ادائیگی نہیں کرتا۔",
      points: [
        "ہر تبدیلی سے پہلے تصدیق، ترمیم یا منسوخی کا کارڈ",
        "ایک وقت میں ایک کام، ہر ایک کی الگ تصدیق",
        "پیسے بھیجنا یا ادائیگی کرنا رقم کے بس میں ہی نہیں",
        "آپ کا ڈیٹا صرف آپ کو نظر آتا ہے",
      ],
      example: {
        user: "500 روپے پیٹرول کا خرچ ڈال دو",
        raqam: "یہ خرچ محفوظ کرنا ہے؟ Rs. 500 · ٹرانسپورٹ · آج  [تصدیق] [ترمیم] [منسوخ]",
      },
      steps: [
        "معاون سے کوئی کام کہیں",
        "تصدیقی کارڈ میں تفصیل دیکھیں",
        "تصدیق، ترمیم یا منسوخ کریں",
      ],
    },
    en: {
      title: "Nothing changes without you",
      tagline: "Raqam shows you first and saves only when you say yes",
      summary:
        "Whenever Raqam wants to create or change a transaction, budget or goal, it shows a confirmation card first. Nothing changes until you confirm. Raqam never moves money or makes payments.",
      points: [
        "A confirm / edit / cancel card before every change",
        "One action at a time, each confirmed on its own",
        "Sending money or paying is simply not something Raqam can do",
        "Your data is visible only to you",
      ],
      example: {
        user: "Add a 500 rupee petrol expense",
        raqam: "Save this expense? Rs. 500 · Transport · Today  [Confirm] [Edit] [Cancel]",
      },
      steps: [
        "Ask the assistant to do something",
        "Check the details on the confirmation card",
        "Confirm, edit or cancel",
      ],
    },
  },
  {
    slug: "keyboard",
    icon: "keyboard",
    accent: "#14231B",
    tint: "#F1EEE4",
    ur: {
      title: "کی بورڈ سے مکمل کنٹرول",
      tagline: "ماؤس کے بغیر بھی ہر صفحہ اور ہر کام",
      summary:
        "رقم کی ہر سہولت کی بورڈ سے استعمال ہو سکتی ہے۔ Ctrl+K سے کمانڈ پیلیٹ کھولیں، شارٹ کٹس سے صفحے بدلیں، اور ? دبا کر سب شارٹ کٹس کی فہرست دیکھیں۔",
      points: [
        "Ctrl+K (یا ⌘K): کمانڈ پیلیٹ، کسی بھی صفحے یا کام تک پہنچیں",
        "G کے بعد D، A، T، B: ڈیش بورڈ، معاون، لین دین، بجٹ",
        "N: نیا لین دین · /: معاون سے سوال",
        "واضح فوکس رِنگ اور «مواد پر جائیں» لنک",
      ],
      example: {
        user: "[Ctrl+K دبایا، «بجٹ» لکھا، Enter]",
        raqam: "بجٹ کا صفحہ کھل گیا",
      },
      steps: [
        "کسی بھی صفحے پر ? دبائیں",
        "شارٹ کٹس کی فہرست دیکھیں",
        "Ctrl+K سے کچھ بھی تلاش کریں",
      ],
    },
    en: {
      title: "Full keyboard control",
      tagline: "Every page and action, no mouse needed",
      summary:
        "Everything in Raqam works from the keyboard. Open the command palette with Ctrl+K, jump between pages with shortcuts, and press ? to see them all.",
      points: [
        "Ctrl+K (or ⌘K): command palette to reach any page or action",
        "G then D, A, T, B: dashboard, assistant, transactions, budgets",
        "N: new transaction · /: ask the assistant",
        "Clear focus rings and a “Skip to content” link",
      ],
      example: {
        user: "[presses Ctrl+K, types “budgets”, Enter]",
        raqam: "The budgets page opens",
      },
      steps: [
        "Press ? on any page",
        "See the list of shortcuts",
        "Use Ctrl+K to find anything",
      ],
    },
  },
];

export function getFeature(slug: string): Feature | undefined {
  return FEATURES.find((f) => f.slug === slug);
}

/** Previous and next features, wrapping around, for in-page navigation. */
export function getAdjacentFeatures(slug: string): {
  prev: Feature;
  next: Feature;
} | null {
  const i = FEATURES.findIndex((f) => f.slug === slug);
  if (i === -1) return null;
  const n = FEATURES.length;
  return { prev: FEATURES[(i - 1 + n) % n], next: FEATURES[(i + 1) % n] };
}

export function parseMarketingLang(value: unknown): MarketingLang {
  return value === "en" ? "en" : "ur";
}

/** Append ?lang=en for English; Urdu is the default and needs no param. */
export function withLang(href: string, lang: MarketingLang): string {
  if (lang === "ur") return href;
  const [path, hash] = href.split("#");
  const sep = path.includes("?") ? "&" : "?";
  return `${path}${sep}lang=en${hash ? `#${hash}` : ""}`;
}
