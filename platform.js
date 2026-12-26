// منصة El Husseiny English - الملف المشترك لكل الصفحات (Firebase)
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth, signInAnonymously, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, setPersistence, browserLocalPersistence, browserSessionPersistence } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore, collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, serverTimestamp, query, where } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
// تطبيق منفصل لدخول الطلاب بالكود (هوية مجهولة لكل جهاز) حتى لا يتعارض مع دخول المعلم أو طلاب السنتر
export const onlineApp = initializeApp(firebaseConfig, "online");
export const onlineAuth = getAuth(onlineApp);
export const onlineDb = getFirestore(onlineApp);
export { signInAnonymously, updateDoc, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, setPersistence, browserLocalPersistence, browserSessionPersistence, collection, doc, getDoc, getDocs, setDoc, addDoc, serverTimestamp, query, where };

// ===== أسماء المجموعات في قاعدة البيانات =====
export const COL = {
  students: "platform_students",
  groups: "platform_groups",
  lessons: "platform_lessons",
  records: "platform_records",
  online: "platform_online",
  lessonsPrivate: "platform_lessons_private",
  payments: "platform_payments",
  settings: "platform_settings",
  visitor: "platform_visitor",
  codes: "platform_codes",
  access: "platform_access",
  attempts: "platform_attempts",
  honor: "platform_honor",
  honorMe: "platform_honor_me",
  centerVideos: "platform_center_videos",
  views: "platform_views",
  notifs: "platform_notifs",
  notifRead: "platform_notif_read",
  reviews: "platform_reviews",
  celebration: "platform_celebration"
};
export const DEFAULT_WALLET = "01011987141";

// ===== نظام الـ Coins (عدّل القيم من هنا فقط) =====
export const COIN_RULES = { attendance: 1, homework: 1, dictation: 1, paper: 1, electronic: 1, behavior: 1 };

export const STUDENT_DOMAIN = "students.elhusseiny.app";
export const sKey = (id) => String(id || "").trim().toLowerCase();               // مفتاح الطالب (معرّف المستند)
export const studentEmail = (id) => `${sKey(id)}@${STUDENT_DOMAIN}`;
export const studentPass = (id) => `EH#${String(id || "").trim().toUpperCase()}`;

const num = (v) => { const n = parseFloat(String(v ?? "").split("/")[0]); return isNaN(n) ? 0 : n; };

// يحسب coins الحصة الواحدة من سجل الطالب (الأساسي + مكافأة المعلم)
// الدرجات النهائية الثابتة: الإملاء من 10، والاختبار الورقي من 15
export const FULL_MARKS = { paper: 15, dictation: 10 };
const scoreOf = (v) => { const n = parseFloat(String(v ?? "").split("/")[0]); return isNaN(n) ? 0 : n; };
// قواعد العملات الجديدة (ruleV = 2): الواجب "كامل" فقط، والإملاء والورقي بالدرجة الكاملة فقط.
// السجلات القديمة (بدون ruleV أو ruleV = 1) تحتفظ بقواعدها القديمة كما هي.
export const earned = {
  attendance: (r) => !!r && r.attendance === "حاضر",
  homework: (r) => !!r && (r.ruleV >= 2 ? r.homework === "كامل" : !!r.homework && r.homework !== "لم يسلم" && r.homework !== "غير كامل"),
  dictation: (r) => !!r && (r.ruleV >= 2 ? scoreOf(r.dictation) >= FULL_MARKS.dictation : String(r.dictation ?? "").trim() !== "" && scoreOf(r.dictation) > 0),
  paper: (r) => !!r && (r.ruleV >= 2 ? scoreOf(r.paper) >= FULL_MARKS.paper : String(r.paper ?? "").trim() !== "" && scoreOf(r.paper) > 0),
  electronic: (r) => !!r && r.electronic === "تم",
  behavior: (r) => !!r && r.ruleV >= 2 && r.behavior === "ملتزم"      // عملة للملتزم فقط (الحصص الجديدة)
};
// نقاط الترتيب = درجات الإملاء والورقي − (واجب غير كامل 1، لم يسلم 3، سلوك غير ملتزم 2)، ولا تقل عن صفر
export function pointsOf(recs) {
  let gain = 0, lost = 0;
  for (const r of recs || []) {
    if (!r || r.isAward) continue;
    gain += scoreOf(r.paper) + scoreOf(r.dictation);
    lost += (r.homework === "غير كامل" ? 1 : 0) + (r.homework === "لم يسلم" ? 3 : 0) + (r.behavior === "غير ملتزم" ? 2 : 0);
  }
  return { points: Math.max(0, gain - lost), gain, lost };
}
export function baseCoins(r) {
  if (!r) return 0;
  let c = 0;
  for (const k of Object.keys(earned)) if (earned[k](r)) c += COIN_RULES[k];
  return c;
}
export const totalCoins = (r) => baseCoins(r) + (parseFloat(r?.bonus) || 0);

