export const GROCERY_STORAGE_KEY = "taskflow-groceries";
const MAX_PRICE_CENTS = 9_999_999;
const MAX_QUANTITY = 999;

export const formatPrice = (cents) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);

// Parse decimal text directly into integer cents to avoid floating-point rounding.
export function parsePriceCents(value) {
  const text = String(value).trim();
  if (!/^(?:\d{1,5}(?:\.\d{1,2})?|\.\d{1,2})$/.test(text)) return null;
  const [dollars, fraction = ""] = text.split(".");
  const cents = Number(dollars || 0) * 100 + Number(fraction.padEnd(2, "0"));
  return cents <= MAX_PRICE_CENTS ? cents : null;
}

export function validateGroceryInput({ name, store, price, quantity }) {
  const cleanName = String(name).trim();
  const cleanStore = String(store).trim();
  if (!cleanName || cleanName.length > 100) {
    return { field: "name", error: "Enter an item name (1–100 characters)." };
  }
  if (!cleanStore || cleanStore.length > 80) {
    return { field: "store", error: "Enter a store name (1–80 characters)." };
  }
  const priceCents = parsePriceCents(price);
  if (priceCents === null) {
    return { field: "price", error: "Enter a price from $0.00 to $99,999.99, using up to two decimal places." };
  }
  const count = Number(quantity);
  if (!/^\d{1,3}$/.test(String(quantity).trim()) || !Number.isInteger(count) || count < 1 || count > MAX_QUANTITY) {
    return { field: "quantity", error: "Enter a whole-number quantity from 1 to 999." };
  }
  return { value: { name: cleanName, store: cleanStore, priceCents, quantity: count } };
}

export function isValidGroceryList(items) {
  if (!Array.isArray(items)) return false;
  const ids = new Set();
  for (const item of items) {
    if (!item || typeof item !== "object" || Array.isArray(item)
      || typeof item.id !== "string" || !item.id.trim() || ids.has(item.id)
      || typeof item.name !== "string" || !item.name.trim() || item.name.length > 100
      || typeof item.store !== "string" || !item.store.trim() || item.store.length > 80
      || !Number.isSafeInteger(item.priceCents) || item.priceCents < 0 || item.priceCents > MAX_PRICE_CENTS
      || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > MAX_QUANTITY
      || typeof item.purchased !== "boolean") return false;
    ids.add(item.id);
  }
  return true;
}

export function loadGroceries(storage) {
  try {
    const raw = (storage ?? localStorage).getItem(GROCERY_STORAGE_KEY);
    if (raw === null) return { items: [], error: null };
    const items = JSON.parse(raw);
    if (!isValidGroceryList(items)) throw new Error("Invalid grocery data");
    return { items, error: null };
  } catch {
    // Never overwrite unreadable data with an empty list on recovery.
    return { items: [], error: "Saved groceries could not be loaded. Your stored data has not been changed. Reload to try again." };
  }
}

export function saveGroceries(items, storage) {
  try {
    if (!isValidGroceryList(items)) return false;
    (storage ?? localStorage).setItem(GROCERY_STORAGE_KEY, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

export function calculateGroceryTotals(items) {
  return items.reduce((totals, item) => {
    const subtotal = item.priceCents * item.quantity;
    totals.totalCents += subtotal;
    if (item.purchased) totals.purchasedCents += subtotal;
    return totals;
  }, { totalCents: 0, purchasedCents: 0 });
}
