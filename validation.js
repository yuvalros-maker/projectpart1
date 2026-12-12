/*
 * validation.js – פונקציות בדיקה לקלט של המשתמש.
 * כל פונקציה מקבלת ערך ומחזירה הודעת שגיאה, או מחרוזת ריקה אם הערך תקין.
 * אותן פונקציות משמשות גם את הטפסים וגם את "השרת" המדומה (api.js).
 */

const MAX_NOTES_LENGTH = 200;

// אותיות בעברית ובאנגלית, גרש (' או ׳) ומקף
const NAME_PART_PATTERN = /^[א-תa-zA-Z'׳-]+$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
const MOBILE_PATTERN = /^05\d{8}$/;

function validateFullName(value) {
  const name = value.trim();
  if (name === "") {
    return "יש להזין שם מלא.";
  }
  if (name.length > 50) {
    return "השם ארוך מדי (עד 50 תווים).";
  }
  const parts = name.split(/\s+/);
  if (!parts.every((part) => NAME_PART_PATTERN.test(part))) {
    return "השם יכול להכיל רק אותיות, רווחים, מקף או גרש.";
  }
  if (parts.length < 2) {
    return "יש להזין שם פרטי ושם משפחה.";
  }
  if (parts.some((part) => part.replace(/['׳-]/g, "").length < 2)) {
    return "כל חלק בשם צריך להכיל לפחות 2 אותיות.";
  }
  return "";
}

// מסירה רווחים ומקפים, וממירה קידומת ‎+972 לקידומת 0
function normalizePhone(value) {
  let phone = value.replace(/[\s-]/g, "");
  if (phone.startsWith("+972")) {
    phone = "0" + phone.slice(4);
  }
  return phone;
}

function validatePhone(value) {
  const phone = normalizePhone(value);
  if (phone === "") {
    return "יש להזין מספר טלפון.";
  }
  if (!/^\d+$/.test(phone)) {
    return "מספר הטלפון יכול להכיל רק ספרות, רווחים ומקפים.";
  }
  if (!MOBILE_PATTERN.test(phone)) {
    return "יש להזין מספר נייד ישראלי: 10 ספרות שמתחילות ב־05.";
  }
  return "";
}

function validateEmail(value) {
  const email = value.trim();
  if (email === "") {
    return "יש להזין כתובת דוא״ל.";
  }
  if (!EMAIL_PATTERN.test(email)) {
    return "כתובת הדוא״ל אינה תקינה. צריך להופיע בה @ ואחריו שם אתר, למשל gmail.com.";
  }
  return "";
}

function validateStage(value) {
  return value === "" ? "יש לבחור שלב בקורס." : "";
}

function validateNotes(value) {
  return value.length > MAX_NOTES_LENGTH ? `ההערה ארוכה מדי (עד ${MAX_NOTES_LENGTH} תווים).` : "";
}

// כמות: מספר שלם, לפחות 1, ולא יותר מהמקסימום שמותר
function validateQuantity(value, max) {
  const text = String(value).trim();
  if (!/^\d+$/.test(text) || Number(text) < 1) {
    return "הכמות צריכה להיות מספר שלם, 1 או יותר.";
  }
  if (Number(text) > max) {
    return `אפשר להזמין עד ${max} יחידות.`;
  }
  return "";
}

// בדיקת כל פרטי הלקוח יחד. מחזירה אובייקט { שם שדה: הודעת שגיאה } רק עבור שדות שגויים
function validateCustomer(customer) {
  const errors = {
    fullName: validateFullName(customer.fullName),
    phone: validatePhone(customer.phone),
    email: validateEmail(customer.email),
    stage: validateStage(customer.stage),
    notes: validateNotes(customer.notes)
  };
  Object.keys(errors).forEach((field) => {
    if (errors[field] === "") {
      delete errors[field];
    }
  });
  return errors;
}
