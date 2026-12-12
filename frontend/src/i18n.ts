import type { NumKey, StrKey } from "./types";

export type Language = "en" | "ar";
export type Theme = "light" | "dark";
export type CopyKey = { [K in keyof typeof COPY.en]: typeof COPY.en[K] extends string ? K : never }[keyof typeof COPY.en];

const COPY = {
  en: {
    brand: "Ames Estate Studio", brandSub: "Property valuation", valuationSteps: "Valuation steps", steps: ["Context", "Structure", "Amenities", "Valuation"],
    modelReady: "Model ready", offline: "Offline", step: "Step", of: "of", contextTitle: "Property context",
    contextSubtitle: "Choose a neighborhood and sale period for this scenario.", contextHint: "Ames, Iowa · historical sale scenario",
    structureTitle: "Structure & dimensions", structureSubtitle: "Set the home's size and overall build quality.",
    structureHint: "Dimensions are entered in square feet.", amenitiesTitle: "Rooms & amenities", amenitiesSubtitle: "Finish the profile with interior and garage details.",
    amenitiesHint: "Use plus and minus to set room counts.", valuationTitle: "Your valuation", valuationHint: "A model estimate from historical Ames home sales.",
    profileStart: "Start with a profile", fullBath: "Full baths", halfBath: "Half baths", bedrooms: "Bedrooms", kitchen: "Kitchen quality",
    garageCars: "Garage cars", garageArea: "Garage area", fireplaces: "Fireplaces", centralAir: "Central air", yes: "Yes", no: "No",
    quality: "Overall quality", condition: "Overall condition", livingArea: "Above-grade living area", basement: "Basement area",
    firstFloor: "1st floor", secondFloor: "2nd floor", lotArea: "Lot area", yearBuilt: "Year built", yearRemodeled: "Year remodeled",
    yearSold: "Year sold", neighborhood: "Neighborhood", zoning: "Zoning", totalFloorArea: "Total floor area", ageAtSale: "Age at sale",
    refreshPhoto: "Refresh photo", loadingPhoto: "Loading…", residentialArchitecture: "Residential architecture", photoBy: "Photo via Unsplash",
    historicalDisclaimer: "Based on 2006–2010 sales; not a current appraisal.", back: "Back", continue: "Continue", viewValuation: "View valuation",
    editProperty: "Edit property", estimate: "Estimate", factors: "Price factors", datasetContext: "Dataset context", scenarios: "Scenarios",
    estimateTitle: "Estimated sale price", updating: "Updating", modelEstimate: "Model estimate", indicativeRange: "Indicative range",
    copySummary: "Copy summary", copied: "Copied", reset: "Reset", historicalModel: "Historical model", priceFactorsTitle: "Model price factors",
    factorsHint: "Changes versus a typical home. These are model comparisons, not causal effects.", comparisonTitle: "Compared with Ames training data",
    comparisonHint: "Reference averages are from the model's historic training set.", living: "Living area", totalArea: "Total floor area",
    age: "Age at sale", garage: "Garage area", lot: "Lot area", average: "Dataset average", historyTitle: "Saved in this session",
    historyHint: "Up to five recent scenarios. Selecting one restores its inputs.", firstEstimate: "Your first estimate will appear here.",
    calculateFirst: "Calculate an estimate to see this section.", datasetBand: "Range uses ±1 validation log RMSE; it is indicative, not a confidence interval or current-market appraisal.",
    offlineTitle: "Valuation service is offline", offlineHelp: "Connect to the API, then retry. A free host may need a moment to start.", retry: "Retry connection",
    fixingFields: "Review the highlighted fields before continuing.", errorPhoto: "The photo service is unavailable; the current photo is still shown.",
    modelUnavailable: "Waiting for the valuation service.", fixValues: "Fix the highlighted fields to continue.", noMarketMovement: "No later market movement is included.",
    logoLanguage: "Switch language", themeLight: "Switch to light theme", themeDark: "Switch to dark theme", skipMain: "Skip to main content", decrease: "Decrease", increase: "Increase",
  },
  ar: {
    brand: "استوديو Ames العقاري", brandSub: "تقدير قيمة العقار", valuationSteps: "خطوات التقييم", steps: ["الموقع", "المساحة", "التفاصيل", "التقييم"],
    modelReady: "النموذج جاهز", offline: "غير متصل", step: "الخطوة", of: "من", contextTitle: "معلومات العقار",
    contextSubtitle: "اختاري الحي وسنة البيع للسيناريو.", contextHint: "أميس، آيوا · سيناريو بيع تاريخي",
    structureTitle: "المساحة والإنشاء", structureSubtitle: "حددي مساحة العقار وجودة البناء العامة.",
    structureHint: "المساحات بالقدم المربع.", amenitiesTitle: "الغرف والمرافق", amenitiesSubtitle: "أكملي بيانات الغرف والداخل والجراج.",
    amenitiesHint: "استخدمي الزرين لتحديد عدد الغرف.", valuationTitle: "تقدير العقار", valuationHint: "تقدير من نموذج دُرّب على مبيعات أميس التاريخية.",
    profileStart: "ابدئي بنموذج جاهز", fullBath: "حمام كامل", halfBath: "حمام نصف", bedrooms: "غرف النوم", kitchen: "جودة المطبخ",
    garageCars: "سيارات الجراج", garageArea: "مساحة الجراج", fireplaces: "المدافئ", centralAir: "تكييف مركزي", yes: "نعم", no: "لا",
    quality: "جودة البناء", condition: "حالة العقار", livingArea: "المساحة فوق الأرض", basement: "مساحة القبو",
    firstFloor: "الدور الأول", secondFloor: "الدور الثاني", lotArea: "مساحة الأرض", yearBuilt: "سنة البناء", yearRemodeled: "سنة التجديد",
    yearSold: "سنة البيع", neighborhood: "الحي", zoning: "التصنيف العمراني", totalFloorArea: "إجمالي المساحة", ageAtSale: "العمر وقت البيع",
    refreshPhoto: "تغيير الصورة", loadingPhoto: "جارٍ التحميل…", residentialArchitecture: "تصميم سكني", photoBy: "الصورة من Unsplash",
    historicalDisclaimer: "مبني على مبيعات 2006–2010؛ ليس تقييمًا لسعر السوق الحالي.", back: "السابق", continue: "متابعة", viewValuation: "عرض التقييم",
    editProperty: "تعديل العقار", estimate: "التقدير", factors: "عوامل السعر", datasetContext: "بيانات التدريب", scenarios: "السيناريوهات",
    estimateTitle: "سعر البيع المقدّر", updating: "جارٍ التحديث", modelEstimate: "تقدير النموذج", indicativeRange: "النطاق الإرشادي",
    copySummary: "نسخ الملخص", copied: "تم النسخ", reset: "إعادة ضبط", historicalModel: "نموذج تاريخي", priceFactorsTitle: "عوامل السعر في النموذج",
    factorsHint: "التغير مقارنةً بعقار نموذجي. هذه مقارنة للنموذج وليست علاقة سببية.", comparisonTitle: "مقارنة ببيانات أميس",
    comparisonHint: "المتوسطات المرجعية من بيانات التدريب التاريخية للنموذج.", living: "مساحة المعيشة", totalArea: "إجمالي المساحة",
    age: "العمر وقت البيع", garage: "مساحة الجراج", lot: "مساحة الأرض", average: "متوسط بيانات التدريب", historyTitle: "المحفوظ في الجلسة",
    historyHint: "آخر خمسة سيناريوهات. اختاري واحدًا لاستعادة بياناته.", firstEstimate: "سيظهر أول تقدير هنا.",
    calculateFirst: "احسبي التقدير لعرض هذا القسم.", datasetBand: "النطاق محسوب باستخدام ±1 من خطأ النموذج على بيانات التحقق؛ وهو إرشادي وليس فترة ثقة أو تقييمًا للسوق الحالي.",
    offlineTitle: "خدمة التقييم غير متصلة", offlineHelp: "تحققي من اتصال الـAPI ثم أعيدي المحاولة. قد تحتاج الاستضافة المجانية لحظة لبدء الخدمة.", retry: "إعادة الاتصال",
    fixingFields: "راجعي الحقول المحددة قبل المتابعة.", errorPhoto: "خدمة الصور غير متاحة حاليًا؛ الصورة الحالية ما زالت ظاهرة.",
    modelUnavailable: "في انتظار خدمة التقييم.", fixValues: "عدّلي الحقول المحددة للمتابعة.", noMarketMovement: "النموذج لا يحسب تغيرات السوق بعد ذلك.",
    logoLanguage: "تغيير اللغة", themeLight: "التبديل للوضع الفاتح", themeDark: "التبديل للوضع الداكن", skipMain: "تخطي إلى المحتوى الرئيسي", decrease: "تقليل", increase: "زيادة",
  },
} as const;

