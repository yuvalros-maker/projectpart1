/*
 * product.js – עמוד חולצה: הצגת הפרטים, בחירת מידה וכמות והוספה לעגלה.
 * החולצה נבחרת לפי הפרמטר id בכתובת, למשל product.html?id=classic-black
 */

const productStatus = document.getElementById("product-status");
const productView = document.getElementById("product-view");
const addToCartForm = document.getElementById("add-to-cart-form");
const sizeList = document.getElementById("size-list");
const sizeOptions = document.getElementById("size-options");
const quantityInput = document.getElementById("quantity");
const stockNote = document.getElementById("stock-note");
const addFeedback = document.getElementById("add-feedback");
const addButton = addToCartForm.querySelector('button[type="submit"]');

const LOW_STOCK_LIMIT = 3;

let currentProduct = null;
let quantityStepper = null;

function getSelectedSize() {
  const checked = sizeList.querySelector('input[name="size"]:checked');
  return checked ? checked.value : "";
}

// כמה יחידות עוד אפשר להוסיף במידה מסוימת (המלאי פחות מה שכבר בעגלה)
function getRemainingForSize(size) {
  const inStock = currentProduct.stock[size] || 0;
  return Math.max(0, inStock - getQuantityInCart(currentProduct.id, size));
}

function showNotFound() {
  productStatus.textContent = "החולצה שחיפשת לא נמצאה. ";
  const link = document.createElement("a");
  link.href = "index.html#collection";
  link.textContent = "חזרה לקולקציה";
  productStatus.append(link);
}

/* ---------- הצגת החולצה ---------- */

function renderSizeOptions() {
  SIZES.forEach((size) => {
    const available = (currentProduct.stock[size] || 0) > 0;

    const label = document.createElement("label");
    label.className = "size-option";

    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "size";
    radio.value = size;
    radio.disabled = !available;

    const text = document.createElement("span");
    text.textContent = size;
    text.dir = "ltr";

    label.append(radio, text);
    if (!available) {
      const soldOutText = document.createElement("span");
      soldOutText.className = "visually-hidden";
      soldOutText.textContent = " (אזלה)";
      label.append(soldOutText);
      label.title = "המידה אזלה מהמלאי";
    }
    sizeList.append(label);
  });
}

function renderProduct() {
  document.title = `MFKDT | ${currentProduct.name}`;
  document.getElementById("product-name").textContent = currentProduct.name;
  document.getElementById("product-price").textContent = formatPrice(currentProduct.price);
  document.getElementById("product-description").textContent = currentProduct.description;

  const image = document.getElementById("product-image");
  image.src = currentProduct.image;
  image.alt = currentProduct.name;

  renderSizeOptions();

  const soldOut = SIZES.every((size) => (currentProduct.stock[size] || 0) === 0);
  if (soldOut) {
    addButton.disabled = true;
    addButton.textContent = "אזל מהמלאי";
    quantityInput.disabled = true;
    stockNote.textContent = "החולצה אזלה מהמלאי בכל המידות.";
  }

  productStatus.textContent = "";
  productView.hidden = false;
}

/* ---------- עדכונים בזמן הבחירה ---------- */

// מעדכן את המקסימום של בורר הכמות ואת ההודעה על מלאי נמוך לפי המידה שנבחרה
function updateStockInfo() {
  const size = getSelectedSize();
  if (size === "") {
    return;
  }
  const remaining = getRemainingForSize(size);
  quantityInput.max = Math.max(1, remaining);

  if (remaining === 0) {
    stockNote.textContent = "כל היחידות שבמלאי במידה זו כבר נמצאות בעגלה שלך.";
  } else if (remaining <= LOW_STOCK_LIMIT) {
    stockNote.textContent = `נשארו רק ${remaining} יחידות במידה זו.`;
  } else {
    stockNote.textContent = "";
  }
  quantityStepper.refresh();
}

function validateQuantityField() {
  const size = getSelectedSize();
  const max = size ? getRemainingForSize(size) : Number(quantityInput.max);

  let message;
  if (size && max === 0) {
    message = "אי אפשר להוסיף עוד יחידות במידה זו.";
  } else {
    message = validateQuantity(quantityInput.value, max);
  }
  showFieldError(quantityInput, message);
  return message === "";
}

function validateSizeField() {
  const message = getSelectedSize() === "" ? "יש לבחור מידה." : "";
  showFieldError(sizeOptions, message);
  return message === "";
}

function showAddedFeedback(size, quantity) {
  addFeedback.replaceChildren();
  addFeedback.classList.remove("is-visible");

  const text = document.createElement("span");
  text.textContent = `נוסף לעגלה: ${currentProduct.name}, מידה ${size}, כמות ${quantity}. `;

  const link = document.createElement("a");
  link.href = "cart.html";
  link.textContent = "מעבר לעגלה";

  addFeedback.append(text, link);
  // הפעלה מחדש של האנימציה גם בהוספה חוזרת
  void addFeedback.offsetWidth;
  addFeedback.classList.add("is-visible");
}

/* ---------- מאזינים לאירועים ---------- */

function setupEvents() {
  sizeList.addEventListener("change", () => {
    validateSizeField();
    addFeedback.replaceChildren();
    updateStockInfo();
    if (quantityInput.getAttribute("aria-invalid") === "true") {
      validateQuantityField();
    }
  });

  quantityStepper = setupQuantityStepper(document.querySelector(".qty-stepper"), () => {
    validateQuantityField();
  });

  addToCartForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addFeedback.replaceChildren();

    const sizeIsValid = validateSizeField();
    const quantityIsValid = validateQuantityField();
    if (!sizeIsValid) {
      sizeList.querySelector("input:not(:disabled)")?.focus();
      return;
    }
    if (!quantityIsValid) {
      quantityInput.focus();
      return;
    }

    const size = getSelectedSize();
    const quantity = Number(quantityInput.value);
    addToCart(currentProduct.id, size, quantity, currentProduct.price);

    showAddedFeedback(size, quantity);
    quantityInput.value = 1;
    updateStockInfo();
  });
}

/* ---------- טעינת העמוד ---------- */

async function loadProduct() {
  const productId = new URLSearchParams(window.location.search).get("id");
  if (!productId) {
    showNotFound();
    return;
  }

  try {
    currentProduct = await fetchProduct(productId);
  } catch (error) {
    productStatus.textContent = "לא הצלחנו לטעון את פרטי החולצה. נסו לרענן את העמוד.";
    return;
  }

  if (!currentProduct) {
    showNotFound();
    return;
  }

  // המקסימום ההתחלתי, עד שנבחרת מידה: המלאי הגדול ביותר מבין המידות
  quantityInput.max = Math.max(1, ...SIZES.map((size) => currentProduct.stock[size] || 0));
  renderProduct();
  setupEvents();
}

loadProduct();