// معرّف حصة ثابت من (القسم + الصف + المجموعة + اسم الحصة) حتى لا تختلط الحصص بين الجروبات
export function lessonId(category, grade, group, name) {
  const s = [category, grade, group, name].join("|");
  let h1 = 5381, h2 = 52711;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = ((h1 * 33) ^ c) >>> 0; h2 = ((h2 * 31) + c) >>> 0; }
  return `${category}_${h1.toString(36)}${h2.toString(36)}`;
}

export function ytId(url) {
  const m = String(url || "").match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : "";
}
export function ytEmbed(url) {
  if (!url) return "";
  const m = String(url).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
  // rel=0: يقلل الفيديوهات المقترحة (من نفس القناة فقط) | modestbranding: يخفي شعار يوتيوب | iv_load_policy=3: يخفي التعليقات المنبثقة
  return m ? `https://www.youtube.com/embed/${m[1]}?rel=0&modestbranding=1&iv_load_policy=3&playsinline=1&enablejsapi=1` : "";
}

// عند انتهاء الفيديو نوقفه ونعيده للصورة الأولى حتى لا تظهر شاشة الفيديوهات المقترحة
let ytApiPromise = null;
function loadYtApi() {
  if (window.YT && window.YT.Player) return Promise.resolve();
  if (!ytApiPromise) {
    ytApiPromise = new Promise((res) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { if (prev) prev(); res(); };
      const sc = document.createElement("script");
      sc.src = "https://www.youtube.com/iframe_api"; sc.async = true; sc.onerror = () => res();
      document.head.appendChild(sc);
    });
  }
  return ytApiPromise;
}
export async function protectYouTube(root = document) {
  const frames = Array.from(root.querySelectorAll('iframe[src*="youtube.com/embed"]'));
  if (!frames.length) return;
  await loadYtApi();
  if (!(window.YT && window.YT.Player)) return;
  frames.forEach((f) => {
    if (f.dataset.ytProtected) return;
    f.dataset.ytProtected = "1";
    try { new window.YT.Player(f, { events: { onStateChange: (e) => { if (e.data === 0) { try { e.target.stopVideo(); } catch (_) {} } } } }); } catch (_) {}
  });
}
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const authReady = () => new Promise((res) => { const u = onAuthStateChanged(auth, (user) => { u(); res(user); }); });
const isStudentUser = (u) => !!u && (u.email || "").endsWith("@" + STUDENT_DOMAIN);

// ===== دخول الطالب بالـ ID =====
// حروف وأرقام متشابهة (O/0 و I/1 و L/1): نجرّب بدائل بسيطة لو الطالب اختلط عليه الأمر
const AMBIG = { O: ["0"], "0": ["O"], I: ["1"], L: ["1"], "1": ["I", "L"] };
function idVariants(id) {
  const base = String(id || "").trim().toUpperCase();
  const out = new Set([base]);
  for (let i = 0; i < base.length; i++) { (AMBIG[base[i]] || []).forEach((a) => out.add(base.slice(0, i) + a + base.slice(i + 1))); }
  return Array.from(out).slice(0, 5);
}
export async function studentLogin(id, remember) {
  await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
  let cred = null, usedId = id, lastErr = null;
  for (const v of idVariants(id)) {
    try { cred = await signInWithEmailAndPassword(auth, studentEmail(v), studentPass(v)); usedId = v; break; }
    catch (e) {
      lastErr = e;
      if (!["auth/invalid-credential", "auth/user-not-found", "auth/wrong-password", "auth/invalid-email"].includes(e.code)) throw e;
    }
  }
  if (!cred) throw lastErr;
  const snap = await getDoc(doc(db, COL.students, sKey(usedId)));
  if (!snap.exists() || snap.data().uid !== cred.user.uid) { await signOut(auth); throw { code: "app/not-found" }; }
  if (snap.data().isBanned) { await signOut(auth); throw { code: "app/banned" }; }
  return snap.data();
}

