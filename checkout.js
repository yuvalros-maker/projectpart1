/*
 * checkout.js – עמוד הפרטים האישיים והשלמת ההזמנה (השירות המרכזי של האתר).
 * בדיקת הטופס, שליחת ההזמנה ל"שרת", טיפול בתשובות השונות והצגת אישור ההזמנה.
 */

const checkoutStatus = document.getElementById("checkout-status");
const checkoutEmpty = document.getElementById("checkout-empty");
const checkoutForm = document.getElementById("checkout-form");
const checkoutIntro = document.getElementById("checkout-intro");
const formStatus = document.getElementById("form-status");
const submitButton = document.getElementById("submit-order");
const notesInput = document.getElementById("notes");
const notesCounter = document.getElementById("notes-counter");
const confirmationSection = document.getElementById("order-confirmation");

const REQUEST_ID_KEY = "mfkdt-request-id";
const SUBMIT_TEXT = submitButton.textContent;

// לכל שדה בטופס – פונקציית הבדיקה שלו (מתוך validation.js)
const FIELD_VALIDATORS = {
  fullName: validateFullName,
  phone: validatePhone,
  email: validateEmail,
  stage: validateStage,
  notes: validateNotes
};

let productsById = {};
let isSubmitting = false;

/*
 * מזהה ייחודי לניסיון ההזמנה. נשמר עד שההזמנה מצליחה,
 * כך שאם שולחים שוב אחרי תקלה – השרת מזהה שזו אותה הזמנה ולא יוצר כפילות.
 */
function getRequestId() {
  let requestId = sessionStorage.getItem(REQUEST_ID_KEY);
  if (!requestId) {
    requestId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    sessionStorage.setItem(REQUEST_ID_KEY, requestId);
  }
  return requestId;
}

/* ---------- סיכום ההזמנה ---------- */

function createSummaryItem(name, size, quantity, lineTotal) {
  const li = document.createElement("li");
  li.className = "summary-item";

  const details = document.createElement("span");
  details.textContent = `${name} · מידה ${size} · כמות ${quantity}`;

  const price = document.createElement("span");
  price.className = "summary-item-price";
  price.textContent = formatPrice(lineTotal);

  li.append(details, price);
  return li;
}

function renderSummary() {
  const cart = getCart();
  const list = document.getElementById("summary-list");
  list.replaceChildren(...cart.map((item) =>
    createSummaryItem(productsById[item.productId].name, item.size, item.quantity, item.price * item.quantity)
  ));
  document.getElementById("summary-total").textContent = formatPrice(getCartTotal(cart));
}

/* ---------- בדיקת הטופס ---------- */

function validateField(field) {
  const message = FIELD_VALIDATORS[field.name](field.value);
  showFieldError(field, message);
  return message === "";
}

// בודקת את כל השדות ומחזירה את השדות השגויים
function validateForm() {
  return Object.keys(FIELD_VALIDATORS)
    .map((name) => checkoutForm.elements[name])
    .filter((field) => !validateField(field));
}

function readCustomer() {
  const customer = {};
  Object.keys(FIELD_VALIDATORS).forEach((name) => {
    customer[name] = checkoutForm.elements[name].value.trim();
  });
  return customer;
}

function updateNotesCounter() {
  const length = notesInput.value.length;
  notesCounter.textContent = `${length} / ${MAX_NOTES_LENGTH}`;
  notesCounter.classList.toggle("is-over", length > MAX_NOTES_LENGTH);
}

/* ---------- הודעות למשתמש ---------- */

function showFormMessage(text, details = [], link = null) {
  formStatus.replaceChildren();
  formStatus.className = "form-status is-error";

  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  formStatus.append(paragraph);

  if (details.length > 0) {
    const list = document.createElement("ul");
    details.forEach((detail) => {
      const li = document.createElement("li");
      li.textContent = detail;
      list.append(li);
    });
    formStatus.append(list);
  }
  if (link) {
    const a = document.createElement("a");
    a.href = link.href;
    a.textContent = link.text;
    formStatus.append(a);
  }
}

function clearFormMessage() {
  formStatus.replaceChildren();
  formStatus.className = "form-status";
}

function setSubmitting(submitting) {
  isSubmitting = submitting;
  submitButton.disabled = submitting;
  submitButton.textContent = submitting ? "שולח את ההזמנה..." : SUBMIT_TEXT;
  checkoutForm.setAttribute("aria-busy", String(submitting));
}

function showEmptyCart() {
  checkoutForm.hidden = true;
  checkoutEmpty.hidden = false;
}

/* ---------- טיפול בתשובת השרת ---------- */

function showConfirmation(order) {
  clearCart();
  sessionStorage.removeItem(REQUEST_ID_KEY);

  document.getElementById("order-number").textContent = order.orderNumber;
  document.getElementById("confirmation-list").replaceChildren(...order.items.map((item) =>
    createSummaryItem(item.name, item.size, item.quantity, item.lineTotal)
  ));
  document.getElementById("confirmation-total").textContent = formatPrice(order.total);

  // הטופס מוחלף באישור, באותו עמוד
  checkoutForm.hidden = true;
  checkoutIntro.hidden = true;
  confirmationSection.hidden = false;
  window.scrollTo({ top: 0 });
  document.getElementById("confirmation-title").focus();
}

