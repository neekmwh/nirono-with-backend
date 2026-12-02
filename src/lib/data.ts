// Mock data for the MVP. Shapes mirror the planned domain model so a real backend can replace it.
export type ProjectStatus = "funding" | "construction" | "operating" | "completed";
export const projectStatusLabel: Record<ProjectStatus, string> = {
  funding: "در حال تأمین مالی",
  construction: "در حال ساخت",
  operating: "در حال بهره‌برداری",
  completed: "پایان‌یافته",
};

export type ExitPolicy = { allowed: boolean; minMonths: number; penaltyPct: number; note: string };

export type Project = {
  id: string;
  name: string;
  province: string;
  city: string;
  capacityMw: number;
  target: number; // toman
  raised: number;
  minInvest: number;
  maxInvest: number;
  durationMonths: number;
  contractReturn: number; // % annual
  estReturn: number;
  status: ProjectStatus;
  investors: number;
  createdAt: number;
  image: string;
  summary: string;
  equipment: string[];
  permits: string[];
  exit: ExitPolicy;
};

const img = (q: string) => `https://images.unsplash.com/${q}?auto=format&fit=crop&w=1200&q=70`;
const IMGS = [
  img("photo-1509391366360-2e959784a276"),
  img("photo-1508514177221-188b1cf16e9d"),
  img("photo-1497440001374-f26997328c1b"),
  img("photo-1559302504-64aae6ca6b6d"),
  img("photo-1613665813446-82a78c468a1d"),
  img("photo-1594818379496-da1e345b0ded"),
  img("photo-1545208942-e1c9c916524b"),
  img("photo-1624397640148-949b1732bb0a"),
];