// يحمّل الطالب المسجل دخوله أو يحوّله لبوابة الدخول
export async function requireStudent() {
  const user = await authReady();
  if (!isStudentUser(user)) { location.replace("gateway.html"); return new Promise(() => {}); }
  try {
    const snap = await getDoc(doc(db, COL.students, user.email.split("@")[0]));
    if (!snap.exists() || snap.data().isBanned) { await signOut(auth); location.replace("gateway.html"); return new Promise(() => {}); }
    return snap.data();
  } catch (e) { location.replace("gateway.html"); return new Promise(() => {}); }
}

export async function logout() { await signOut(auth); location.href = "gateway.html"; }

export async function myRecords(student) {
  const q = query(collection(db, COL.records), where("studentKey", "==", sKey(student.id)));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function myLessons(student, category = "center") {
  const q = query(collection(db, COL.lessons), where("category", "==", category), where("grade", "==", student.grade));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    .filter((l) => l.group === "عام" || l.group === student.group)
    .sort((a, b) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0));
}

export function stageOf(grade) {
  if (/الابتدائي/.test(grade)) return "المرحلة الابتدائية / Primary";
  if (/الإعدادي/.test(grade)) return "المرحلة الإعدادية / Preparatory";
  if (/الثانوي/.test(grade)) return "المرحلة الثانوية / Secondary";
  return "";
}
export function levelOf(coins) {
  if (coins >= 30) return { name: "المستوى الذهبي 🌟", tag: "رصيد ممتاز" };
  if (coins >= 10) return { name: "المستوى الفضي 🥈", tag: "رصيد جيد" };
  return { name: "المستوى البرونزي 🥉", tag: "ابدأ الجمع" };
}

// ===== حسابات الأونلاين =====
export async function onlineLogin(email, pass, remember) {
  await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
  return signInWithEmailAndPassword(auth, email, pass);
}
export async function onlineSignup(email, pass, name) {
  const cred = await createUserWithEmailAndPassword(auth, email, pass);
  await setDoc(doc(db, COL.online, cred.user.uid), { email, name: name || "", active: false, createdAt: new Date() });
  return cred.user;
}
// يعيد { user, active, unlocked, until } أو يحوّل للبوابة. الطالب المسجل بالسنتر مع اشتراك أونلاين يُقبل أيضاً.
export async function requireOnline() {
  const user = await authReady();
  if (!user) { location.replace("gateway.html"); return new Promise(() => {}); }
  try {
    if (isStudentUser(user)) {
      const s = await getDoc(doc(db, COL.students, user.email.split("@")[0]));
      const d = s.exists() ? s.data() : null;
      return { user, isStudent: true, active: !!(d && d.isPaidOnline && !d.isBanned), unlocked: [], until: null, name: d?.name || "", grade: d?.grade || "" };
    }
    const o = await getDoc(doc(db, COL.online, user.uid));
    const d = o.exists() ? o.data() : null;
    const until = d?.activeUntil?.toMillis ? d.activeUntil.toMillis() : null;
    const sub = !!(d && d.active && (!until || until > Date.now()));
    return { user, isStudent: false, active: sub, unlocked: Array.isArray(d?.unlocked) ? d.unlocked : [], until, name: d?.name || "", grade: "" };
  } catch (e) { location.replace("gateway.html"); return new Promise(() => {}); }
}
export async function onlineLessons() {
  const snap = await getDocs(query(collection(db, COL.lessons), where("category", "==", "online")));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0));
}

// ===== إعدادات الدفع والمحتوى الخاص بالحصص والزوار =====
export async function getOnlineSettings() {
  try { const s = await getDoc(doc(db, COL.settings, "online")); return s.exists() ? s.data() : {}; } catch (e) { return {}; }
}
export async function getLessonPrivate(lid) {            // يرمي permission-denied لو الطالب غير مشترك
  const s = await getDoc(doc(db, COL.lessonsPrivate, lid));
  return s.exists() ? s.data() : null;
}
export async function submitPayment(user, d) {
  return addDoc(collection(db, COL.payments), {
    uid: user.uid, email: user.email || "", name: d.name || "", plan: d.plan,
    lessonId: d.lessonId || "", lessonTitle: d.lessonTitle || "", amount: Number(d.amount) || 0,
    fromPhone: d.fromPhone, ref: d.ref || "", status: "pending", createdAt: serverTimestamp()
  });
}
export async function myPayments(user) {
  const snap = await getDocs(query(collection(db, COL.payments), where("uid", "==", user.uid)));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
}
export async function visitorItems() {
  const snap = await getDocs(collection(db, COL.visitor));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0));
}
export const safeUrl = (u) => (/^https?:\/\//i.test(String(u || "").trim()) ? String(u).trim() : "");
export const driveImage = (u) => {
  const m = String(u || "").match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]+)/);
  return m ? `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1200` : u;
};


