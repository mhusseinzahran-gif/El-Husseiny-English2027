// لوحة الشرف: منصة تتويج متحركة (مشتركة بين صفحة الطالب ونموذج الزوار)
import { sha256Hex, esc } from "./platform.js";

export const honorGroupId = async (groupName) => (await sha256Hex("EH-GRP|" + String(groupName || ""))).slice(0, 24);

const CSS = `
.honor{background:linear-gradient(160deg,#0b1224,#1b2744);border:1px solid rgba(251,191,36,.35);border-radius:24px;padding:22px;color:#fff;box-shadow:0 18px 40px rgba(0,0,0,.25);position:relative;overflow:hidden;text-align:right}
.honor-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}
.honor-head h3{margin:0;font-size:20px;font-weight:900;color:#fbbf24}
.honor-head p{margin:2px 0 0;font-size:12px;color:#94a3b8;font-weight:700}
.honor-days{background:rgba(251,191,36,.12);border:1px solid rgba(251,191,36,.3);color:#fbbf24;font-size:11px;font-weight:900;padding:6px 12px;border-radius:12px}
.honor-stage{position:relative;margin-top:12px;padding:14px 6px 0;overflow:hidden;border-radius:18px;background:radial-gradient(circle at 50% 0%,rgba(251,191,36,.2),transparent 62%)}
.honor-stage::before{content:"";position:absolute;left:50%;top:-70%;width:150%;aspect-ratio:1;transform:translateX(-50%);background:conic-gradient(from 0deg,transparent 0 20deg,rgba(251,191,36,.12) 30deg,transparent 45deg 90deg,rgba(251,191,36,.09) 105deg,transparent 120deg 200deg,rgba(251,191,36,.12) 215deg,transparent 235deg 360deg);animation:hSpin 26s linear infinite;pointer-events:none}
.honor-podium{position:relative;z-index:2;display:flex;align-items:flex-end;justify-content:center;gap:10px;direction:ltr;min-height:270px}
.hcol{flex:1;max-width:215px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end}
.htrophy{font-size:46px;animation:hBounce 2.2s ease-in-out infinite;filter:drop-shadow(0 6px 12px rgba(251,191,36,.55));cursor:pointer;user-select:none;margin-bottom:4px}
.hnames{display:flex;flex-direction:column;gap:6px;align-items:center;margin-bottom:8px;width:100%}
.hname{direction:rtl;text-align:center;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:6px 10px;width:100%;animation:hPop .6s cubic-bezier(.2,1.4,.4,1) both;animation-delay:1.1s}
.hname b{display:block;font-size:13px;font-weight:900;line-height:1.35;word-break:break-word}
.havatar{display:block;width:56px;height:56px;border-radius:50%;object-fit:cover;border:2px solid #fbbf24;margin:0 auto 5px;box-shadow:0 0 12px rgba(251,191,36,.5)}
.hname small{font-size:11px;color:#fbbf24;font-weight:800}
.hstep{position:relative;overflow:hidden;width:100%;border-radius:14px 14px 0 0;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:8px;transform-origin:bottom;animation:hRise .9s cubic-bezier(.2,.9,.3,1) both;color:#0b1224;font-weight:900}
.hstep .hm{font-size:30px;line-height:1}
.hstep .hn{font-size:22px;opacity:.85}
.s1{height:150px;background:linear-gradient(180deg,#fde68a,#f59e0b);animation-delay:.55s;box-shadow:0 0 34px rgba(251,191,36,.5)}
.s1::after{content:"";position:absolute;top:0;bottom:0;width:40%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);animation:hShine 3s ease-in-out 1.6s infinite}
.s2{height:112px;background:linear-gradient(180deg,#e2e8f0,#94a3b8);animation-delay:.3s}
.s3{height:84px;background:linear-gradient(180deg,#fdba74,#b45309);animation-delay:.05s}
.hs{position:absolute;color:#fde68a;font-size:14px;animation:hTwinkle 2.4s ease-in-out infinite;pointer-events:none;z-index:1}
.honor-confetti{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:5}
.honor-me{margin-top:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:12px 14px;font-size:12px;font-weight:800;display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between}
.honor-me b{color:#fbbf24}
.honor-congrats{margin-top:12px;text-align:center;background:linear-gradient(90deg,#f59e0b,#fbbf24);color:#0b1224;font-weight:900;font-size:14px;padding:10px;border-radius:14px;animation:hPop .8s both;animation-delay:1.4s}
.honor-empty{margin-top:12px;text-align:center;color:#94a3b8;font-size:12px;font-weight:800;padding:14px}
.honor-hist{margin-top:12px;font-size:12px}
.honor-hist summary{cursor:pointer;color:#fbbf24;font-weight:900}
.honor-hist .hh{margin-top:8px;padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.05);font-weight:700;color:#e2e8f0;line-height:1.9}
.honor-titles{margin-top:10px;font-size:12px;font-weight:800;display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.honor-titles .ht{background:rgba(251,191,36,.14);border:1px solid rgba(251,191,36,.35);color:#fde68a;border-radius:999px;padding:3px 10px}
@keyframes hRise{from{transform:scaleY(0);opacity:.3}to{transform:scaleY(1);opacity:1}}
@keyframes hBounce{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-10px) rotate(4deg)}}
@keyframes hPop{from{transform:scale(.3);opacity:0}to{transform:scale(1);opacity:1}}
@keyframes hTwinkle{0%,100%{opacity:.15;transform:scale(.7)}50%{opacity:1;transform:scale(1.3)}}
@keyframes hSpin{to{transform:translateX(-50%) rotate(360deg)}}
@keyframes hShine{0%{left:-60%}60%,100%{left:130%}}
@media (prefers-reduced-motion:reduce){.honor *,.honor *::before,.honor *::after{animation:none !important}}
@media (max-width:520px){.honor{padding:16px}.honor-podium{min-height:235px;gap:6px}.htrophy{font-size:36px}.s1{height:122px}.s2{height:92px}.s3{height:70px}.hname b{font-size:11px}}
`;
function injectCss() {
  if (document.getElementById("honor-css")) return;
  const st = document.createElement("style"); st.id = "honor-css"; st.textContent = CSS; document.head.appendChild(st);
}