export const projects: Project[] = [
  { id: "kerman-1", name: "نیروگاه خورشیدی رفسنجان ۱", province: "کرمان", city: "رفسنجان", capacityMw: 10, target: 450_000_000_000, raised: 382_000_000_000, minInvest: 10_000_000, maxInvest: 5_000_000_000, durationMonths: 36, contractReturn: 32, estReturn: 36, status: "funding", investors: 1840, createdAt: 8, image: IMGS[0]!, summary: "نیروگاه ۱۰ مگاواتی متصل به شبکه در زمین ۲۰ هکتاری با تابش سالانه بالا و قرارداد خرید تضمینی برق.", equipment: ["پنل مونوکریستال ۵۵۰ وات", "اینورتر رشته‌ای ۱۰۰ کیلووات", "سازه ثابت گالوانیزه"], permits: ["مجوز ساتبا", "موافقت اصولی توانیر", "سند زمین"], exit: { allowed: true, minMonths: 6, penaltyPct: 4, note: "پس از ۶ ماه با کسر ۴٪ از سود محقق‌شده" } },
  { id: "yazd-2", name: "مزرعه خورشیدی اردکان", province: "یزد", city: "اردکان", capacityMw: 7, target: 300_000_000_000, raised: 300_000_000_000, minInvest: 20_000_000, maxInvest: 3_000_000_000, durationMonths: 48, contractReturn: 30, estReturn: 34, status: "construction", investors: 2210, createdAt: 30, image: IMGS[1]!, summary: "پروژه ۷ مگاواتی در منطقه کویری اردکان؛ تأمین مالی تکمیل و عملیات ساخت آغاز شده است.", equipment: ["پنل دوطرفه ۵۸۰ وات", "اینورتر مرکزی", "ردیاب تک‌محوره"], permits: ["مجوز ساتبا", "پروانه احداث"], exit: { allowed: false, minMonths: 0, penaltyPct: 0, note: "طبق قرارداد، خروج تا پایان دوره ساخت ممکن نیست" } },
  { id: "isfahan-3", name: "سقف خورشیدی شهرک صنعتی مورچه‌خورت", province: "اصفهان", city: "مورچه‌خورت", capacityMw: 2.5, target: 110_000_000_000, raised: 61_000_000_000, minInvest: 5_000_000, maxInvest: 1_000_000_000, durationMonths: 24, contractReturn: 28, estReturn: 31, status: "funding", investors: 640, createdAt: 3, image: IMGS[2]!, summary: "نصب پنل روی سقف ۱۲ سوله صنعتی و فروش برق به واحدهای تولیدی شهرک.", equipment: ["پنل ۵۵۰ وات", "اینورتر ۵۰ کیلووات", "سازه سقفی آلومینیومی"], permits: ["قرارداد اجاره سقف", "مجوز شرکت توزیع"], exit: { allowed: true, minMonths: 3, penaltyPct: 6, note: "پس از ۳ ماه با کسر ۶٪ از سود" } },
  { id: "fars-4", name: "نیروگاه خورشیدی مرودشت", province: "فارس", city: "مرودشت", capacityMw: 5, target: 220_000_000_000, raised: 198_000_000_000, minInvest: 10_000_000, maxInvest: 2_000_000_000, durationMonths: 36, contractReturn: 31, estReturn: 35, status: "funding", investors: 1320, createdAt: 12, image: IMGS[3]!, summary: "نیروگاه ۵ مگاواتی نزدیک پست ۶۳ کیلوولت با هزینه اتصال پایین.", equipment: ["پنل مونوکریستال", "اینورتر رشته‌ای", "سازه ثابت"], permits: ["مجوز ساتبا", "سند زمین"], exit: { allowed: true, minMonths: 12, penaltyPct: 3, note: "پس از ۱۲ ماه با کسر ۳٪" } },
  { id: "semnan-5", name: "نیروگاه گرمسار", province: "سمنان", city: "گرمسار", capacityMw: 3, target: 130_000_000_000, raised: 130_000_000_000, minInvest: 10_000_000, maxInvest: 1_500_000_000, durationMonths: 30, contractReturn: 29, estReturn: 33, status: "operating", investors: 980, createdAt: 120, image: IMGS[4]!, summary: "نیروگاه در حال بهره‌برداری با تولید پایدار و پرداخت ماهانه سود.", equipment: ["پنل ۴۵۰ وات", "اینورتر ۶۰ کیلووات"], permits: ["پروانه بهره‌برداری"], exit: { allowed: true, minMonths: 6, penaltyPct: 2, note: "در بازار ثانویه آتی؛ فعلاً با کسر ۲٪" } },
  { id: "khorasan-6", name: "نیروگاه خورشیدی تربت حیدریه", province: "خراسان رضوی", city: "تربت حیدریه", capacityMw: 8, target: 360_000_000_000, raised: 90_000_000_000, minInvest: 10_000_000, maxInvest: 4_000_000_000, durationMonths: 42, contractReturn: 33, estReturn: 37, status: "funding", investors: 410, createdAt: 1, image: IMGS[5]!, summary: "پروژه جدید ۸ مگاواتی در شرق کشور با زمین تأمین‌شده و مجوزهای اولیه.", equipment: ["پنل دوطرفه", "اینورتر رشته‌ای"], permits: ["موافقت اصولی"], exit: { allowed: true, minMonths: 9, penaltyPct: 5, note: "پس از ۹ ماه با کسر ۵٪" } },
  { id: "tehran-7", name: "نیروگاه سقفی پردیس", province: "تهران", city: "پردیس", capacityMw: 1.2, target: 55_000_000_000, raised: 55_000_000_000, minInvest: 5_000_000, maxInvest: 500_000_000, durationMonths: 24, contractReturn: 27, estReturn: 29, status: "completed", investors: 520, createdAt: 400, image: IMGS[6]!, summary: "پروژه سقفی پارک فناوری پردیس که دوره قرارداد آن با موفقیت تسویه شد.", equipment: ["پنل ۴۰۰ وات"], permits: ["پروانه بهره‌برداری"], exit: { allowed: false, minMonths: 0, penaltyPct: 0, note: "پروژه تسویه شده است" } },
  { id: "bushehr-8", name: "نیروگاه خورشیدی برازجان", province: "بوشهر", city: "برازجان", capacityMw: 6, target: 260_000_000_000, raised: 143_000_000_000, minInvest: 10_000_000, maxInvest: 2_500_000_000, durationMonths: 36, contractReturn: 32, estReturn: 35, status: "funding", investors: 870, createdAt: 5, image: IMGS[7]!, summary: "نیروگاه ۶ مگاواتی جنوب کشور با تابش بسیار بالا و قرارداد ۲۰ ساله خرید برق.", equipment: ["پنل مقاوم در برابر رطوبت", "اینورتر رشته‌ای"], permits: ["مجوز ساتبا", "سند زمین"], exit: { allowed: true, minMonths: 6, penaltyPct: 4, note: "پس از ۶ ماه با کسر ۴٪" } },
];