// ===== مشغّل فيديو آمن: يخفي أزرار يوتيوب (مشاركة، مقترحات، شعار، عنوان) ويستبدلها بأزرار تحكم خاصة بالمنصة =====
const SP_CSS = `
.sp{border-radius:16px;overflow:hidden;background:#000;border:1px solid #334155;user-select:none;-webkit-user-select:none}
.sp-stage{position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;background:#000}
.sp-frame{position:absolute;left:0;width:100%;top:calc(-1 * max(16%, 64px));height:calc(100% + 2 * max(16%, 64px));border:0;pointer-events:none}
.sp-shield{position:absolute;inset:0;z-index:10;cursor:pointer}
.sp-big{position:absolute;inset:0;z-index:11;display:flex;align-items:center;justify-content:center;pointer-events:none;transition:opacity .2s}
.sp-big span{width:72px;height:72px;border-radius:50%;background:rgba(251,191,36,.95);color:#0b132b;display:flex;align-items:center;justify-content:center;font-size:26px;box-shadow:0 8px 24px rgba(0,0,0,.4)}
.sp.playing .sp-big{opacity:0}
.sp-bar{display:flex;align-items:center;gap:10px;padding:8px 12px;background:#0f172a;color:#fff;direction:ltr}
.sp-bar button{background:none;border:0;color:#fbbf24;font-size:16px;cursor:pointer;padding:4px 6px;line-height:1}
.sp-seek{flex:1;min-width:60px;accent-color:#fbbf24;height:4px;cursor:pointer}
.sp-time{font-size:11px;font-weight:700;white-space:nowrap;color:#cbd5e1}
.sp-speed{background:#1e293b;color:#fbbf24;border:1px solid #334155;border-radius:6px;font-size:11px;padding:2px 4px}
.sp:fullscreen{display:flex;flex-direction:column;justify-content:center;border-radius:0;border:0}
.sp:fullscreen .sp-stage{width:min(100vw, calc((100vh - 56px) * 16 / 9));margin:0 auto}
`;
function injectSpCss() {
  if (document.getElementById("sp-css")) return;
  const st = document.createElement("style");
  st.id = "sp-css"; st.textContent = SP_CSS;
  document.head.appendChild(st);
}

export function secureVideoHtml(url) {
  const id = ytId(url);
  if (!id) return "";
  const src = `https://www.youtube.com/embed/${id}?controls=0&rel=0&modestbranding=1&iv_load_policy=3&playsinline=1&enablejsapi=1&fs=0&disablekb=1&origin=${encodeURIComponent(location.origin)}`;
  return `<div class="sp">
    <div class="sp-stage">
      <iframe class="sp-frame" src="${src}" title="Lesson video" allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin" tabindex="-1"></iframe>
      <div class="sp-shield"></div>
      <div class="sp-big"><span><i class="fa-solid fa-play" style="margin-left:4px"></i></span></div>
    </div>
    <div class="sp-bar">
      <button type="button" class="sp-play" aria-label="Play"><i class="fa-solid fa-play"></i></button>
      <input type="range" class="sp-seek" min="0" max="1000" value="0" aria-label="Seek">
      <span class="sp-time">0:00 / 0:00</span>
      <button type="button" class="sp-mute" aria-label="Mute"><i class="fa-solid fa-volume-high"></i></button>
      <select class="sp-speed" aria-label="Speed"><option value="0.75">0.75x</option><option value="1" selected>1x</option><option value="1.25">1.25x</option><option value="1.5">1.5x</option><option value="2">2x</option></select>
      <button type="button" class="sp-full" aria-label="Fullscreen"><i class="fa-solid fa-expand"></i></button>
    </div>
  </div>`;
}

function spFallback(box) {
  // لو تعذر تحميل واجهة يوتيوب: مشغّل عادي مع غطاء على الشريط العلوي فقط
  const f = box.querySelector(".sp-frame");
  f.style.cssText = "pointer-events:auto;top:0;height:100%";
  f.src = f.src.replace("controls=0", "controls=1").replace("fs=0", "fs=1");
  box.querySelector(".sp-bar").style.display = "none";
  box.querySelector(".sp-big").remove();
  box.querySelector(".sp-shield").style.cssText = "position:absolute;top:0;left:0;right:0;height:56px;cursor:default";
}

