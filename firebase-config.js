// Kreon Med Desk — Shared Firebase Config, 18-Theme Engine & Utilities
// Connected to Firebase project: Kreon-med-desk

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  runTransaction
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

export const firebaseConfig = {
  apiKey: "AIzaSyBQtU21EJTHdaJDgIRty9IQM39hEFAd5Vw",
  authDomain: "kreon-med-desk.firebaseapp.com",
  projectId: "kreon-med-desk",
  storageBucket: "kreon-med-desk.firebasestorage.app",
  messagingSenderId: "133689091306",
  appId: "1:133689091306:web:65a1b8a2daa39f9c906393"
};

// Super Admin authorized emails (Primary + Backup — dono kaam karenge)
export const SUPER_ADMIN_EMAILS = [
  "empiresaks@gmail.com",
  "atulsingh.as4564@gmail.com"
];

export const HOLD_DURATION_MS = 2 * 60 * 1000; // Strict 2-minute rider hold
export const MAX_OTP_ATTEMPTS = 5;

// 18 Themes controlled strictly by Super Admin (6 Single + 6 Multi + 6 Designer 3D)
export const STORE_THEMES = [
  // Single Colour
  { id: "single-navy", name: "Classic Navy", category: "Single Colour", swatch: "#0f1f3d" },
  { id: "single-emerald", name: "Medical Emerald", category: "Single Colour", swatch: "#065f46" },
  { id: "single-crimson", name: "Red Cross Care", category: "Single Colour", swatch: "#881337" },
  { id: "single-cobalt", name: "Clinical Cobalt", category: "Single Colour", swatch: "#1d4ed8" },
  { id: "single-teal", name: "Pharma Teal", category: "Single Colour", swatch: "#115e59" },
  { id: "single-slate", name: "Minimal Charcoal", category: "Single Colour", swatch: "#1e293b" },

  // Multi-Colour Gradients
  { id: "multi-navy-gold", name: "Navy & Metallic Gold", category: "Multi-Colour", swatch: "linear-gradient(135deg,#070e1a 45%,#d4af37 100%)" },
  { id: "multi-aurora", name: "Aurora Indigo-Cyan", category: "Multi-Colour", swatch: "linear-gradient(135deg,#1e1b4b,#06b6d4)" },
  { id: "multi-sunset", name: "Sunset Violet-Coral", category: "Multi-Colour", swatch: "linear-gradient(135deg,#3b0764,#be123c,#ea580c)" },
  { id: "multi-mint-ocean", name: "Mint & Ocean Pharma", category: "Multi-Colour", swatch: "linear-gradient(135deg,#064e3b,#14b8a6,#1d4ed8)" },
  { id: "multi-saffron-royal", name: "Royal Blue & Saffron", category: "Multi-Colour", swatch: "linear-gradient(135deg,#1e3a8a,#f59e0b)" },
  { id: "multi-plum-rose", name: "Velvet Plum & Rose", category: "Multi-Colour", swatch: "linear-gradient(135deg,#2e1065,#db2777)" },

  // Designer 3D Themes
  { id: "3d-navy-gold", name: "3D Cyber Navy Gold", category: "Designer 3D", swatch: "linear-gradient(145deg,#060d1c,#1a3566,#e6c65c)" },
  { id: "3d-clay-medical", name: "3D Clay Mint Care", category: "Designer 3D", swatch: "linear-gradient(145deg,#047857,#34d399,#d1fae5)" },
  { id: "3d-emerald-glass", name: "3D Emerald Glass", category: "Designer 3D", swatch: "linear-gradient(135deg,#022c22,#0d9488,#38bdf8)" },
  { id: "3d-royal-marble", name: "3D Royal Marble", category: "Designer 3D", swatch: "linear-gradient(145deg,#172554,#2563eb,#fbbf24)" },
  { id: "3d-sunset-prism", name: "3D Sunset Prism", category: "Designer 3D", swatch: "linear-gradient(135deg,#4c0519,#be123c,#fde047)" },
  { id: "3d-titanium-pro", name: "3D Titanium Pro", category: "Designer 3D", swatch: "linear-gradient(145deg,#09090b,#3f3f46,#38bdf8)" }
];

export function applyTheme(themeId) {
  const valid = STORE_THEMES.find(t => t.id === themeId);
  const chosen = valid ? valid.id : "multi-navy-gold";
  document.body.setAttribute("data-theme", chosen);
  return valid || STORE_THEMES.find(t => t.id === "multi-navy-gold");
}

