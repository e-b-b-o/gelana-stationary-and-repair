/* ══════════════════════════════════════════
   DATA
══════════════════════════════════════════ */
export const PHONE_CODES = [
  { code: "+251", flag: "🇪🇹", label: "ET" },
  { code: "+1", flag: "🇺🇸", label: "US" },
  { code: "+44", flag: "🇬🇧", label: "GB" },
  { code: "+61", flag: "🇦🇺", label: "AU" },
  { code: "+49", flag: "🇩🇪", label: "DE" },
  { code: "+33", flag: "🇫🇷", label: "FR" },
  { code: "+91", flag: "🇮🇳", label: "IN" },
];

// Standard delivery matches the cart rule: ETB 50, free over ETB 500.
export const DELIVERY_OPTIONS = [
  {
    id: "standard",
    label: "Standard Delivery",
    desc: "5–7 business days",
    price: "ETB 50.00 (free over ETB 500)",
    priceNum: 50,
  },
  {
    id: "express",
    label: "Express Delivery",
    desc: "2–3 business days",
    price: "ETB 150.00",
    priceNum: 150,
  },
  {
    id: "overnight",
    label: "Overnight Delivery",
    desc: "Next business day",
    price: "ETB 300.00",
    priceNum: 300,
  },
];