export const getProject = (id: string) => projects.find((p) => p.id === id);

export const milestones = [
  { title: "توسعه و مجوزها", done: true },
  { title: "تأمین مالی", done: true },
  { title: "خرید تجهیزات", done: false },
  { title: "ساخت و نصب", done: false },
  { title: "اتصال به شبکه", done: false },
  { title: "بهره‌برداری", done: false },
];

export type AssetStatus = "registered" | "reviewing" | "approved" | "matching" | "connected" | "inactive" | "rejected";
export const assetStatusLabel: Record<AssetStatus, string> = {
  registered: "ثبت شده", reviewing: "در حال بررسی", approved: "تأیید شده", matching: "در حال تطبیق", connected: "متصل به پروژه", inactive: "غیرفعال", rejected: "رد شده",
};
export type Asset = { id: string; type: "زمین" | "سقف" | "سوله" | "پارکینگ" | "ساختمان"; title: string; province: string; city: string; area: number; gridKm?: number; status: AssetStatus; owner: string; verified: boolean; estMw: number };
export const assets: Asset[] = [
  { id: "a1", type: "زمین", title: "زمین ۲۲ هکتاری بم", province: "کرمان", city: "بم", area: 220_000, gridKm: 3, status: "matching", owner: "حسین رضایی", verified: true, estMw: 11 },
  { id: "a2", type: "سوله", title: "سوله کارخانه نساجی کاشان", province: "اصفهان", city: "کاشان", area: 10_000, status: "approved", owner: "شرکت نخ‌تاب", verified: true, estMw: 1 },
  { id: "a3", type: "زمین", title: "زمین کشاورزی بایر سیرجان", province: "کرمان", city: "سیرجان", area: 180_000, gridKm: 8, status: "reviewing", owner: "مریم کاظمی", verified: false, estMw: 9 },
  { id: "a4", type: "سقف", title: "سقف مجتمع تجاری شیراز", province: "فارس", city: "شیراز", area: 3_500, status: "connected", owner: "مجتمع ستاره", verified: true, estMw: 0.35 },
  { id: "a5", type: "پارکینگ", title: "پارکینگ طبقاتی مشهد", province: "خراسان رضوی", city: "مشهد", area: 6_000, status: "registered", owner: "شهرداری منطقه ۹", verified: false, estMw: 0.6 },
  { id: "a6", type: "زمین", title: "زمین صنعتی یزد", province: "یزد", city: "یزد", area: 120_000, gridKm: 2, status: "approved", owner: "علی محمدی", verified: true, estMw: 6 },
  { id: "a7", type: "سوله", title: "انبار لجستیک قزوین", province: "قزوین", city: "البرز", area: 8_000, status: "matching", owner: "شرکت ره‌آورد", verified: true, estMw: 0.8 },
  { id: "a8", type: "ساختمان", title: "ساختمان اداری تبریز", province: "آذربایجان شرقی", city: "تبریز", area: 1_800, status: "rejected", owner: "نیلوفر احمدی", verified: false, estMw: 0.15 },
];

export type Supplier = { id: string; name: string; field: string; categories: string[]; brands: string[]; capacity: string; region: string; projects: number; verified: boolean; leadDays: number; rating: number };
export const suppliers: Supplier[] = [
  { id: "s1", name: "پارس پنل آفتاب", field: "تولید و تأمین پنل", categories: ["پنل", "سازه"], brands: ["JA Solar", "پارس‌پنل"], capacity: "۲۰۰ مگاوات در سال", region: "سراسر کشور", projects: 64, verified: true, leadDays: 30, rating: 4.8 },
  { id: "s2", name: "توان‌گستر اینورتر", field: "اینورتر و الکترونیک قدرت", categories: ["اینورتر", "مانیتورینگ"], brands: ["Huawei", "Sungrow"], capacity: "۱۵۰ مگاوات", region: "تهران، اصفهان، فارس", projects: 41, verified: true, leadDays: 21, rating: 4.7 },
  { id: "s3", name: "کابل البرز نیرو", field: "کابل و تابلو", categories: ["کابل", "تابلو", "تجهیزات حفاظتی"], brands: ["کابل البرز"], capacity: "۵۰۰۰ کیلومتر", region: "سراسر کشور", projects: 120, verified: true, leadDays: 14, rating: 4.6 },
  { id: "s4", name: "ذخیره‌ساز ایرانیان", field: "باتری و ذخیره انرژی", categories: ["باتری", "ذخیره انرژی"], brands: ["BYD", "CATL"], capacity: "۴۰ مگاوات‌ساعت", region: "تهران", projects: 12, verified: false, leadDays: 45, rating: 4.3 },
  { id: "s5", name: "سازه‌پرداز کویر", field: "سازه نیروگاه", categories: ["سازه", "اتصال به شبکه"], brands: ["سازه‌پرداز"], capacity: "۱۰۰ مگاوات", region: "یزد، کرمان، سمنان", projects: 38, verified: true, leadDays: 25, rating: 4.5 },
];

