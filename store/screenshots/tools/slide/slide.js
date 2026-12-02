// Draws one store slide from the query string (see tools/render-one.sh):
//   w, h      page size in px (the store size; the window is exactly this big)
//   device    android | iphone | ipad | tablet | duo-closed | duo-open
//   raw       capture to show on the device's screen (relative to this page or a file: URL)
//   caption   the slide's caption text
//   marks     02-scan only: "x,y,w,h;x,y,w,h" in raw px, the receipt's TOTAL row then the form field
//             ("-" for a missing rect); drawn as yellow highlights joined by a dashed elbow. The lowest
//             mark's page y and the band's top go to <body data-marks-bottom / data-marks-limit>.
//   lines     device=receipt only: the slip's lines as JSON ("LABEL\tVALUE"; "" is a gap)
// Sets <body data-status> to "ok", "overflow" (caption does not fit its box) or "aspect" (the
// capture's shape differs from the device's screen by more than 2%), read by render-one.sh.
(async () => {
  const q = new URLSearchParams(location.search);
  const W = Number(q.get("w"));
  const H = Number(q.get("h"));
  const status = (s) => (document.body.dataset.status = s);

  // Screen shape (width / height) and frame proportions, as fractions of the device's width.
  const DEVICES = {
    iphone: { aspect: 1320 / 2868, bezel: 0.034, radius: 0.16, island: true },
    android: { aspect: 720 / 1640, bezel: 0.026, radius: 0.1, punch: true },
    ipad: { aspect: 2064 / 2752, bezel: 0.04, radius: 0.06, camera: true },
    tablet: { aspect: 2064 / 2752, bezel: 0.045, radius: 0.05 },
    // iPhone Duo, from the simulator's display masks (iPhone Duo.simdevicetype). Closed: a "D", square
    // on the hinge (left) side, 52 pt corners on the right of a 466 pt screen. Open: 120 px corners on
    // the 1252 px short side; held sideways, the fold runs top to bottom through the middle.
    "duo-closed": { aspect: 1398 / 2034, bezel: 0.028, spine: true, corners: (sw) => { const r = (52 / 466) * sw; return [0, r, r, 0]; } },
    "duo-open": { aspect: 2853 / 2007, bezel: 0.018, fold: true, corners: (sw, sh) => { const r = (120 / 1252) * sh; return [r, r, r, r]; } },
  };
  const receipt = q.get("device") === "receipt";
  const spec = DEVICES[q.get("device")];
  if (!spec && !receipt) return status("device");

  // Page: caption on top, band at the bottom, device in between (tipped, may run off the bottom).
  const gutter = W * 0.07;
  const fontPx = Math.min(W * 0.085, H * 0.042);
  const capTop = W * 0.065;
  const capLines = 3;
  // Room for descenders on the last line.
  const capBox = fontPx * (1.04 * capLines + 0.22);
  const cap = document.createElement("h1");
  cap.className = "caption";
  cap.textContent = q.get("caption") || "";
  Object.assign(cap.style, {
    left: `${gutter}px`,
    right: `${gutter}px`,
    top: `${capTop}px`,
    height: `${capBox}px`,
    fontSize: `${fontPx}px`,
  });
  document.body.append(cap);

  const zig = W * 0.022;
  const band = document.createElement("div");
  band.className = "band";
  band.style.height = `${H * 0.17}px`;
  band.style.setProperty("--zig", `${zig}px`);
  document.body.append(band);

  const top = capTop + capBox + W * 0.06;
  const free = H - top;
  const loaded = () =>
    document.readyState === "complete" ? Promise.resolve() : new Promise((r) => addEventListener("load", r, { once: true }));

  if (receipt) {
    // A paper receipt instead of a device (00-free, 01-private), tipped like the devices.
    const lines = JSON.parse(q.get("lines") || "[]");
    const rw = Math.min(W * 0.86, H * 0.42);
    const fs = rw * 0.06;
    const card = document.createElement("div");
    card.className = "receipt";
    Object.assign(card.style, { width: `${rw}px`, left: `${(W - rw) / 2}px`, fontSize: `${fs}px`, padding: `${fs * 1.6}px ${fs * 1.4}px` });
    card.style.setProperty("--zig", `${fs * 0.9}px`);
    lines.forEach((line, i) => {
      const row = document.createElement("div");
      const [label, value] = line.split("\t");
      if (line === "") row.className = "gap";
      else if (value === undefined) row.className = i === 0 ? "head" : "foot";
      else row.className = /^(TOTAL|SUMME)\b/.test(label) ? "row total" : "row";
      if (/^(TOTAL|SUMME)\b/.test(label)) card.append(Object.assign(document.createElement("div"), { className: "rule" }));
      if (value === undefined) row.textContent = line;
      else row.append(Object.assign(document.createElement("span"), { textContent: label }), Object.assign(document.createElement("span"), { textContent: value }));
      card.append(row);
    });
    document.body.append(card);
    await loaded();
    // Centre it in the free space above the band.
    // In the free space above the band, a little below centre (the band takes the bottom 17%).
    card.style.top = `${top + Math.max((free - H * 0.17 - card.offsetHeight) * 0.6, 0)}px`;
    document.body.dataset.marks = "receipt";
    if (cap.scrollHeight > cap.clientHeight + 1) return status("overflow");
    if (card.getBoundingClientRect().bottom > H) return status("overflow");
    return status("ok");
  }

  // Device size: as wide as fits, but a sideways device also may not be taller than the free space.
  let dw = W * (spec.aspect > 1 ? 0.94 : 0.78);
  const dh = (d) => (d - 2 * d * spec.bezel) / spec.aspect + 2 * d * spec.bezel;
  if (spec.aspect > 1 && dh(dw) > free * 0.8) dw = (free * 0.8) / (dh(dw) / dw);
  const device = document.createElement("div");
  device.className = "device";
  const b = dw * spec.bezel;
  Object.assign(device.style, {
    width: `${dw}px`,
    height: `${dh(dw)}px`,
    left: `${(W - dw) / 2}px`,
    // A sideways device is centred between the caption and the green band (the band is 17% of H).
    top: `${spec.aspect > 1 ? top + (free - H * 0.17 - dh(dw)) / 2 : top}px`,
    padding: `${b}px`,
    transform: "rotate(-4deg)",
  });
  const screen = document.createElement("div");
  screen.className = "screen";
  // Corners: the screen's own (per corner where the device has them), the body's follow outside the bezel.
  const sr = spec.corners ? spec.corners(dw - 2 * b, dh(dw) - 2 * b) : Array(4).fill(Math.max(dw * spec.radius - b, 0));
  screen.style.borderRadius = sr.map((r) => `${r}px`).join(" ");
  device.style.borderRadius = sr.map((r) => `${r > 0 ? r + b : b * 0.6}px`).join(" ");
  const img = document.createElement("img");
  img.src = q.get("raw");
  screen.append(img);
  device.append(screen);
  // Shape details that tell the devices apart (also listed in <body data-marks> for the tests).
  const mark = (parent, style) => {
    const m = document.createElement("div");
    m.className = "mark";
    Object.assign(m.style, style);
    parent.append(m);
  };
  const sw = dw - 2 * b; // screen width
  const px = (n) => `${n}px`;
  let marks = "plain";
  if (spec.island) {
    // iPhone: Dynamic Island.
    mark(screen, { width: px(dw * 0.3), height: px(dw * 0.085), left: px((sw - dw * 0.3) / 2), top: px(dw * 0.03), borderRadius: px(dw * 0.05) });
    marks = "island";
  } else if (spec.punch) {
    // Android: punch-hole camera.
    const d = dw * 0.032;
    mark(screen, { width: px(d), height: px(d), left: px((sw - d) / 2), top: px(dw * 0.026), borderRadius: "50%" });
    marks = "punch";
  } else if (spec.camera) {
    // iPad: front camera in the top bezel.
    const d = dw * 0.012;
    mark(device, { width: px(d), height: px(d), left: px((dw - d) / 2), top: px((b - d) / 2), borderRadius: "50%", background: "#2c2c2c" });
    marks = "camera";
  } else if (spec.spine) {
    // Duo closed: the hinge, a rounded metal barrel along the flat left edge.
    mark(device, {
      width: px(dw * 0.05), top: "0", bottom: "0", left: px(-dw * 0.03), borderRadius: px(dw * 0.025), zIndex: -1,
      background: "linear-gradient(90deg, #1b1b1b, #5b5f5d 45%, #2a2a2a 70%, #141414)",
    });
    marks = "spine";
  } else if (spec.fold) {
    // Duo open: the hinge knuckles at the top and bottom edges, in line with the fold. No line across
    // the screen (owner, 2026-11-27).
    for (const edge of ["top", "bottom"]) {
      mark(device, {
        width: px(dw * 0.05), height: px(dw * 0.012), left: px((dw - dw * 0.05) / 2), [edge]: px(-dw * 0.008),
        borderRadius: px(dw * 0.006), background: "linear-gradient(90deg, #1b1b1b, #5b5f5d 45%, #141414)", zIndex: -1,
      });
    }
    marks = "fold";
  }
  document.body.dataset.marks = marks;
  document.body.append(device);

  // Decide on the window's load event: the image (added before it) and the caption font have loaded
  // by then. Awaiting decode() instead raced Chrome's --dump-dom.
  await loaded();
  if (!img.naturalWidth) return status("raw");
  const rawAspect = img.naturalWidth / img.naturalHeight;
  if (Math.abs(rawAspect / spec.aspect - 1) > 0.02) return status("aspect");
  if (cap.scrollHeight > cap.clientHeight + 1) return status("overflow");

  const markSpec = q.get("marks");
  if (markSpec) {
    const k = sw / img.naturalWidth;
    const pad = W * 0.006;
    const rects = markSpec.split(";").map((m) => (m === "-" ? null : m.split(",").map(Number)));
    const boxes = rects.map((r) => {
      if (!r) return null;
      const [x, y, w, h] = r;
      const box = { left: x * k - pad, top: y * k - pad, width: w * k + 2 * pad, height: h * k + 2 * pad };
      const el = document.createElement("div");
      el.className = "scan-mark";
      Object.assign(el.style, { left: px(box.left), top: px(box.top), width: px(box.width), height: px(box.height) });
      screen.append(el);
      return box;
    });
    const [row, field] = boxes;
    if (row && field) {
      // An elbow through the gutter left of the field, from the row's near end to the field.
      const gx = field.left - W * 0.022;
      const startX = row.left > gx ? row.left : row.left + row.width;
      const ns = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(ns, "svg");
      svg.setAttribute("class", "scan-line");
      const path = document.createElementNS(ns, "path");
      const ry = row.top + row.height / 2;
      const fy = field.top + field.height / 2;
      path.setAttribute("d", `M${startX},${ry} H${gx} V${fy} H${field.left}`);
      path.setAttribute("stroke-width", `${W * 0.0045}`);
      path.setAttribute("stroke-dasharray", `${W * 0.013} ${W * 0.009}`);
      svg.append(path);
      screen.append(svg);
    }
    // Keep every mark above the green band: shrink the device (from its top) until it fits.
    const limit = H * 0.83 - W * 0.02;
    const lowest = () => Math.max(...[...screen.querySelectorAll(".scan-mark")].map((m) => m.getBoundingClientRect().bottom));
    // The tilt makes the shrink not quite linear: repeat with a small margin until it fits.
    let low = lowest();
    let scale = 1;
    for (let i = 0; i < 4 && low > limit; i++) {
      const devTop = device.getBoundingClientRect().top;
      scale *= ((limit - devTop) / (low - devTop)) * 0.995;
      device.style.transformOrigin = "50% 0";
      device.style.transform = `rotate(-4deg) scale(${scale})`;
      low = lowest();
    }
    document.body.dataset.marksBottom = String(Math.round(low));
    document.body.dataset.marksLimit = String(Math.round(limit));
  }
  status("ok");
})();
