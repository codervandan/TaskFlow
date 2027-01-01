import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateGroceryTotals, formatPrice, GROCERY_STORAGE_KEY, isValidGroceryList,
  loadGroceries, parsePriceCents, saveGroceries, validateGroceryInput,
} from "../scripts/grocery-storage.js";

const cereal = { id: "cereal", name: "Cereal", store: "Fred Meyer", priceCents: 349, quantity: 2, purchased: true };
const milk = { id: "milk", name: "Milk", store: "WinCo", priceCents: 299, quantity: 1, purchased: false };

function memoryStorage(initial = {}) {
  const entries = new Map(Object.entries(initial));
  return {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
  };
}

test("prices parse to exact integer cents", () => {
  for (const [value, expected] of [["3.49", 349], ["0.1", 10], [".99", 99], ["0", 0], ["13", 1300], ["99999.99", 9999999], [" 1.20 ", 120]]) {
    assert.equal(parsePriceCents(value), expected);
  }
  for (const bad of ["", "-1", "1.001", "NaN", "Infinity", "1e3", "100000", "3,49", "$3.49", "12."]) {
    assert.equal(parsePriceCents(bad), null);
  }
  assert.equal(formatPrice(349), "$3.49");
});

test("form validation trims name and store and validates fields", () => {
  assert.deepEqual(validateGroceryInput({ name: " Cereal ", store: " WinCo ", price: "3.49", quantity: "2" }).value,
    { name: "Cereal", store: "WinCo", priceCents: 349, quantity: 2 });
  const valid = { name: "Cereal", store: "WinCo", price: "3.49", quantity: "2" };
  for (const [field, value] of [["name", " "], ["name", "x".repeat(101)], ["store", ""], ["store", "x".repeat(81)], ["price", "-2"], ["price", "2.999"], ["quantity", "0"], ["quantity", "1.5"], ["quantity", "1000"], ["quantity", "1e2"]]) {
    assert.equal(validateGroceryInput({ ...valid, [field]: value }).field, field);
  }
});

test("saved entries can include the same item at different stores", () => {
  const other = { ...cereal, id: "other", store: "WinCo", priceCents: 299 };
  assert.equal(isValidGroceryList([cereal, other]), true);
  assert.equal(isValidGroceryList([cereal, { ...other, id: cereal.id }]), false);
});

test("stored data rejects invalid entries", () => {
  for (const invalid of [null, {}, [null], [{ ...cereal, priceCents: 1.2 }], [{ ...cereal, priceCents: -1 }], [{ ...cereal, store: "" }], [{ ...cereal, quantity: 0 }], [{ ...cereal, purchased: "yes" }], [{ ...cereal, id: "" }]]) {
    assert.equal(isValidGroceryList(invalid), false);
  }
});

test("totals use quantity, exact cents, and purchased status", () => {
  assert.deepEqual(calculateGroceryTotals([cereal, milk]), { totalCents: 997, purchasedCents: 698 });
  assert.deepEqual(calculateGroceryTotals([]), { totalCents: 0, purchasedCents: 0 });
  assert.deepEqual(calculateGroceryTotals([{ ...cereal, priceCents: 10, quantity: 3 }, { ...milk, priceCents: 20 }]), { totalCents: 50, purchasedCents: 30 });
});

test("persists grocery records separately from original task data", () => {
  const tasks = JSON.stringify([{ id: "task", text: "Keep me", completed: true }]);
  const storage = memoryStorage({ "taskflow-tasks": tasks });
  assert.deepEqual(loadGroceries(storage), { items: [], error: null });
  assert.equal(saveGroceries([cereal, milk], storage), true);
  assert.deepEqual(loadGroceries(storage), { items: [cereal, milk], error: null });
  assert.equal(storage.getItem("taskflow-tasks"), tasks);
  assert.equal(saveGroceries([], storage), true);
  assert.deepEqual(loadGroceries(storage).items, []);
});

test("corrupt grocery data is reported without rewriting the original", () => {
  for (const raw of ["{broken", "null", JSON.stringify([{ ...cereal, priceCents: -1 }])]) {
    const storage = memoryStorage({ [GROCERY_STORAGE_KEY]: raw });
    assert.ok(loadGroceries(storage).error);
    assert.equal(storage.getItem(GROCERY_STORAGE_KEY), raw);
  }
});

test("unavailable storage is handled and invalid records are not saved", () => {
  const blocked = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("quota"); } };
  assert.ok(loadGroceries(blocked).error);
  assert.equal(saveGroceries([cereal], blocked), false);
  const storage = memoryStorage({ [GROCERY_STORAGE_KEY]: JSON.stringify([cereal]) });
  assert.equal(saveGroceries([{ ...cereal, quantity: -1 }], storage), false);
  assert.deepEqual(loadGroceries(storage).items, [cereal]);
});