export function getThemeLabel(themeId) {
  const found = STORE_THEMES.find(t => t.id === themeId);
  return found ? `${found.name} (${found.category})` : "Navy & Metallic Gold (Multi-Colour)";
}

export function isFirebaseConfigured() {
  return Boolean(
    firebaseConfig.apiKey &&
    !firebaseConfig.apiKey.includes("PASTE_YOUR_") &&
    firebaseConfig.projectId &&
    !firebaseConfig.projectId.includes("PASTE_YOUR_")
  );
}

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  runTransaction,
  signInWithPopup,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
};

// ================= SHARED HELPERS =================
export function getStoreSlug() {
  const params = new URLSearchParams(window.location.search);
  return (params.get("store") || "").trim().toLowerCase();
}

export function getBaseUrl() {
  const url = new URL(window.location.href);
  const path = url.pathname.replace(/\/[^/]*$/, "/");
  return `${url.origin}${path}`;
}

export function escapeHtml(str) {
  return String(str ?? "").replace(/[&<>"']/g, m => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[m]));
}

export function generateOTP() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function generateOrderCode() {
  return "MED-" + String(Math.floor(100000 + Math.random() * 900000));
}

export function formatTimeLeft(ms) {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

export function formatClock(ts) {
  if (!ts) return "-";
  return new Date(ts).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

export function formatDateTime(ts) {
  if (!ts) return "-";
  return new Date(ts).toLocaleString("en-IN", {
    day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit"
  });
}

export function showToast(msg) {
  let el = document.getElementById("toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
}

export function statusBadgeHtml(status) {
  const map = {
    pending_staff: ["pill-amber", "Staff Check Pending"],
    ready_for_pickup: ["pill-blue", "Accepted • Waiting for Rider"],
    assigned: ["pill-gold", "Rider Confirmed • Pickup Pending"],
    out_for_delivery: ["pill-blue", "Out for Delivery (OTP Required)"],
    delivered: ["pill-green", "Delivered (OTP Verified)"],
    rejected_oos: ["pill-red", "Rejected (Out of Stock)"]
  };
  const [cls, txt] = map[status] || ["pill-navy", status || "Unknown"];
  return `<span class="pill ${cls}">${txt}</span>`;
}

export function buildGpsNavUrl(gps) {
  if (!gps || typeof gps.lat !== "number" || typeof gps.lng !== "number") return "";
  return `https://www.google.com/maps/dir/?api=1&destination=${gps.lat},${gps.lng}`;
}

export function buildAdminShareKitText(store, baseUrl) {
  const slug = encodeURIComponent(store.id);
  const custUrl = `${baseUrl}?store=${slug}`;
  const adminUrl = `${baseUrl}admin.html?store=${slug}`;
  const staffUrl = `${baseUrl}staff.html?store=${slug}`;
  const riderUrl = `${baseUrl}rider.html?store=${slug}`;

  const staffLines = (store.staff || []).length
    ? store.staff.map(s => `  - ${s.name}: Phone ${s.phone} | Passcode ${s.passcode}`).join("\n")
    : "  - Admin Panel me Staff add karein";

  const riderLines = (store.riders || []).length
    ? store.riders.map(r => `  - ${r.name}: Phone ${r.phone} | Passcode ${r.passcode}`).join("\n")
    : "  - Admin Panel me Riders add karein";

  return [
    `*${store.name} — Kreon Med Desk Live Setup*`,
    `Plan: ${store.plan || "Monthly Pro"}`,
    `Theme: ${getThemeLabel(store.theme)}`,
    ``,
    `1. *Customer Store Link (Share with Patients):*`,
    custUrl,
    ``,
    `2. *Owner / Admin Panel:*`,
    adminUrl,
    `Admin Passcode: ${store.adminPasscode || "-"}`,
    store.ownerEmail ? `Owner Gmail Login: ${store.ownerEmail}` : null,
    ``,
    `3. *Staff Counter Panel:*`,
    staffUrl,
    staffLines,
    ``,
    `4. *Delivery Rider Panel (2-Min Lock + OTP + GPS):*`,
    riderUrl,
    riderLines,
    ``,
    `Powered by Kreon Med Desk • AKS Technology`
  ].filter(v => v !== null).join("\n");
}

export function getPaymentWhatsappDigits(store) {
  const raw =
    (store?.paymentWhatsapp || "").trim() ||
    (store?.staff?.[0]?.phone || "").trim() ||
    (store?.phone || "").trim();
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  return digits.length === 10 ? "91" + digits : digits;
}

export function buildStaffWhatsappUrl(store, order) {
  const waNum = getPaymentWhatsappDigits(store);
  const itemsTxt = (order.items || [])
    .map(i => `- ${i.name} x ${i.qty} (Rs.${i.price * i.qty})`)
    .join("\n");
  const lines = [
    `*Prepaid UPI Payment Screenshot*`,
    `Store: ${store?.name || "Medical Store"}`,
    `Order ID: ${order.orderCode}`,
    `Customer: ${order.customerName} (${order.customerPhone})`,
    `Amount Paid: Rs.${order.total}`,
    store?.upiId ? `Paid to UPI: ${store.upiId}` : null,
    ``,
    `Items:`,
    itemsTxt,
    ``,
    `Maine Rs.${order.total} ka Prepaid UPI payment kar diya hai. Payment screenshot niche attach kar raha hoon — please verify karke order accept karein.`
  ].filter(v => v !== null).join("\n");

  return waNum
    ? `https://wa.me/${waNum}?text=${encodeURIComponent(lines)}`
    : `https://wa.me/?text=${encodeURIComponent(lines)}`;
}

export function downloadQrImage(dataUrl, storeSlug) {
  if (!dataUrl) return;
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = `${storeSlug || "medical-store"}-upi-qr.jpg`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export function compressImage(file, maxW, maxH, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = e => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const ratio = Math.min(maxW / img.width, maxH / img.height, 1);
        const w = Math.max(1, Math.round(img.width * ratio));
        const h = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

export function playAlertTune(tone = "chime") {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const sequences = {
      chime: [[880, 0, 0.14], [1174.66, 0.14, 0.22]],
      bell: [[1046.5, 0, 0.12], [1318.5, 0.12, 0.12], [1567.98, 0.24, 0.26]],
      urgent: [[980, 0, 0.1], [740, 0.12, 0.1], [980, 0.24, 0.1], [1240, 0.36, 0.2]],
      soft: [[523.25, 0, 0.18], [659.25, 0.18, 0.26]]
    };

    const notes = sequences[tone] || sequences.chime;
    notes.forEach(([freq, offset, dur]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = tone === "urgent" ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(freq, now + offset);
      gain.gain.setValueAtTime(0.16, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + dur + 0.02);
    });
  } catch (err) {}
}

export function buildDefaultStoreTemplate({ slug, name, ownerEmail, adminPasscode, phone, plan, theme }) {
  return {
    id: slug,
    name: name || "New Medical Store",
    tagline: "100% Genuine Medicines • Fast Home Delivery with OTP Safety",
    address: "Main Market Road • Open 8:00 AM - 10:00 PM",
    phone: phone || "",
    ownerEmail: (ownerEmail || "").trim().toLowerCase(),
    adminPasscode: String(adminPasscode || "482910"),
    plan: plan || "Monthly Pro",
    theme: theme || "3d-navy-gold",
    active: true,
    logo: "",
    banner: "",
    alertTone: "bell",
    upiId: "",
    qrScanner: "",
    paymentWhatsapp: "",
    delivery: {
      baseFee: 25,
      freeAbove: 499,
      packingFee: 10,
      zones: [
        { id: "z1", label: "Zone 1 (0 - 2 km Local)", fee: 20 },
        { id: "z2", label: "Zone 2 (2 - 5 km)", fee: 40 },
        { id: "z3", label: "Zone 3 (5 - 8 km)", fee: 60 },
        { id: "z4", label: "Zone 4 (8 - 10 km Outer)", fee: 80 }
      ]
    },
    catalog: [
      { id: "m1", name: "Dolo 650mg Tablet (15s)", salt: "Paracetamol 650mg • Rack A-1", price: 34, rx: false, inStock: true, img: "" },
      { id: "m2", name: "Pan-D Capsule (15s)", salt: "Pantoprazole + Domperidone • Rack A-4", price: 199, rx: true, inStock: true, img: "" },
      { id: "m3", name: "ORS Electral Powder (21.8g)", salt: "Oral Rehydration Salts • Rack C-1", price: 22, rx: false, inStock: true, img: "" }
    ],
    staff: [
      { id: "s1", name: "Counter Staff 1", phone: "9000000001", passcode: "1122" }
    ],
    riders: [
      { id: "r1", name: "Rider 1", phone: "9000000011", passcode: "2233", deliveredCount: 0 },
      { id: "r2", name: "Rider 2", phone: "9000000022", passcode: "3344", deliveredCount: 0 }
    ],
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
}
