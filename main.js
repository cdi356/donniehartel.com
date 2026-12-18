const lens = document.getElementById("lens");
const rows = [...document.querySelectorAll(".row")];
const bends = /Chrome\//.test(navigator.userAgent);
let current;

// Build a displacement map that bends whatever is behind the pane's rounded edge (Chromium only).
function refract(w, h, radius = 34, bevel = 20, scale = 46) {
  const c = document.createElement("canvas"), q = 2;
  c.width = Math.ceil(w / q); c.height = Math.ceil(h / q);
  const x = c.getContext("2d"), img = x.createImageData(c.width, c.height);
  for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) {
    const px = (i + .5) * q - w / 2, py = (j + .5) * q - h / 2;
    const ax = Math.abs(px) - (w / 2 - radius), ay = Math.abs(py) - (h / 2 - radius);
    let nx = 0, ny = 0, depth;
    if (ax > 0 && ay > 0) { const l = Math.hypot(ax, ay); nx = ax / l; ny = ay / l; depth = radius - l; }
    else if (ax > ay) { nx = 1; depth = radius - ax; }
    else { ny = 1; depth = radius - ay; }
    const u = Math.max(0, Math.min(1, 1 - depth / bevel)), m = 1 - Math.sqrt(1 - u * u);
    img.data.set([128 - Math.sign(px) * nx * m * 127, 128 - Math.sign(py) * ny * m * 127, 128, 255], (j * c.width + i) * 4);
  }
  x.putImageData(img, 0, 0);
  const id = `lens-${w}-${h}`;
  if (!document.getElementById(id)) document.getElementById("defs").insertAdjacentHTML("beforeend",
    `<filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB">
      <feImage href="${c.toDataURL()}" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/>
      <feDisplacementMap in="SourceGraphic" in2="map" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/></filter>`);
  lens.style.backdropFilter = `url(#${id})`;
}

function focusRow(row, force) {
  if (row === current && !force) return;
  current = row;
  rows.forEach(r => r.classList.toggle("on", r === row));
  const top = row.getBoundingClientRect().top - lens.parentElement.getBoundingClientRect().top;
  const w = row.offsetWidth, h = row.offsetHeight;
  if (lens.offsetHeight !== h || lens.dataset.w != w) {
    lens.style.height = h + "px"; lens.dataset.w = w;
    if (bends) refract(w, h);
  }
  lens.style.transform = `translateY(${top}px)`;
}

rows.forEach(r => r.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") focusRow(r); }));

// No mouse: the glass follows the row nearest the upper middle of the screen as you scroll.
if (matchMedia("(hover: none)").matches) {
  addEventListener("scroll", () => {
    if (scrollY < 40) return focusRow(rows[0]);
    const y = innerHeight * .42, gap = r => { const b = r.getBoundingClientRect(); return Math.abs((b.top + b.bottom) / 2 - y); };
    focusRow(rows.reduce((a, b) => (gap(b) < gap(a) ? b : a)));
  }, { passive: true });
}

addEventListener("resize", () => focusRow(current, true));
document.fonts.ready.then(() => { focusRow(current || rows[0], true); requestAnimationFrame(() => lens.classList.add("ready")); });