export type Contractor = { id: string; name: string; categories: string[]; years: number; projects: number; capacityMw: number; regions: string; verified: boolean; rating: number };
export const contractors: Contractor[] = [
  { id: "c1", name: "مهندسی آفتاب‌گستر", categories: ["EPC", "طراحی", "نصب"], years: 12, projects: 48, capacityMw: 30, regions: "کرمان، یزد، فارس", verified: true, rating: 4.9 },
  { id: "c2", name: "نصب‌گستر خورشید", categories: ["نصب", "برق"], years: 7, projects: 95, capacityMw: 10, regions: "اصفهان، تهران", verified: true, rating: 4.6 },
  { id: "c3", name: "پایش‌نیرو", categories: ["مانیتورینگ", "بهره‌برداری", "نگهداری"], years: 5, projects: 60, capacityMw: 50, regions: "سراسر کشور", verified: true, rating: 4.7 },
  { id: "c4", name: "سازه‌کار جنوب", categories: ["سازه", "نصب"], years: 9, projects: 33, capacityMw: 8, regions: "بوشهر، هرمزگان", verified: false, rating: 4.2 },
  { id: "c5", name: "توان‌آرا", categories: ["EPC", "تعمیرات"], years: 15, projects: 72, capacityMw: 40, regions: "خراسان، سمنان", verified: true, rating: 4.8 },
];

export const industries = [
  { id: "i1", company: "فولاد کویر کاشان", need: "۸ مگاوات", status: "در حال طراحی راهکار", progress: 35 },
  { id: "i2", company: "نساجی نخ‌تاب", need: "۱ مگاوات", status: "در حال اجرا", progress: 70 },
  { id: "i3", company: "صنایع غذایی سحر", need: "۲.۵ مگاوات", status: "بررسی مصرف", progress: 15 },
  { id: "i4", company: "سیمان فارس نو", need: "۱۲ مگاوات", status: "قرارداد امضا شد", progress: 50 },
  { id: "i5", company: "پتروشیمی خلیج", need: "۲۰ مگاوات", status: "بهره‌برداری", progress: 100 },
];

export const investors = ["سارا موسوی", "رضا کریمی", "زهرا حسینی", "امید نوروزی", "مهسا جعفری", "بهرام صادقی", "لیلا رحمانی", "کیان شریفی", "نرگس ابراهیمی", "پویا قاسمی"];

