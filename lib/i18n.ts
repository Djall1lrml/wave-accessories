export type Lang = "en" | "ar";

const en = {
  home: "Home", shop: "Shop", consoles: "Watches", accessories: "Glasses", contact: "Contact",
  search: "Search", cart: "Cart", addToCart: "Add to Cart", buyNow: "Buy Now",
  outOfStock: "Out of stock", inStock: "In stock", quickView: "Quick view",
  subtotal: "Subtotal", deliveryFee: "Delivery fee", total: "Total", checkout: "Checkout",
  continueShopping: "Continue Shopping", proceedCheckout: "Proceed to Checkout",
  categories: "Explore Categories", allProducts: "All Products", filters: "Filters",
  minPrice: "Min price", maxPrice: "Max price", availability: "Availability", condition: "Condition",
  discounts: "Discounted only", sortBy: "Sort by", featured: "Featured", newest: "Newest",
  priceAsc: "Price: low to high", priceDesc: "Price: high to low", alpha: "Alphabetical", apply: "Apply",
  heroTitle: "STYLE THAT SHINES EVERY DAY.",
  heroText: "Discover watches, jewelry and everyday accessories chosen to complete your look.",
  exploreStore: "EXPLORE THE STORE", discoverCollection: "DISCOVER OUR COLLECTION", scrollExplore: "Scroll to explore",
  collection: "Explore Our Collection", emptyCart: "Your cart is empty.", specs: "Specifications",
  inBox: "What's in the box", delivery: "Delivery", noResults: "No products match these filters.",
  faq: "Frequently asked questions", related: "Related products",
  deliveryNote: "The delivery fee is calculated at checkout based on your wilaya. Payment is cash on delivery.",
  fullName: "Full name", phone: "Phone number", wilaya: "Wilaya", commune: "Commune", address: "Full address",
  notes: "Additional notes", deliveryMethod: "Delivery method", homeDelivery: "Home delivery",
  deskDelivery: "Office / stop-desk", paymentCod: "Payment: cash on delivery", confirmOrder: "Confirm Order",
  placing: "Placing order…", orderPlaced: "Order placed!", selectWilaya: "Select a wilaya",
  feeNA: "Not available for this option", removeItem: "Remove", cartTitle: "Your Cart",
  welcome: "WELCOME TO WAVE ACCESSORIES",
};

const ar: typeof en = {
  home: "الرئيسية", shop: "المتجر", consoles: "الساعات", accessories: "النظارات", contact: "اتصل بنا",
  search: "بحث", cart: "السلة", addToCart: "أضف إلى السلة", buyNow: "اشترِ الآن",
  outOfStock: "غير متوفر", inStock: "متوفر", quickView: "عرض سريع",
  subtotal: "المجموع الفرعي", deliveryFee: "رسوم التوصيل", total: "المجموع", checkout: "الدفع",
  continueShopping: "متابعة التسوق", proceedCheckout: "المتابعة للدفع",
  categories: "استكشف الفئات", allProducts: "كل المنتجات", filters: "التصفية",
  minPrice: "أدنى سعر", maxPrice: "أعلى سعر", availability: "التوفر", condition: "الحالة",
  discounts: "المخفضة فقط", sortBy: "ترتيب حسب", featured: "المميزة", newest: "الأحدث",
  priceAsc: "السعر: من الأقل", priceDesc: "السعر: من الأعلى", alpha: "أبجدياً", apply: "تطبيق",
  heroTitle: "أناقة تلمع كل يوم.",
  heroText: "اكتشف الساعات والمجوهرات والإكسسوارات اليومية المختارة لإكمال إطلالتك.",
  exploreStore: "استكشف المتجر", discoverCollection: "اكتشف مجموعتنا", scrollExplore: "مرر للاستكشاف",
  collection: "استكشف مجموعتنا", emptyCart: "سلتك فارغة.", specs: "المواصفات",
  inBox: "ما في العلبة", delivery: "التوصيل", noResults: "لا توجد منتجات تطابق هذه المعايير.",
  faq: "الأسئلة الشائعة", related: "منتجات ذات صلة",
  deliveryNote: "يتم حساب رسوم التوصيل عند الدفع حسب الولاية. الدفع عند الاستلام.",
  fullName: "الاسم الكامل", phone: "رقم الهاتف", wilaya: "الولاية", commune: "البلدية", address: "العنوان الكامل",
  notes: "ملاحظات إضافية", deliveryMethod: "طريقة التوصيل", homeDelivery: "التوصيل إلى المنزل",
  deskDelivery: "مكتب / نقطة استلام", paymentCod: "الدفع: عند الاستلام", confirmOrder: "تأكيد الطلب",
  placing: "جارٍ إرسال الطلب…", orderPlaced: "تم إرسال الطلب!", selectWilaya: "اختر الولاية",
  feeNA: "غير متاح لهذا الخيار", removeItem: "إزالة", cartTitle: "سلتك",
  welcome: "مرحبا بكم في WAVE ACCESSORIES",
};

export const dict = { en, ar };
export type Key = keyof typeof en;

export function money(n: number | string, lang: Lang = "en") {
  // Latin digits in both languages for consistency on receipts.
  void lang;
  return `${Number(n).toLocaleString("en-US")} DA`;
}

export function pname(p: { name_en: string; name_ar?: string | null }, lang: Lang) {
  return lang === "ar" && p.name_ar ? p.name_ar : p.name_en;
}

// Used by client components: the server sets <html lang> from the cookie.
export function clientLang(): Lang {
  return typeof document !== "undefined" && document.documentElement.lang === "ar" ? "ar" : "en";
}
