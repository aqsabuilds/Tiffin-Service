// ---------- Settings: change these for your shop ----------
const PRICE_PER_TIFFIN = 80;

const defaultMenu = [
  { day: "Monday", lunch: "Dal tadka, jeera rice, 3 roti, salad", dinner: "Aloo gobi, 3 roti, curd" },
  { day: "Tuesday", lunch: "Chole, rice, 3 roti, pickle", dinner: "Bhindi masala, dal, 3 roti" },
  { day: "Wednesday", lunch: "Paneer bhurji, dal, rice, 3 roti", dinner: "Veg pulao and raita" },
  { day: "Thursday", lunch: "Rajma, rice, 3 roti, salad", dinner: "Mix veg, 3 roti, buttermilk" },
  { day: "Friday", lunch: "Matki usal, rice, 3 roti", dinner: "Kadhi khichdi and papad" },
  { day: "Saturday", lunch: "Puri bhaji and sheera", dinner: "Pav bhaji" }
];

const MENU_KEY = "tiffinMenu";
const ORDER_KEY = "tiffinLastOrder";

// Short way to get an element by its id
function get(id) {
  return document.getElementById(id);
}

// Reads saved data, or returns null if there is none
function load(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch (error) {
    return null;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    return false;
  }
}

let menu = load(MENU_KEY) || defaultMenu;

// ---------- Weekly menu ----------
function addText(parent, tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  parent.appendChild(element);
}

function showMenu() {
  const today = new Date().toLocaleDateString("en-US", { weekday: "long" });
  get("menu-list").innerHTML = "";

  menu.forEach(function (item) {
    const card = document.createElement("article");
    card.className = item.day === today ? "card today" : "card";
    addText(card, "h3", item.day === today ? item.day + " (Today)" : item.day);
    addText(card, "p", "Lunch: " + item.lunch);
    addText(card, "p", "Dinner: " + item.dinner);
    get("menu-list").appendChild(card);
  });
}

// ---------- Order form ----------
function createDayBoxes() {
  defaultMenu.forEach(function (item) {
    const label = document.createElement("label");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.value = item.day;
    label.appendChild(box);
    label.append(item.day.slice(0, 3));
    get("day-list").appendChild(label);
  });
}

// Collects everything typed in the form
function readOrder() {
  const boxes = document.querySelectorAll("#day-list input:checked");
  return {
    name: get("name").value.trim(),
    phone: get("phone").value.trim(),
    address: get("address").value.trim(),
    meal: get("meal").value,
    days: Array.from(boxes).map(function (box) { return box.value; }),
    quantity: Number(get("quantity").value),
    note: get("note").value.trim()
  };
}

function getTotal(order) {
  const mealsPerDay = order.meal === "Lunch and Dinner" ? 2 : 1;
  return order.days.length * mealsPerDay * order.quantity * PRICE_PER_TIFFIN;
}

function showTotal() {
  const total = Math.max(0, getTotal(readOrder()));
  get("total").textContent = "₹" + total.toLocaleString("en-IN");
}

// Returns an error message, or "" if the order is correct
function findError(order) {
  if (order.name === "") return "Please enter your name.";
  if (!/^[6-9]\d{9}$/.test(order.phone)) return "Enter a valid 10-digit mobile number.";
  if (order.address === "") return "Please enter your delivery address.";
  if (order.days.length === 0) return "Choose at least one day.";
  if (!Number.isInteger(order.quantity) || order.quantity < 1 || order.quantity > 10) {
    return "Choose 1 to 10 tiffins.";
  }
  return "";
}

function buildSummary(order) {
  let summary = "Name: " + order.name + "\n" +
    "Phone: " + order.phone + "\n" +
    "Address: " + order.address + "\n" +
    "Meal: " + order.meal + "\n" +
    "Days: " + order.days.join(", ") + "\n" +
    "Tiffins per meal: " + order.quantity + "\n" +
    "Total: ₹" + getTotal(order);

  if (order.note !== "") {
    summary += "\nNote: " + order.note;
  }
  return summary;
}

function handleOrder(event) {
  event.preventDefault();
  const order = readOrder();
  const error = findError(order);
  get("error").textContent = error;

  if (error !== "") return;

  save(ORDER_KEY, order);
  get("repeat-button").hidden = false;

  // Show the order on the screen
  get("summary").textContent = buildSummary(order);
  get("confirmation").hidden = false;
  get("confirmation").scrollIntoView({ block: "nearest" });
}

// Extra feature: fill the form with the last order
function repeatOrder() {
  const order = load(ORDER_KEY);
  if (!order) return;

  ["name", "phone", "address", "meal", "quantity", "note"].forEach(function (field) {
    get(field).value = order[field];
  });
  document.querySelectorAll("#day-list input").forEach(function (box) {
    box.checked = order.days.includes(box.value);
  });
  showTotal();
}

// ---------- Admin view ----------
function showAdminFields() {
  get("admin-fields").innerHTML = "";

  menu.forEach(function (item, index) {
    ["lunch", "dinner"].forEach(function (meal) {
      const label = document.createElement("label");
      label.textContent = item.day + " " + meal;
      const input = document.createElement("input");
      input.id = meal + "-" + index;
      input.value = item[meal];
      input.maxLength = 100;
      label.appendChild(input);
      get("admin-fields").appendChild(label);
    });
  });
}

function saveMenu(event) {
  event.preventDefault();

  menu = menu.map(function (item, index) {
    return {
      day: item.day,
      lunch: get("lunch-" + index).value.trim() || item.lunch,
      dinner: get("dinner-" + index).value.trim() || item.dinner
    };
  });

  get("admin-status").textContent = save(MENU_KEY, menu) ? "Menu saved." : "Could not save the menu.";
  showMenu();
  showAdminFields();
}

function resetMenu() {
  if (!confirm("Restore the original menu?")) return;
  menu = defaultMenu;
  save(MENU_KEY, menu);
  showMenu();
  showAdminFields();
  get("admin-status").textContent = "Original menu restored.";
}

function toggleAdmin() {
  const form = get("admin-form");
  form.hidden = !form.hidden;
  get("admin-button").setAttribute("aria-expanded", String(!form.hidden));
}

// ---------- Start ----------
get("price-line").textContent = "₹" + PRICE_PER_TIFFIN + " per tiffin. Closed on Sunday.";
createDayBoxes();
showMenu();
showAdminFields();
get("repeat-button").hidden = !load(ORDER_KEY);

get("order-form").addEventListener("submit", handleOrder);
get("order-form").addEventListener("input", function () {
  showTotal();
  get("confirmation").hidden = true; // the old summary no longer matches
});
get("repeat-button").addEventListener("click", repeatOrder);
get("admin-button").addEventListener("click", toggleAdmin);
get("admin-form").addEventListener("submit", saveMenu);
get("reset-button").addEventListener("click", resetMenu);
