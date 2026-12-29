// Kreon Med Desk — Shared Firebase Configuration & Utilities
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

// Super Admin authorized email(s) — ONLY these Google/Email accounts can open superadmin.html
export const SUPER_ADMIN_EMAILS = [
  "atulsingh.as4564@gmail.com"
];

export const HOLD_DURATION_MS = 2 * 60 * 1000; // Strict 2-minute rider hold
export const MAX_OTP_ATTEMPTS = 5;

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
  window.__toastTimer = setTimeout(() => el.classList.remove("show"), 3000);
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

// Selectable Order Alert Tunes (Web Audio API — zero external MP3 dependencies)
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
  } catch (err) {
    // Ignore autoplay restrictions before user interaction
  }
}

export function buildDefaultStoreTemplate({ slug, name, ownerEmail, adminPasscode, phone, plan }) {
  return {
    id: slug,
    name: name || "New Medical Store",
    tagline: "100% Genuine Medicines • Fast Home Delivery with OTP Safety",
    address: "Main Market Road • Open 8:00 AM - 10:00 PM",
    phone: phone || "",
    ownerEmail: (ownerEmail || "").trim().toLowerCase(),
    adminPasscode: String(adminPasscode || "482910"),
    plan: plan || "Monthly Pro",
    active: true,
    logo: "",
    banner: "",
    alertTone: "bell",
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
