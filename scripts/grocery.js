import {
  calculateGroceryTotals,
  formatPrice,
  loadGroceries,
  saveGroceries,
  validateGroceryInput,
} from "./grocery-storage.js";

const form = document.querySelector("#grocery-form");
const list = document.querySelector("#grocery-list");
const empty = document.querySelector("#grocery-empty");
const warning = document.querySelector("#grocery-warning");
const error = document.querySelector("#grocery-error");
const saveButton = document.querySelector("#grocery-save");
const cancelButton = document.querySelector("#grocery-cancel");
const fields = Object.fromEntries(["name", "store", "price", "quantity"].map((name) =>
  [name, form.elements.namedItem(name)]
));

const loaded = loadGroceries();
let groceries = loaded.items;
let editingId = null;

function showWarning(message) {
  warning.textContent = message || "";
  warning.hidden = !message;
}

function clearError() {
  error.textContent = "";
  error.hidden = true;
  Object.values(fields).forEach((field) => {
    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-describedby");
  });
}

function resetForm() {
  form.reset();
  editingId = null;
  saveButton.textContent = "Save item";
  cancelButton.hidden = true;
  clearError();
}

function button(text, modifier, label, handler) {
  const control = document.createElement("button");
  control.type = "button";
  control.className = "grocery__button grocery__button_type_" + modifier;
  control.textContent = text;
  control.setAttribute("aria-label", label);
  control.addEventListener("click", handler);
  return control;
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function createGroceryRow(item) {
  const row = element("li", "grocery__item");
  row.classList.toggle("grocery__item_purchased", item.purchased);

  const details = element("div", "grocery__item-details");
  const name = element("h4", "grocery__item-name", item.name);
  const store = element("p", "grocery__item-store", item.store);
  const units = element("p", "grocery__item-units", item.quantity + " × " + formatPrice(item.priceCents));
  details.append(name, store, units);

  const subtotal = element("strong", "grocery__item-price", formatPrice(item.priceCents * item.quantity));
  const actions = element("div", "grocery__item-actions");
  const purchasedLabel = element("label", "grocery__purchase");
  const checkbox = element("input", "grocery__checkbox");
  checkbox.type = "checkbox";
  checkbox.checked = item.purchased;
  checkbox.setAttribute("aria-label", "Purchased: " + item.name + " at " + item.store);
  checkbox.addEventListener("change", () => {
    const next = groceries.map((entry) => entry.id === item.id
      ? { ...entry, purchased: checkbox.checked } : entry);
    if (!commit(next)) checkbox.checked = item.purchased;
    else restoreRowFocus(item.id, ".grocery__checkbox");
  });
  purchasedLabel.append(checkbox, document.createTextNode("Purchased"));
  actions.append(
    purchasedLabel,
    button("Edit", "secondary", "Edit " + item.name + " at " + item.store, () => beginEdit(item)),
    button("Delete", "danger", "Delete " + item.name + " at " + item.store, () => {
      const next = groceries.filter((entry) => entry.id !== item.id);
      if (commit(next)) {
        if (editingId === item.id) resetForm();
        fields.name.focus();
      }
    })
  );
  row.dataset.groceryId = item.id;
  row.append(details, subtotal, actions);
  return row;
}

function restoreRowFocus(id, selector) {
  const row = [...list.children].find((entry) => entry.dataset.groceryId === id);
  row?.querySelector(selector)?.focus();
}

function render() {
  list.replaceChildren(...groceries.map(createGroceryRow));
  empty.hidden = groceries.length !== 0;
  const totals = calculateGroceryTotals(groceries);
  document.querySelector("#grocery-count").textContent = groceries.length;
  document.querySelector("#grocery-total").textContent = formatPrice(totals.totalCents);
  document.querySelector("#grocery-purchased-total").textContent = formatPrice(totals.purchasedCents);
}

function commit(next) {
  if (loaded.error || !saveGroceries(next)) {
    showWarning(loaded.error || "Your grocery changes could not be saved. Please try again; your previous list is unchanged.");
    return false;
  }
  groceries = next;
  showWarning("");
  render();
  return true;
}

function beginEdit(item) {
  editingId = item.id;
  fields.name.value = item.name;
  fields.store.value = item.store;
  fields.price.value = (item.priceCents / 100).toFixed(2);
  fields.quantity.value = item.quantity;
  saveButton.textContent = "Save changes";
  cancelButton.hidden = false;
  clearError();
  fields.name.focus();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearError();
  const result = validateGroceryInput(Object.fromEntries(
    Object.entries(fields).map(([name, field]) => [name, field.value])
  ));
  if (result.error) {
    error.textContent = result.error;
    error.hidden = false;
    fields[result.field].setAttribute("aria-invalid", "true");
    fields[result.field].setAttribute("aria-describedby", "grocery-error");
    fields[result.field].focus();
    return;
  }
  const next = editingId
    ? groceries.map((item) => item.id === editingId ? { ...item, ...result.value } : item)
    : [{ id: crypto.randomUUID(), ...result.value, purchased: false }, ...groceries];
  if (commit(next)) {
    resetForm();
    fields.name.focus();
  }
});

form.addEventListener("input", clearError);
cancelButton.addEventListener("click", () => {
  resetForm();
  fields.name.focus();
});

if (loaded.error) {
  showWarning(loaded.error);
  // A failed read must not cause accidental loss of prior saved items.
  for (const control of form.elements) control.disabled = true;
}
render();