// احتفال: قصاصات ملونة تسقط على المنصة
export function celebrate(stage, big) {
  if (!stage || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv = stage.querySelector(".honor-confetti");
  const w = stage.clientWidth, h = stage.clientHeight;
  if (!cv || !w || !h) return;
  cv.width = w; cv.height = h;
  const ctx = cv.getContext("2d");
  const colors = ["#fbbf24", "#f59e0b", "#60a5fa", "#34d399", "#f472b6", "#a78bfa", "#ffffff"];
  const ps = Array.from({ length: big ? 170 : 95 }, () => ({
    x: Math.random() * w, y: -20 - Math.random() * h * 0.7, vx: (Math.random() - 0.5) * 2.6, vy: 2 + Math.random() * 3.6,
    r: 3 + Math.random() * 5, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, c: colors[Math.floor(Math.random() * colors.length)]
  }));
  const t0 = performance.now();
  (function frame(t) {
    ctx.clearRect(0, 0, w, h);
    ps.forEach((p) => { p.x += p.vx; p.y += p.vy; p.rot += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c; ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); ctx.restore(); });
    if (t - t0 < 4800 && stage.isConnected) requestAnimationFrame(frame); else ctx.clearRect(0, 0, w, h);
  })(t0);
}

const TI = { 'طالب الدورة': '🏆', 'الأكثر تقدماً': '🚀', 'الأكثر التزاماً': '✅' };