export type Match = { id: string; score: number; project: string; projectId: string; location: string; need: string; asset: string; reasons: string[]; kind: "land" | "roof" | "supply" };
export const matches: Match[] = [
  { id: "m1", score: 92, project: "نیروگاه خورشیدی رفسنجان ۲", projectId: "kerman-1", location: "کرمان", need: "زمین ۲۰ هکتاری", asset: "زمین ۲۲ هکتاری بم", reasons: ["موقعیت مناسب", "مساحت مناسب", "دسترسی مناسب", "فاصله مناسب تا شبکه", "وضعیت حقوقی مناسب"], kind: "land" },
  { id: "m2", score: 84, project: "نیروگاه خورشیدی تربت حیدریه", projectId: "khorasan-6", location: "کرمان / شرق", need: "زمین ۱۵ هکتاری", asset: "زمین کشاورزی بایر سیرجان", reasons: ["مساحت مناسب", "تابش بالا", "وضعیت حقوقی در حال بررسی"], kind: "land" },
  { id: "m3", score: 78, project: "نیروگاه خورشیدی مرودشت", projectId: "fars-4", location: "یزد", need: "زمین ۱۰ هکتاری", asset: "زمین صنعتی یزد", reasons: ["فاصله ۲ کیلومتری تا شبکه", "مساحت مناسب", "مجوز کاربری صنعتی"], kind: "land" },
  { id: "m4", score: 88, project: "سقف خورشیدی شهرک صنعتی مورچه‌خورت", projectId: "isfahan-3", location: "اصفهان", need: "سقف بالای ۵۰۰۰ مترمربع", asset: "سوله کارخانه نساجی کاشان", reasons: ["سازه مناسب", "مصرف بالای برق کارخانه", "نزدیکی به پروژه"], kind: "roof" },
  { id: "m5", score: 90, project: "نیروگاه خورشیدی برازجان", projectId: "bushehr-8", location: "بوشهر", need: "اینورتر ۶ مگاوات", asset: "توان‌گستر اینورتر", reasons: ["برند معتبر", "زمان تأمین ۲۱ روز", "سابقه ۴۱ پروژه"], kind: "supply" },
];

export type CollabStatus = "pending" | "accepted" | "rejected" | "negotiating";
export const collabStatusLabel: Record<CollabStatus, string> = { pending: "در انتظار پاسخ", accepted: "پذیرفته شد", rejected: "رد شد", negotiating: "در حال مذاکره" };
export const collaborationRequests: { id: string; from: string; to: string; subject: string; status: CollabStatus; date: string }[] = [
  { id: "r1", from: "مهندسی آفتاب‌گستر", to: "حسین رضایی", subject: "همکاری در توسعه زمین بم", status: "negotiating", date: "۱۴۰۵/۰۸/۲۸" },
  { id: "r2", from: "نیرونو", to: "شرکت نخ‌تاب", subject: "اجاره سقف سوله کاشان", status: "pending", date: "۱۴۰۵/۰۹/۰۱" },
  { id: "r3", from: "پروژه برازجان", to: "توان‌گستر اینورتر", subject: "تأمین ۶۰ دستگاه اینورتر", status: "accepted", date: "۱۴۰۵/۰۸/۱۵" },
  { id: "r4", from: "صنایع غذایی سحر", to: "نصب‌گستر خورشید", subject: "نصب نیروگاه سقفی ۲.۵ مگاوات", status: "rejected", date: "۱۴۰۵/۰۷/۲۰" },
];

export const transactions = [
  { date: "۱۴۰۵/۰۹/۰۳", type: "سرمایه‌گذاری", project: "نیروگاه خورشیدی رفسنجان ۱", amount: 200_000_000, status: "موفق" },
  { date: "۱۴۰۵/۰۸/۳۰", type: "واریز سود", project: "نیروگاه گرمسار", amount: 12_400_000, status: "موفق" },
  { date: "۱۴۰۵/۰۸/۱۲", type: "سرمایه‌گذاری", project: "سقف خورشیدی شهرک صنعتی مورچه‌خورت", amount: 80_000_000, status: "در انتظار" },
  { date: "۱۴۰۵/۰۷/۳۰", type: "واریز سود", project: "نیروگاه گرمسار", amount: 12_100_000, status: "موفق" },
  { date: "۱۴۰۵/۰۶/۱۸", type: "سرمایه‌گذاری", project: "مزرعه خورشیدی اردکان", amount: 150_000_000, status: "موفق" },
  { date: "۱۴۰۴/۱۲/۰۵", type: "تسویه", project: "نیروگاه سقفی پردیس", amount: 64_000_000, status: "موفق" },
];

export const myInvestments = [
  { projectId: "kerman-1", amount: 200_000_000, monthsIn: 2, paid: "پرداخت شده" },
  { projectId: "yazd-2", amount: 150_000_000, monthsIn: 5, paid: "پرداخت شده" },
  { projectId: "isfahan-3", amount: 80_000_000, monthsIn: 0, paid: "در انتظار تأیید" },
  { projectId: "semnan-5", amount: 120_000_000, monthsIn: 14, paid: "پرداخت شده" },
];

