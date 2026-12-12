/*
 * common.js – קוד משותף לכל העמודים:
 * מונה העגלה בכותרת, פתיחה וסגירה של התפריט, עיצוב מחירים, בורר כמות והצגת שגיאות בשדות.
 */

const priceFormatter = new Intl.NumberFormat("he-IL", {
  style: "currency",
  currency: "ILS",
  maximumFractionDigits: 0
});

function formatPrice(amount) {
  return priceFormatter.format(amount);
}

/* ---------- מונה העגלה בכותרת ---------- */

function updateCartBadge() {
  const count = getCartCount();
  document.querySelectorAll(".cart-count").forEach((badge) => {
    badge.textContent = count;
    badge.classList.toggle("is-empty", count === 0);
  });
  document.querySelectorAll(".cart-link").forEach((link) => {
    link.setAttribute("aria-label", `עגלת קניות, ${count} פריטים`);
  });
}

/* ---------- תפריט ---------- */

function setupMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const menu = document.getElementById("site-menu");
  if (!toggle || !menu) {
    return;
  }

  function setMenuOpen(isOpen) {
    menu.classList.toggle("is-open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "סגירת התפריט" : "פתיחת התפריט");
  }

  toggle.addEventListener("click", () => {
    setMenuOpen(!menu.classList.contains("is-open"));
  });

  // סגירה בלחיצה על קישור, בלחיצה מחוץ לתפריט או במקש Escape
  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      setMenuOpen(false);
    }
  });
  document.addEventListener("click", (event) => {
    if (!menu.contains(event.target) && !toggle.contains(event.target)) {
      setMenuOpen(false);
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.classList.contains("is-open")) {
      setMenuOpen(false);
      toggle.focus();
    }
  });
}

/* ---------- בורר כמות (כפתורי + ו־ −) ---------- */

/*
 * stepper: אלמנט שמכיל input מסוג number ושני כפתורים עם data-step="1" / data-step="-1".
 * onChange: פונקציה שמקבלת את הערך החדש (כטקסט) בכל שינוי.
 */
function setupQuantityStepper(stepper, onChange) {
  const input = stepper.querySelector("input");
  const buttons = stepper.querySelectorAll("[data-step]");

  function refreshButtons() {
    const value = Number(input.value);
    const min = Number(input.min) || 1;
    const max = Number(input.max) || Infinity;
    buttons.forEach((button) => {
      const step = Number(button.dataset.step);
      button.disabled = step < 0 ? value <= min : value >= max;
    });
  }

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const min = Number(input.min) || 1;
      const max = Number(input.max) || Infinity;
      const current = Number.isInteger(Number(input.value)) ? Number(input.value) : min;
      const next = Math.min(max, Math.max(min, current + Number(button.dataset.step)));
      input.value = next;
      refreshButtons();
      onChange(input.value);
    });
  });

  input.addEventListener("change", () => {
    refreshButtons();
    onChange(input.value);
  });

  refreshButtons();
  return { refresh: refreshButtons };
}

/* ---------- שגיאות בשדות ---------- */

// מציגה הודעה בטקסט ליד השדה (לא רק בצבע) ומסמנת את השדה כשגוי
function showFieldError(field, message) {
  const errorElement = document.getElementById(field.getAttribute("aria-describedby").split(" ")[0]);
  errorElement.textContent = message;
  field.setAttribute("aria-invalid", message ? "true" : "false");
  field.closest(".field")?.classList.toggle("has-error", Boolean(message));
}

/* ---------- הפעלה בכל עמוד ---------- */

document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();
  setupMenu();
  document.querySelectorAll(".current-year").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
});

// אם העגלה השתנתה בלשונית אחרת – מעדכנים גם כאן את המונה
window.addEventListener("storage", (event) => {
  if (event.key === CART_KEY) {
    updateCartBadge();
  }
});