// board: { groupName, cycleLabel, cycleEnd, top:[{rank,name,coins}], history:[{label,top}] } | null
// me: { rank, total, coins, toNext } | null
export function mountHonor(box, board, me) {
  if (!box) return;
  injectCss();
  const top = board && Array.isArray(board.top) ? board.top : [];
  const by = (r) => top.filter((x) => x.rank === r);
  const col = (r, medal, cls) => {
    const items = by(r), shown = items.slice(0, 4), more = items.length - shown.length;
    return `<div class="hcol">${r === 1 ? '<div class="htrophy" title="اضغط للاحتفال">🏆</div>' : ""}
      <div class="hnames">${shown.map((x) => `<div class="hname">${/^data:image\//.test(x.photo || "") ? `<img class="havatar" src="${esc(x.photo)}" alt="">` : ""}<b>${esc(x.name)}</b><small>${esc(x.points ?? x.coins)} نقطة</small></div>`).join("")}${more > 0 ? `<div class="hname"><b>+${more}</b></div>` : ""}</div>
      <div class="hstep ${cls}"><span class="hm">${medal}</span><span class="hn">${r}</span></div></div>`;
  };
  const left = board && board.cycleEnd ? Math.max(0, Math.ceil((board.cycleEnd - Date.now()) / 86400000)) : null;
  const sparks = [[8, 14], [20, 55], [33, 22], [47, 8], [60, 40], [72, 18], [85, 52], [92, 20], [14, 80], [78, 76]].map(([l, t], i) => `<i class="hs" style="left:${l}%;top:${t}%;animation-delay:${(i * 0.35).toFixed(2)}s">✦</i>`).join("");
  const myPts = me ? (me.points ?? me.coins ?? 0) : 0;
  const isTop = !!(me && me.rank && me.rank <= 3 && myPts > 0);
  const hist = board && Array.isArray(board.history) && board.history.length
    ? `<details class="honor-hist"><summary>🏅 أبطال الدورات السابقة</summary>${board.history.map((h) => `<div class="hh"><b style="color:#fbbf24">${esc(h.label)}</b><br>${(h.top || []).map((x) => `${["🥇", "🥈", "🥉"][x.rank - 1] || "🏅"} ${esc(x.name)} (${esc(x.points ?? x.coins)})`).join(" &nbsp;|&nbsp; ")}${(h.awards || []).map((a) => `<br>${TI[a.title] || "🏅"} <b>${esc(a.title)}:</b> ${(a.names || []).map(esc).join("، ")}`).join("")}</div>`).join("")}</details>` : "";
  const titles = me && Array.isArray(me.titles) && me.titles.length
    ? `<div class="honor-titles"><b>🎖️ ألقابي:</b> ${me.titles.map((t) => `<span class="ht">${TI[t.title] || "🏅"} ${esc(t.title)} <small>(دورة ${esc(t.n)})</small></span>`).join("")}</div>` : "";
  const certs = me && Array.isArray(me.certs) && me.certs.length
    ? `<div class="honor-titles"><b>🎓 شهاداتي:</b> ${me.certs.map((c, i) => `<a class="ht" style="text-decoration:none" href="certificate.html?mine=${i}" target="_blank" rel="noopener">${esc(c.title)} <small>(دورة ${esc(c.n)})</small></a>`).join("")}</div>` : "";
  box.innerHTML = `<div class="honor">
    <div class="honor-head"><div><h3>🏆 لوحة الشرف</h3><p>${esc(board ? board.groupName || "" : "")}${board && board.cycleLabel ? " | " + esc(board.cycleLabel) : ""}<br>الترتيب بنقاط الإملاء والاختبار الورقي</p></div>${left !== null ? `<span class="honor-days">متبقي ${left} يوم على نهاية الدورة</span>` : ""}</div>
    <div class="honor-stage">${sparks}<div class="honor-podium">${col(2, "🥈", "s2")}${col(1, "🥇", "s1")}${col(3, "🥉", "s3")}</div><canvas class="honor-confetti"></canvas></div>
    ${top.length ? "" : `<div class="honor-empty">ستظهر أسماء الأوائل هنا بعد بدء الدورة وتسجيل درجات الإملاء والاختبار الورقي. اجتهد في الإملاء والاختبارات وسلّم واجبك! 🌟</div>`}
    ${isTop ? `<div class="honor-congrats">🎉 مبروك! أنت في المركز ${esc(me.rank)} هذه الدورة، استمر يا بطل!</div>` : ""}
    ${me && me.rank ? `<div class="honor-me"><span>ترتيبك: <b>${esc(me.rank)}</b> من ${esc(me.total)}</span><span>نقاطك في الدورة: <b>${esc(myPts)}</b> ⭐${me.gain !== undefined ? ` <small style="color:#94a3b8">(درجات ${esc(me.gain)}${me.lost ? ` − خصم ${esc(me.lost)}` : ""})</small>` : ""}</span>${me.rank > 1 && me.toNext > 0 ? `<span>ينقصك <b>${esc(me.toNext)}</b> نقطة لتتخطى المركز الأعلى 🚀</span>` : ""}</div>` : ""}
    ${titles}
    ${certs}
    ${hist}</div>`;
  const stage = box.querySelector(".honor-stage");
  const run = () => celebrate(stage, isTop);
  const tr = box.querySelector(".htrophy"); if (tr) tr.addEventListener("click", () => celebrate(stage, true));
  if (top.length) {
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); setTimeout(run, 900); } }, { threshold: 0.4 });
      io.observe(stage);
    } else setTimeout(run, 900);
  }
}