export const portfolioSeries = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر"].map((m, i) => ({ month: m, value: 280 + i * 32 + (i % 3) * 9, invested: 260 + i * 25 }));
export const productionSeries = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر"].map((m, i) => ({ month: m, kwh: Math.round(52000 + Math.sin(i / 1.4) * 14000 + i * 800), revenue: Math.round(140 + Math.sin(i / 1.4) * 38) }));
export const dailyProduction = Array.from({ length: 14 }, (_, i) => ({ day: `${i + 1}`, kwh: Math.round(1650 + Math.cos(i) * 260 + (i % 4) * 40) }));

export const communityPlants = [
  { id: "cp1", name: "نیروگاه محله سعادت‌آباد", location: "تهران، سعادت‌آباد", capacityKw: 120, participation: 78, productionMwh: 182, revenue: 410_000_000, status: "در حال بهره‌برداری" },
  { id: "cp2", name: "نیروگاه محله ملاصدرا", location: "شیراز، ملاصدرا", capacityKw: 80, participation: 54, productionMwh: 0, revenue: 0, status: "تأمین مالی" },
  { id: "cp3", name: "نیروگاه محله وکیل‌آباد", location: "مشهد، وکیل‌آباد", capacityKw: 150, participation: 100, productionMwh: 96, revenue: 220_000_000, status: "اتصال به شبکه" },
  { id: "cp4", name: "نیروگاه محله جلفا", location: "اصفهان، جلفا", capacityKw: 60, participation: 32, productionMwh: 0, revenue: 0, status: "اخذ مجوز" },
];

export const conversations = [
  { id: "cv1", with: "مهندسی آفتاب‌گستر", via: "مالک زمین ↔ نیرونو ↔ توسعه‌دهنده", last: "نقشه توپوگرافی زمین را ارسال کردیم.", unread: 2, context: { project: "نیروگاه خورشیدی رفسنجان ۲", asset: "زمین ۲۲ هکتاری بم", company: "مهندسی آفتاب‌گستر", score: 92, status: "در حال مذاکره" }, messages: [ { me: false, text: "سلام، زمین شما با پروژه ما ۹۲٪ تطبیق دارد. امکان بازدید هفته آینده هست؟", time: "۱۰:۱۲" }, { me: true, text: "سلام، بله. سه‌شنبه صبح مناسب است.", time: "۱۰:۴۰" }, { me: false, text: "نقشه توپوگرافی زمین را ارسال کردیم.", time: "۱۱:۰۵" } ] },
  { id: "cv2", with: "تیم نیرونو", via: "مالک سقف ↔ پروژه ↔ پیمانکار", last: "گزارش بررسی سازه آماده شد.", unread: 0, context: { project: "سقف خورشیدی مورچه‌خورت", asset: "سوله کارخانه نساجی کاشان", company: "نصب‌گستر خورشید", score: 88, status: "در انتظار پاسخ" }, messages: [ { me: false, text: "گزارش بررسی سازه آماده شد.", time: "دیروز" } ] },
  { id: "cv3", with: "توان‌گستر اینورتر", via: "صنعت ↔ نیرونو ↔ تأمین‌کننده", last: "پیش‌فاکتور ۶۰ دستگاه پیوست شد.", unread: 1, context: { project: "نیروگاه خورشیدی برازجان", asset: "—", company: "توان‌گستر اینورتر", score: 90, status: "پذیرفته شد" }, messages: [ { me: true, text: "لطفاً پیش‌فاکتور اینورترها را ارسال کنید.", time: "۹:۰۰" }, { me: false, text: "پیش‌فاکتور ۶۰ دستگاه پیوست شد.", time: "۹:۳۰" } ] },
];

export const notifications = [
  { title: "تطبیق جدید", body: "۳ پروژه با زمین شما تطبیق دارند.", time: "۵ دقیقه پیش" },
  { title: "واریز سود", body: "سود ماهانه نیروگاه گرمسار واریز شد.", time: "۲ ساعت پیش" },
  { title: "درخواست همکاری", body: "مهندسی آفتاب‌گستر درخواست همکاری ارسال کرد.", time: "دیروز" },
  { title: "تأیید مدارک", body: "مدارک هویتی شما تأیید شد.", time: "۲ روز پیش" },
];

export const provinces = ["تهران", "اصفهان", "فارس", "کرمان", "یزد", "خراسان رضوی", "سمنان", "بوشهر", "قزوین", "آذربایجان شرقی"];
