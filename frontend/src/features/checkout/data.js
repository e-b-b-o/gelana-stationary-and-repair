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
// labelKey/descKey/priceKey are i18n keys — resolve with t() at render time.
export const DELIVERY_OPTIONS = [
  {
    id: "standard",
    labelKey: "delivery.standard",
    descKey: "delivery.standardDesc",
    priceKey: "delivery.standardPrice",
    priceNum: 50,
  },
  {
    id: "express",
    labelKey: "delivery.express",
    descKey: "delivery.expressDesc",
    priceKey: "delivery.expressPrice",
    priceNum: 150,
  },
  {
    id: "overnight",
    labelKey: "delivery.overnight",
    descKey: "delivery.overnightDesc",
    priceKey: "delivery.overnightPrice",
    priceNum: 300,
  },
];