function spSetup(box) {
  const q = (s) => box.querySelector(s);
  const frame = q(".sp-frame"), playBtn = q(".sp-play"), seek = q(".sp-seek"), timeEl = q(".sp-time");
  const muteBtn = q(".sp-mute"), speed = q(".sp-speed"), fullBtn = q(".sp-full"), shield = q(".sp-shield");
  const canFull = !!(box.requestFullscreen || box.webkitRequestFullscreen);
  if (!canFull) fullBtn.style.display = "none";
  let player, timer = null, dragging = false;
  const fmt = (t) => { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"); };
  const icon = (btn, cls) => { btn.innerHTML = `<i class="fa-solid ${cls}"></i>`; };
  const tick = () => {
    if (!box.isConnected) { clearInterval(timer); timer = null; return; }
    if (!player || !player.getCurrentTime) return;
    const d = player.getDuration() || 0, c = player.getCurrentTime() || 0;
    if (!dragging) seek.value = d ? Math.round((c / d) * 1000) : 0;
    timeEl.textContent = fmt(c) + " / " + fmt(d);
  };
  const onState = (e) => {
    const playing = e.data === 1;
    box.classList.toggle("playing", playing);
    icon(playBtn, playing ? "fa-pause" : "fa-play");
    if (playing) { if (!timer) timer = setInterval(tick, 400); } else { clearInterval(timer); timer = null; tick(); }
    if (e.data === 0) { try { player.stopVideo(); } catch (_) {} }   // نهاية الفيديو: نعيده للبداية بلا شاشة مقترحات
  };
  player = new window.YT.Player(frame, { events: { onReady: tick, onStateChange: onState } });
  const toggle = () => { try { player.getPlayerState() === 1 ? player.pauseVideo() : player.playVideo(); } catch (_) {} };
  shield.addEventListener("click", toggle);
  playBtn.addEventListener("click", toggle);
  shield.addEventListener("contextmenu", (e) => e.preventDefault());
  shield.addEventListener("dblclick", () => fullBtn.click());
  seek.addEventListener("input", () => { dragging = true; const d = player.getDuration() || 0; timeEl.textContent = fmt((seek.value / 1000) * d) + " / " + fmt(d); });
  seek.addEventListener("change", () => { const d = player.getDuration() || 0; player.seekTo((seek.value / 1000) * d, true); dragging = false; });
  muteBtn.addEventListener("click", () => { if (player.isMuted()) { player.unMute(); icon(muteBtn, "fa-volume-high"); } else { player.mute(); icon(muteBtn, "fa-volume-xmark"); } });
  speed.addEventListener("change", () => player.setPlaybackRate(parseFloat(speed.value)));
  fullBtn.addEventListener("click", () => {
    if (document.fullscreenElement || document.webkitFullscreenElement) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); }
    else { (box.requestFullscreen || box.webkitRequestFullscreen).call(box); }
  });
  document.addEventListener("fullscreenchange", () => icon(fullBtn, document.fullscreenElement === box ? "fa-compress" : "fa-expand"));
}

export async function initSecurePlayers(root = document) {
  injectSpCss();
  const boxes = Array.from(root.querySelectorAll(".sp:not([data-ready])"));
  if (!boxes.length) return;
  boxes.forEach((b) => { b.dataset.ready = "1"; });
  await Promise.race([loadYtApi(), new Promise((r) => setTimeout(r, 8000))]);
  boxes.forEach((b) => { if (window.YT && window.YT.Player) spSetup(b); else spFallback(b); });
}


// ===== أكواد حصص الأونلاين =====
export const normalizeCode = (c) => String(c || "").replace(/\s+/g, "").toUpperCase().replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
export async function sha256Hex(s) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
// معرّف مستند الكود = بصمة الكود (لا يمكن استنتاج الكود منها)
export async function codeIdOf(code) { return (await sha256Hex("EH-CODE|" + normalizeCode(code))).slice(0, 40); }
export async function onlineLessonPrivate(lid) {        // يرمي permission-denied لو الكود منتهي/موقوف/على جهاز آخر
  const s = await getDoc(doc(onlineDb, COL.lessonsPrivate, lid));
  return s.exists() ? s.data() : {};
}

// معرّف مستند إشعارات المجموعة (بصمة اسم المجموعة)
export const notifGroupId = async (groupName) => (await sha256Hex("EH-NTF|" + String(groupName || ""))).slice(0, 24);
