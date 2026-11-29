// Helpers for the "extra" amount options: foreign currency, mileage and tax.

// Currencies you might pay in when travelling
export const FOREIGN_CURRENCIES = [
  "USD", "EUR", "GBP", "AED", "SGD", "THB", "JPY", "AUD", "CAD", "INR",
];

// Rounds money to 2 decimals: 4150.005 -> 4150.01
export function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

// $50 at a rate of 83.2 -> 4160
export function convertForeign(amount, rate) {
  return round2(Number(amount) * Number(rate));
}

// 120 km at ₹9 per km -> 1080
export function mileageAmount(km, ratePerKm) {
  return round2(Number(km) * Number(ratePerKm));
}

// "$50.00", "€12.50": a foreign amount with its own currency symbol
export function formatForeign(amount, currency) {
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency }).format(amount);
  } catch {
    return currency + " " + amount; // unknown currency code
  }
}

// Checks the extra fields. Returns an error message, or "" if OK.
// mode is "normal", "foreign" or "mileage"
export function validateExtras({ mode, fAmount, fRate, km, kmRate, tax }, finalAmount) {
  if (mode === "foreign") {
    if (!(Number(fAmount) > 0)) return "Enter the amount you paid in the other currency.";
    if (!(Number(fRate) > 0)) return "Enter the exchange rate.";
  }
  if (mode === "mileage") {
    if (!(Number(km) > 0)) return "Enter the distance in km.";
    if (!(Number(kmRate) > 0)) return "Enter the rate per km.";
  }
  if (tax !== "" && tax !== undefined) {
    if (Number(tax) < 0) return "Tax can't be negative.";
    if (Number(tax) > finalAmount) return "Tax can't be more than the total amount.";
  }
  return "";
}
