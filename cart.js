/*
 * cart.js – עמוד העגלה: הצגת הפריטים, שינוי כמות, הסרה וחישוב הסכום.
 */

const cartStatus = document.getElementById("cart-status");
const cartEmpty = document.getElementById("cart-empty");
const cartContent = document.getElementById("cart-content");
const cartList = document.getElementById("cart-list");
const cartTotal = document.getElementById("cart-total");
const cartItemTemplate = document.getElementById("cart-item-template");

let productsById = {};

function updateTotal() {
  cartTotal.textContent = formatPrice(getCartTotal(getCart()));
}

// מוחקת את הודעת "יש לתקן" כשאין יותר כמויות שגויות בעגלה
function clearStatusIfAllValid() {
  if (!cartList.querySelector('[aria-invalid="true"]')) {
    cartStatus.textContent = "";
  }
}

function showEmptyState() {
  cartContent.hidden = true;
  cartEmpty.hidden = false;
}

// יוצרת שורה בעגלה מתוך התבנית, ומחברת לה את המאזינים לשינוי כמות ולהסרה
function createCartRow(item, index) {
  const product = productsById[item.productId];
  const row = cartItemTemplate.content.firstElementChild.cloneNode(true);
  const productUrl = `product.html?id=${encodeURIComponent(product.id)}`;
  const available = product.stock[item.size] || 0;

  const image = row.querySelector(".cart-item-image");
  image.src = product.image;
  image.alt = "";

  const nameLink = row.querySelector(".cart-item-name a");
  nameLink.href = productUrl;
  nameLink.textContent = product.name;

  row.querySelector(".cart-item-size").textContent = item.size;
  row.querySelector(".cart-item-unit-price").textContent = formatPrice(item.price);
  row.querySelector(".cart-item-line-total").textContent = formatPrice(item.price * item.quantity);

  // מזהים ייחודיים לכל שורה, כדי לקשר בין התווית, השדה והודעת השגיאה
  const input = row.querySelector(".qty-stepper input");
  const label = row.querySelector(".cart-item-quantity label");
  const error = row.querySelector(".field-error");
  input.id = `quantity-${index}`;
  error.id = `quantity-${index}-error`;
  label.htmlFor = input.id;
  input.setAttribute("aria-describedby", error.id);
  input.max = Math.max(1, available);
  input.value = item.quantity;

  setupQuantityStepper(row.querySelector(".qty-stepper"), (value) => {
    const message = validateQuantity(value, available);
    showFieldError(input, message);
    if (message !== "") {
      return; // כמות לא תקינה לא נשמרת, והסכום נשאר לפי הכמות האחרונה התקינה
    }
    const quantity = Number(value);
    updateCartItemQuantity(item.productId, item.size, quantity);
    row.querySelector(".cart-item-line-total").textContent = formatPrice(item.price * quantity);
    updateTotal();
    clearStatusIfAllValid();
  });

  // אם המלאי ירד מתחת לכמות שבעגלה – מציגים הודעה כבר בטעינה
  if (item.quantity > available) {
    showFieldError(input, available === 0
      ? "המידה הזו אזלה מהמלאי. יש להסיר את הפריט."
      : `נשארו רק ${available} יחידות. יש להקטין את הכמות.`);
  }

  const removeButton = row.querySelector(".cart-item-remove");
  removeButton.setAttribute("aria-label", `הסרת ${product.name} במידה ${item.size} מהעגלה`);
  removeButton.addEventListener("click", () => removeRow(row, item));

  return row;
}

function removeRow(row, item) {
  // אחרי ההסרה הפוקוס עובר לשורה הבאה (או הקודמת), כדי שמשתמשי מקלדת לא יאבדו את המקום
  const nextRow = row.nextElementSibling || row.previousElementSibling;
  removeFromCart(item.productId, item.size);
  row.remove();

  if (getCart().length === 0) {
    showEmptyState();
    cartEmpty.querySelector("a").focus();
    return;
  }
  updateTotal();
  clearStatusIfAllValid();
  nextRow.querySelector(".cart-item-remove").focus();
}

// לא ממשיכים להשלמת הזמנה כל עוד יש בעגלה כמות לא תקינה
document.getElementById("checkout-link").addEventListener("click", (event) => {
  const invalidInput = cartList.querySelector('[aria-invalid="true"]');
  if (invalidInput) {
    event.preventDefault();
    cartStatus.textContent = "יש לתקן את הכמויות המסומנות בעגלה לפני השלמת ההזמנה.";
    invalidInput.focus();
  }
});

async function loadCart() {
  let products;
  try {
    products = await fetchProducts();
  } catch (error) {
    cartStatus.textContent = "לא הצלחנו לטעון את העגלה. נסו לרענן את העמוד.";
    return;
  }

  products.forEach((product) => {
    productsById[product.id] = product;
  });

  // פריט של חולצה שכבר לא קיימת בקולקציה מוסר מהעגלה
  const cart = getCart();
  const validItems = cart.filter((item) => productsById[item.productId] && SIZES.includes(item.size));
  if (validItems.length !== cart.length) {
    saveCart(validItems);
  }

  cartStatus.textContent = validItems.length !== cart.length
    ? "חלק מהפריטים הוסרו מהעגלה כי הם כבר לא זמינים בקולקציה."
    : "";

  if (validItems.length === 0) {
    showEmptyState();
    return;
  }

  validItems.forEach((item, index) => {
    cartList.append(createCartRow(item, index));
  });
  updateTotal();
  cartContent.hidden = false;
}

loadCart();