const FIELDS: Record<Language, Record<NumKey | StrKey, string>> = {
  en: { OverallQual: "Overall quality", OverallCond: "Overall condition", GrLivArea: "Above-grade living area", TotalBsmtSF: "Basement area", "1stFlrSF": "1st floor", "2ndFlrSF": "2nd floor", LotArea: "Lot area", YearBuilt: "Year built", YearRemodAdd: "Year remodeled", YrSold: "Year sold", FullBath: "Full baths", HalfBath: "Half baths", BedroomAbvGr: "Bedrooms", GarageCars: "Garage cars", GarageArea: "Garage area", Fireplaces: "Fireplaces", Neighborhood: "Neighborhood", MSZoning: "Zoning", KitchenQual: "Kitchen quality", CentralAir: "Central air" },
  ar: { OverallQual: "جودة البناء", OverallCond: "حالة العقار", GrLivArea: "المساحة فوق الأرض", TotalBsmtSF: "مساحة القبو", "1stFlrSF": "الدور الأول", "2ndFlrSF": "الدور الثاني", LotArea: "مساحة الأرض", YearBuilt: "سنة البناء", YearRemodAdd: "سنة التجديد", YrSold: "سنة البيع", FullBath: "حمام كامل", HalfBath: "حمام نصف", BedroomAbvGr: "غرف النوم", GarageCars: "سيارات الجراج", GarageArea: "مساحة الجراج", Fireplaces: "المدافئ", Neighborhood: "الحي", MSZoning: "التصنيف العمراني", KitchenQual: "جودة المطبخ", CentralAir: "تكييف مركزي" },
};

export const t = (language: Language, key: CopyKey) => COPY[language][key];
export const stepNames = (language: Language) => COPY[language].steps;
export const fieldLabel = (language: Language, key: NumKey | StrKey) => FIELDS[language][key];
export const localizeError = (language: Language, message: string) => {
  if (language === "en") return message;
  if (message === "Required") return "هذا الحقل مطلوب";
  if (message === "Pick a neighborhood") return "اختاري الحي";
  if (message === "Can't precede year built") return "لا يمكن أن تسبق سنة البناء";
  const bounds = message.match(/^Enter (.+)$/);
  return bounds ? `أدخلي قيمة بين ${bounds[1]}` : message;
};
