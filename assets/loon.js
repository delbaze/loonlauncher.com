const THEMES = [
  ["Indigo", "#3949AB", "#0B1026", "#7986CB", "#E8EAF6", "#A8AED6", "#171D42", "#C5CAE9", 6, 1, 2, 2],
  ["Synthwave", "#D81B9A", "#1A0533", "#FF40D6", "#FCE4F6", "#C79BC0", "#2E0A4A", "#F8BBD0", 0, 1, 2, 1],
  ["Sand", "#B08954", "#FAF3E3", "#8A6535", "#3A2D18", "#75644A", "#F0E2C4", "#5C421E", 14, 0, 1, 2],
  ["Blueprint", "#1565C0", "#06142E", "#82B1FF", "#E3F2FD", "#9FB8D8", "#0D2148", "#BBDEFB", 0, 1, 1, 1],
  ["Sunset", "#E85D4D", "#2A1836", "#FFC56B", "#FDEEE6", "#C9A8A0", "#3D2138", "#FFE0B2", 12, 1, 2, 1],
  ["Mint Night", "#1F8A7E", "#0A1614", "#8FE3CF", "#E4F6F1", "#9FBFB7", "#15302B", "#CDF1E7", 16, 1, 2, 2],
  ["Light Pink", "#EC407A", "#FFF7F8", "#D81B60", "#402027", "#7A5560", "#FCE4EC", "#880E4F", 12, 0, 1, 1],
  ["Matrix Green", "#00C853", "#010803", "#00E676", "#D6FFE2", "#7FBF92", "#06240F", "#B9F6CA", 0, 1, 1, 1],
  ["Lilac", "#AB7BC8", "#F6F0FA", "#7B4FA6", "#33253D", "#6E5F78", "#EADFF5", "#4A2A6B", 18, 0, 2, 1],
  ["Forest", "#3E6B48", "#0C1410", "#D9C58B", "#ECEFE4", "#AAB8A3", "#1A2A20", "#EBE0BD", 14, 1, 1, 2],
  ["Terracotta", "#C05621", "#FBF0E6", "#9C4221", "#3D2114", "#7A5A48", "#F5DFCE", "#6B2D12", 14, 0, 2, 2],
  ["Cyan Future", "#00ACC1", "#04121C", "#4DD0E1", "#E0F7FA", "#90B8C4", "#0A2633", "#B2EBF2", 0, 1, 2, 1],
  ["Mono Light", "#212121", "#FAFAFA", "#000000", "#212121", "#616161", "#EEEEEE", "#212121", 0, 0, 1, 1],
  ["Mono Dark", "#424242", "#050505", "#FFFFFF", "#F5F5F5", "#BDBDBD", "#1C1C1C", "#FAFAFA", 0, 1, 1, 1],
];
const root = document.documentElement;
const board = document.querySelector(".board");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
let accent = THEMES[0][3], dark = true, draw = () => {};

function wear(theme) {
  const [, card, bg, acc, text, soft, band, onBand, corner, isDark] = theme;
  const set = { card, bg, accent: acc, text, soft, band, "on-band": onBand, corner: corner + "px" };
  for (const key in set) root.style.setProperty("--" + key, set[key]);
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(card.slice(i, i + 2), 16));
  root.style.setProperty("--on-card", r * 0.3 + g * 0.59 + b * 0.11 > 125 && isDark ? bg : "#fff");
  root.style.colorScheme = isDark ? "dark" : "light";
  document.querySelector('meta[name="theme-color"]').content = bg;
  accent = acc; dark = !!isDark; draw();
}

const tiles = THEMES.map((theme, n) => {
  const tile = document.createElement("button");
  tile.type = "button";
  tile.className = "tile" + (theme[10] === 2 ? " w2" : "") + (theme[11] === 2 ? " h2" : "");
  tile.style.cssText = `--t-card:${theme[1]};--t-accent:${theme[3]};--t-band:${theme[6]};--t-on-band:${theme[7]}`;
  tile.setAttribute("aria-pressed", n === 0);
  tile.innerHTML = `<svg viewBox="47 39 22 22" aria-hidden="true"><path d="M47 48h13v13H47zM62 54h7v7h-7zM47 39h13v7H47zM62 39h7v13h-7z"/></svg><span>${theme[0]}</span>`;
  tile.onclick = () => { tiles.forEach((t) => t.setAttribute("aria-pressed", t === tile)); wear(theme); };
  board.append(tile);
  return tile;
});

const time = document.querySelector(".clock time"), day = document.querySelector(".clock span");
function tick() {
  const now = new Date(), lang = root.lang;
  const parts = new Intl.DateTimeFormat(lang === "fr" ? "fr" : undefined, { hour: "numeric", minute: "2-digit" }).formatToParts(now);
  time.textContent = parts.filter((p) => p.type === "hour" || p.type === "minute").map((p) => p.value).join(":");
  day.textContent = now.toLocaleDateString(lang, { weekday: "long", day: "numeric", month: "long" });
  setTimeout(tick, 60000 - (now % 60000) + 20);
}
tick();

const canvas = document.getElementById("terrain"), pen = canvas.getContext("2d");
let wide = 0, high = 0, at = 0, shown = true, last = 0;
function size() {
  const scale = Math.min(devicePixelRatio || 1, 2);
  wide = canvas.clientWidth; high = canvas.clientHeight;
  canvas.width = wide * scale; canvas.height = high * scale;
  pen.setTransform(scale, 0, 0, scale, 0, 0);
  draw();
}
draw = () => {
  pen.clearRect(0, 0, wide, high);
  pen.fillStyle = accent;
  const rows = 34, step = Math.max(15, wide / 74), top = high * (wide < 700 ? 0.5 : 0.2);
  for (let r = 0; r < rows; r++) {
    const near = r / (rows - 1), y = top + Math.pow(near, 1.35) * (high - top), gap = step * (0.55 + near * 0.95);
    const count = Math.ceil(wide / gap / 2) + 1, dot = 1.1 + near * 1.7;
    pen.globalAlpha = (dark ? 0.24 : 0.2) + near * (dark ? 0.5 : 0.38);
    for (let c = -count; c <= count; c++) {
      const lift = Math.sin(c * 0.23 + r * 0.19 + at) * 0.55 + Math.sin(c * 0.11 - r * 0.31 + at * 0.7) * 0.45;
      pen.fillRect(wide / 2 + c * gap, y - lift * (10 + near * 34), dot, dot);
    }
  }
  pen.globalAlpha = 1;
};
function move(now) {
  if (!shown || calm.matches || document.hidden) { last = 0; return; }
  if (now - last > 50) { at += last ? Math.min(now - last, 100) * 0.00022 : 0; last = now; draw(); }
  requestAnimationFrame(move);
}
const go = () => { if (!last) requestAnimationFrame(move); };
new ResizeObserver(size).observe(canvas);
new IntersectionObserver(([e]) => { shown = e.isIntersecting; if (shown) go(); }).observe(canvas);
document.addEventListener("visibilitychange", go);
calm.addEventListener("change", go);