function handlePriceChange(changes) {
  // מעדכנים את העגלה למחירים החדשים ומציגים אותם. שליחה נוספת = אישור המחיר החדש
  changes.forEach((change) => updateCartItemPrice(change.productId, change.size, change.newPrice));
  renderSummary();
  showFormMessage(
    "המחיר של חלק מהחולצות השתנה מאז שהוספת אותן לעגלה. הסכום בסיכום עודכן:",
    changes.map((change) =>
      `${change.name} (מידה ${change.size}): ${formatPrice(change.oldPrice)} ← ${formatPrice(change.newPrice)}`),
    null
  );
  formStatus.append("כדי לאשר את המחיר החדש, לחצו שוב על שליחת ההזמנה.");
}

function handleServerResponse(response) {
  if (response.ok) {
    showConfirmation(response.order);
    return;
  }

  switch (response.reason) {
    case "INVALID_DATA":
      Object.keys(response.fieldErrors).forEach((name) => {
        showFieldError(checkoutForm.elements[name], response.fieldErrors[name]);
      });
      showFormMessage("ההזמנה לא נשמרה. יש לתקן את השדות המסומנים.");
      break;

    case "OUT_OF_STOCK":
      showFormMessage(
        "ההזמנה לא נשמרה, כי חלק מהפריטים אינם זמינים בכמות שבחרת:",
        response.items.map((item) =>
          `${item.name} (מידה ${item.size}): ${item.available === 0 ? "אזל מהמלאי" : `נשארו ${item.available} יחידות`}`),
        { href: "cart.html", text: "מעבר לעגלה לשינוי הכמות או המידה" }
      );
      break;

    case "PRICE_CHANGED":
      handlePriceChange(response.changes);
      break;

    case "EMPTY_CART":
      showEmptyCart();
      break;

    default:
      showFormMessage("אירעה שגיאה לא צפויה. נסו שוב.");
  }
}

/* ---------- שליחת הטופס ---------- */

async function handleSubmit(event) {
  event.preventDefault();
  if (isSubmitting) {
    return; // מונע שליחה כפולה
  }
  clearFormMessage();

  const cart = getCart();
  if (cart.length === 0) {
    showEmptyCart();
    return;
  }

  const invalidFields = validateForm();
  if (invalidFields.length > 0) {
    showFormMessage(invalidFields.length === 1
      ? "יש לתקן שדה אחד שמסומן בטופס."
      : `יש לתקן ${invalidFields.length} שדות שמסומנים בטופס.`);
    invalidFields[0].focus();
    return;
  }

  setSubmitting(true);
  let response;
  try {
    response = await submitOrder({
      requestId: getRequestId(),
      customer: readCustomer(),
      items: cart.map(({ productId, size, quantity, price }) => ({ productId, size, quantity, price }))
    });
  } catch (error) {
    // אין תשובה מהשרת. הנתונים נשארים בטופס, ואפשר לנסות שוב בלי ליצור הזמנה כפולה
    setSubmitting(false);
    showFormMessage("אין תשובה מהשרת. בדקו את החיבור לאינטרנט ולחצו שוב על שליחת ההזמנה.");
    return;
  }

  setSubmitting(false);
  handleServerResponse(response);
}

/* ---------- מאזינים לאירועים ---------- */

function setupFormEvents() {
  Object.keys(FIELD_VALIDATORS).forEach((name) => {
    const field = checkoutForm.elements[name];

    // בדיקה כשהמשתמש יוצא מהשדה
    field.addEventListener("blur", () => {
      if (field.value !== "" || field.getAttribute("aria-invalid") === "true") {
        validateField(field);
      }
    });

    // אם השדה כבר מסומן כשגוי – בודקים שוב בזמן ההקלדה, כדי שההודעה תיעלם ברגע שהערך תקין
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") {
        validateField(field);
      }
    });
  });

  // select מעדכן ערך באירוע change
  checkoutForm.elements.stage.addEventListener("change", () => validateField(checkoutForm.elements.stage));

  notesInput.addEventListener("input", updateNotesCounter);
  checkoutForm.addEventListener("submit", handleSubmit);
}

/* ---------- טעינת העמוד ---------- */

async function initCheckout() {
  if (getCart().length === 0) {
    checkoutStatus.textContent = "";
    showEmptyCart();
    return;
  }

  try {
    const products = await fetchProducts();
    products.forEach((product) => {
      productsById[product.id] = product;
    });
  } catch (error) {
    checkoutStatus.textContent = "לא הצלחנו לטעון את פרטי ההזמנה. נסו לרענן את העמוד.";
    return;
  }

  // פריטים של חולצות שכבר לא קיימות מוסרים מהעגלה
  const cart = getCart().filter((item) => productsById[item.productId]);
  saveCart(cart);
  if (cart.length === 0) {
    checkoutStatus.textContent = "";
    showEmptyCart();
    return;
  }

  renderSummary();
  setupFormEvents();
  updateNotesCounter();
  checkoutStatus.textContent = "";
  checkoutForm.hidden = false;
}

initCheckout();
