/* ══════════════════════════════════════════
   VALIDATORS
   Error values are i18n keys — translate with t() at render time.
══════════════════════════════════════════ */
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const isPhone = (v) => /^[\d\s\-()+]{7,15}$/.test(v);
const isCard = (v) => /^\d{16}$/.test(v.replace(/\s/g, ""));
const isExpiry = (v) => {
  const c = v.replace(/\s/g, "");
  if (!/^\d{2}\/\d{2}$/.test(c)) return false;
  const [m] = c.split("/").map(Number);
  return m >= 1 && m <= 12;
};
const isCVV = (v) => /^\d{3,4}$/.test(v);

export const validateContact = (f) => {
  const e = {};
  if (!f.firstName.trim()) e.firstName = "validation.firstNameRequired";
  if (!f.lastName.trim()) e.lastName = "validation.lastNameRequired";
  if (!f.phone.trim() || !isPhone(f.phone)) e.phone = "validation.phoneInvalid";
  if (!f.email.trim() || !isEmail(f.email)) e.email = "validation.emailInvalid";
  return e;
};

export const validateDelivery = (f) => {
  const e = {};
  if (!f.country) e.country = "validation.countryRequired";
  if (!f.city) e.city = "validation.cityRequired";
  if (!f.address.trim()) e.address = "validation.addressRequired";
  if (!f.deliveryMethod) e.deliveryMethod = "validation.deliveryMethodRequired";
  return e;
};

export const validatePayment = (f) => {
  const e = {};
  if (!f.cardName.trim()) e.cardName = "validation.cardNameRequired";
  if (!isCard(f.cardNumber)) e.cardNumber = "validation.cardNumberInvalid";
  if (!isExpiry(f.expiry)) e.expiry = "validation.expiryInvalid";
  if (!isCVV(f.cvv)) e.cvv = "validation.cvvInvalid";
  return e;
};
