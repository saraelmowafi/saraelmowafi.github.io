// ===== 3D-looking rocket and space shuttle (shaded drawings) =====
var uid = 0;
function rocketSVG(id) {
  var P = function (s) { return s + id; };
  return '<svg viewBox="0 0 60 215" xmlns="http://www.w3.org/2000/svg"><defs>' +
    '<linearGradient id="' + P('b') + '" x1="0" x2="1"><stop offset="0" stop-color="#7f8ba2"/><stop offset=".3" stop-color="#ffffff"/><stop offset=".65" stop-color="#d3dbe9"/><stop offset="1" stop-color="#5d687e"/></linearGradient>' +
    '<linearGradient id="' + P('k') + '" x1="0" x2="1"><stop offset="0" stop-color="#14171e"/><stop offset=".3" stop-color="#4b5160"/><stop offset="1" stop-color="#0d0f14"/></linearGradient>' +
    '<linearGradient id="' + P('e') + '" x1="0" x2="1"><stop offset="0" stop-color="#3c4354"/><stop offset=".4" stop-color="#c2c9d8"/><stop offset="1" stop-color="#2f3544"/></linearGradient>' +
    '<radialGradient id="' + P('g') + '" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".2" stop-color="#ffe9a0"/><stop offset=".5" stop-color="#ff9f3a"/><stop offset="1" stop-color="#ff4a12" stop-opacity="0"/></radialGradient>' +
    '</defs>' +
    '<g class="flame"><path d="M14 181 Q30 232 46 181Z" fill="url(#' + P('g') + ')"/><path d="M23 181 Q30 215 37 181Z" fill="#fffbe0"/></g>' +
    '<rect x="8" y="118" width="6" height="14" rx="1" fill="url(#' + P('k') + ')"/><rect x="46" y="118" width="6" height="14" rx="1" fill="url(#' + P('k') + ')"/>' +
    '<path d="M30 0 C40 10 45 26 46 42 L14 42 C15 26 20 10 30 0Z" fill="url(#' + P('b') + ')" stroke="#9aa6bb" stroke-width=".5"/>' +
    '<rect x="14" y="42" width="32" height="5" fill="url(#' + P('k') + ')"/>' +
    '<rect x="14" y="47" width="32" height="68" fill="url(#' + P('b') + ')" stroke="#9aa6bb" stroke-width=".5"/>' +
    '<path d="M14 72H46M14 96H46" stroke="#aeb7c8" stroke-width=".5"/>' +
    '<circle cx="30" cy="84" r="8" fill="#1f4fb4"/><path d="M23 87 Q30 78 38 82" stroke="#e5484d" stroke-width="1.6" fill="none"/>' +
    '<rect x="14" y="115" width="32" height="5" fill="url(#' + P('k') + ')"/>' +
    '<rect x="14" y="120" width="32" height="58" fill="url(#' + P('b') + ')" stroke="#9aa6bb" stroke-width=".5"/>' +
    '<path d="M14 140H46M14 160H46" stroke="#aeb7c8" stroke-width=".5"/>' +
    '<rect x="16" y="176" width="28" height="5" fill="url(#' + P('k') + ')"/>' +
    '<path d="M17 181H26L28 195H15Z" fill="url(#' + P('e') + ')"/><path d="M26 181H35L36 195H24Z" fill="url(#' + P('e') + ')"/><path d="M34 181H43L45 195H32Z" fill="url(#' + P('e') + ')"/></svg>';
}
document.querySelectorAll(".rocket-svg").forEach(function (el) { uid++; el.innerHTML = rocketSVG(uid); });

// ===== 3D rotating planets (drawn with code, no images needed) =====
function noise(x, y, P) {
  var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  function h(a, b) { a = ((a % P) + P) % P; var n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); }
  var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return h(xi, yi) * (1 - u) * (1 - v) + h(xi + 1, yi) * u * (1 - v) + h(xi, yi + 1) * (1 - u) * v + h(xi + 1, yi + 1) * u * v;
}
function fbm(u, v, seed) {
  var t = 0, a = 0.5, p = 4;
  for (var k = 0; k < 4; k++) { t += a * noise(u * p + seed, v * p * 0.5 + seed * 7, p); a /= 2; p *= 2; }
  return t / 0.9375;
}
function mix(a, b, t) { t = Math.max(0, Math.min(1, t)); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

function texel(type, u, v) {
  var lat = Math.abs(v - 0.5) * 2, n, b, col;
  if (type === "earth") {
    n = fbm(u, v, 0);
    col = n > 0.5 ? mix([54, 110, 52], [165, 135, 90], (n - 0.5) * 2.2) : mix([8, 40, 110], [30, 100, 175], n * 2);
    if (lat > 0.87) col = [235, 240, 248];
    return mix(col, [255, 255, 255], (fbm((u + 0.3) % 1, v, 5) - 0.55) * 4 * 0.85);
  }
  if (type === "jupiter") {
    b = Math.sin(v * Math.PI * 11 + fbm(u, v, 2) * 6) * 0.5 + 0.5;
    col = mix([150, 98, 68], [238, 222, 200], b);
    var du = Math.min(Math.abs(u - 0.3), 1 - Math.abs(u - 0.3)), dv = v - 0.64;
    var q = (du / 0.06) * (du / 0.06) + (dv / 0.035) * (dv / 0.035);
    return q < 1 ? mix(col, [196, 84, 52], 1 - q) : col;
  }
  if (type === "saturn") {
    b = Math.sin(v * Math.PI * 16 + fbm(u, v, 3) * 3) * 0.5 + 0.5;
    return mix([196, 166, 112], [236, 216, 168], b);
  }
  if (type === "mars") {
    col = mix([140, 62, 36], [212, 130, 80], fbm(u, v, 4));
    return lat > 0.9 ? [240, 240, 245] : col;
  }
  if (type === "neptune") {
    b = Math.sin(v * Math.PI * 8 + fbm(u, v, 6) * 3) * 0.5 + 0.5;
    return mix([30, 70, 190], [90, 140, 240], b);
  }
  if (type === "venus") {
    b = Math.sin(v * Math.PI * 6 + fbm(u, v, 7) * 5) * 0.5 + 0.5;
    return mix([200, 160, 90], [240, 214, 160], b);
  }
  if (type === "uranus") {
    return mix([150, 215, 225], [195, 238, 242], fbm(u, v, 9) * 0.6 + Math.sin(v * Math.PI * 5) * 0.2 + 0.3);
  }
  var g = 80 + fbm(u, v, 8) * 130;
  return [g, g, g + 6];
}

var planetItems = [];
var speeds = { uranus: 0.005, earth: 0.006, jupiter: 0.01, saturn: 0.009, mars: 0.008, neptune: 0.007, venus: 0.004, moon: 0.005 };

function makePlanet(canvas, type, size) {
  canvas.width = canvas.height = size;
  var ctx = canvas.getContext("2d");
  var img = ctx.createImageData(size, size);
  var tw = 256, th = 128, tex = new Uint8ClampedArray(tw * th * 3);
  var ready = false;
  function buildProcedural() {
    for (var ty = 0; ty < th; ty++) {
      for (var tx = 0; tx < tw; tx++) {
        var c = texel(type, tx / tw, ty / th), o = (ty * tw + tx) * 3;
        tex[o] = c[0]; tex[o + 1] = c[1]; tex[o + 2] = c[2];
      }
    }
    ready = true;
  }
  if (window.TEX && TEX[type]) {
    var pic = new Image();
    pic.onload = function () {
      var tc = document.createElement("canvas");
      tc.width = 512; tc.height = 256;
      var tctx = tc.getContext("2d");
      tctx.drawImage(pic, 0, 0, 512, 256);
      var px = tctx.getImageData(0, 0, 512, 256).data;
      tw = 512; th = 256; tex = new Uint8ClampedArray(tw * th * 3);
      for (var q = 0; q < tw * th; q++) { tex[q * 3] = px[q * 4]; tex[q * 3 + 1] = px[q * 4 + 1]; tex[q * 3 + 2] = px[q * 4 + 2]; }
      ready = true;
      item.draw();
    };
    pic.onerror = buildProcedural;
    pic.src = TEX[type];
  } else {
    buildProcedural();
  }
  var n = size * size, lon = new Float32Array(n), row = new Float32Array(n);
  var shade = new Float32Array(n), rim = new Float32Array(n), alpha = new Uint8ClampedArray(n);
  var r = size / 2;
  for (var y = 0; y < size; y++) {
    for (var x = 0; x < size; x++) {
      var i = y * size + x, nx = (x + 0.5 - r) / r, ny = (y + 0.5 - r) / r, d = nx * nx + ny * ny;
      shade[i] = -1;
      if (d > 1) continue;
      var nz = Math.sqrt(1 - d);
      lon[i] = Math.atan2(nx, nz);
      row[i] = 0.5 - Math.asin(-ny) / Math.PI;
      shade[i] = 0.1 + 0.95 * Math.max(0, nx * -0.5 + ny * -0.4 + nz * 0.77);
      rim[i] = Math.pow(1 - nz, 3);
      alpha[i] = Math.min(255, (1 - Math.sqrt(d)) * r * 255);
    }
  }
  var atmo = (type === "earth" || type === "neptune") ? 90 : 30;
  var item = { angle: Math.random() * 6, speed: speeds[type] || 0.006 };
  item.draw = function () {
    if (!ready) return;
    var d = img.data, off = item.angle / (2 * Math.PI);
    for (var i = 0; i < n; i++) {
      var s = shade[i], p = i * 4;
      if (s < 0) { d[p + 3] = 0; continue; }
      var u = lon[i] / (2 * Math.PI) + 0.5 * 0 + off;
      u -= Math.floor(u);
      var t = (((row[i] * (th - 1)) | 0) * tw + ((u * tw) | 0)) * 3;
      var glow = rim[i] * atmo * Math.min(1, s * 1.5);
      d[p] = tex[t] * s + glow * 0.4;
      d[p + 1] = tex[t + 1] * s + glow * 0.7;
      d[p + 2] = tex[t + 2] * s + glow;
      d[p + 3] = alpha[i];
    }
    ctx.putImageData(img, 0, 0);
  };
  item.draw();
  planetItems.push(item);
}

document.querySelectorAll("canvas[data-type]").forEach(function (c) {
  makePlanet(c, c.dataset.type, parseInt(c.dataset.size, 10));
});

var planetFrame = 0;
function planetLoop() {
  planetFrame++;
  if (planetFrame % 2 === 0) {
    planetItems.forEach(function (p) { p.angle += p.speed * 2; p.draw(); });
  }
  requestAnimationFrame(planetLoop);
}
planetLoop();

// ===== Solar system around my photo =====
var solarBox = document.getElementById("solar");
var bodiesBox = document.getElementById("bodies");
var tilt = -25 * Math.PI / 180, cosT = Math.cos(tilt), sinT = Math.sin(tilt);
var solarDefs = [
  { t: "mercury", a: 192, s: 13 }, { t: "venus", a: 212, s: 20 }, { t: "earth", a: 232, s: 24 }, { t: "mars", a: 252, s: 18 },
  { t: "jupiter", a: 272, s: 48, img: "planets/jupiter.png", ratio: 0.936 },
  { t: "saturn", a: 292, s: 70, img: "planets/saturn.png", ratio: 0.46 },
  { t: "uranus", a: 312, s: 28, img: "planets/uranus.png", ratio: 1 },
  { t: "neptune", a: 332, s: 28, img: "planets/neptune.png", ratio: 1 }
];
var orbitHTML = "";
solarDefs.forEach(function (def) {
  orbitHTML += '<ellipse cx="320" cy="240" rx="' + def.a + '" ry="' + (def.a * 0.6) + '" transform="rotate(-25 320 240)"/>';
  var el = document.createElement("div");
  el.className = "body";
  bodiesBox.appendChild(el);
  if (def.img) {
    var pic = document.createElement("img");
    pic.src = def.img;
    pic.alt = def.t;
    el.appendChild(pic);
  } else {
    var c = document.createElement("canvas");
    el.appendChild(c);
    makePlanet(c, def.t, Math.round(def.s * 2));
  }
  def.el = el;
  def.theta = Math.random() * 6.28;
  def.w = 0.0045 * Math.pow(192 / def.a, 1.5);
});
document.getElementById("orbits").innerHTML = orbitHTML;

function placeBodies() {
  var k = solarBox.clientWidth / 640;
  solarDefs.forEach(function (def) {
    def.theta += def.w;
    var x = def.a * Math.cos(def.theta), y = def.a * 0.6 * Math.sin(def.theta);
    var X = x * cosT - y * sinT, Y = x * sinT + y * cosT;
    var size = def.s * k;
    var hh = size * (def.ratio || 1);
    def.el.style.width = size + "px";
    def.el.style.height = hh + "px";
    def.el.style.left = ((320 + X) * k - size / 2) + "px";
    def.el.style.top = ((240 + Y) * k - hh / 2) + "px";
    def.el.style.zIndex = Y > 0 ? 4 : 1;
  });
  requestAnimationFrame(placeBodies);
}
placeBodies();

// ===== Moving stars (flying through space) =====
var canvas = document.getElementById("space");
var ctx = canvas.getContext("2d");
var W, H;
function resize() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
resize();
window.addEventListener("resize", resize);

var stars = [];
for (var i = 0; i < 280; i++) {
  stars.push({ x: (Math.random() - 0.5) * 2000, y: (Math.random() - 0.5) * 2000, z: Math.random() * 1000 + 1 });
}
var speed = 1.5, targetSpeed = 1.5, mx = 0, my = 0;

document.addEventListener("mousemove", function (e) {
  mx = (e.clientX - W / 2) * 0.05;
  my = (e.clientY - H / 2) * 0.05;
});

function drawStars() {
  speed += (targetSpeed - speed) * 0.05;
  ctx.clearRect(0, 0, W, H);
  stars.forEach(function (s) {
    s.z -= speed;
    if (s.z < 1) { s.z = 1000; s.x = (Math.random() - 0.5) * 2000; s.y = (Math.random() - 0.5) * 2000; }
    var k = 300 / s.z;
    var sx = W / 2 - mx + s.x * k;
    var sy = H / 2 - my + s.y * k;
    var k2 = 300 / (s.z + speed * 3);
    var sx2 = W / 2 - mx + s.x * k2;
    var sy2 = H / 2 - my + s.y * k2;
    ctx.strokeStyle = "rgba(255,255,255," + (1 - s.z / 1000) + ")";
    ctx.lineWidth = (1 - s.z / 1000) * 2 + 0.3;
    ctx.beginPath();
    ctx.moveTo(sx2, sy2);
    ctx.lineTo(sx, sy);
    ctx.stroke();
  });
  requestAnimationFrame(drawStars);
}
drawStars();

// ===== Launch intro (rocket lift-off) =====
var intro = document.getElementById("intro");
var introDone = false;

// twinkling stars in the intro sky
var istars = document.getElementById("istars");
for (var s = 0; s < 90; s++) {
  var st = document.createElement("span");
  st.className = "istar";
  var sz = Math.random() * 2 + 1;
  st.style.cssText = "left:" + Math.random() * 100 + "%;top:" + Math.random() * 100 + "%;width:" + sz + "px;height:" + sz + "px;animation-delay:" + Math.random() * 2 + "s";
  istars.appendChild(st);
}

function finishIntro() {
  if (introDone) return;
  introDone = true;
  targetSpeed = 25;
  intro.classList.add("hide");
  setTimeout(function () { targetSpeed = 1.5; intro.style.display = "none"; }, 1200);
}

var bigRocket = intro.querySelector(".big-rocket");
var glowEl = intro.querySelector(".glow");
var puffsBox = document.getElementById("puffs");

function smoke() {
  for (var i = 0; i < 10; i++) {
    var p = document.createElement("div");
    p.className = "puff on";
    var dir = i % 2 ? 1 : -1;
    p.style.left = (50 + dir * (2 + Math.random() * 6)) + "%";
    p.style.setProperty("--dx", (dir * (140 + Math.random() * 360)) + "px");
    p.style.animationDelay = (Math.random() * 1.2) + "s";
    puffsBox.appendChild(p);
  }
}

setTimeout(function () {                       // 1) engines ignite
  bigRocket.classList.add("shake");
  bigRocket.querySelector(".flame").style.opacity = 1;
  intro.classList.add("shaking");
  glowEl.classList.add("on");
  smoke();
}, 700);
setTimeout(function () {                       // 2) lift-off
  intro.classList.remove("shaking");
  bigRocket.classList.remove("shake");
  bigRocket.classList.add("go");
  intro.classList.add("lift");
}, 2600);
setTimeout(finishIntro, 6000);
document.getElementById("skip").addEventListener("click", finishIntro);

// ===== Warp travel between sections =====
var warp = document.getElementById("warp");
document.querySelectorAll('a[href^="#"]').forEach(function (link) {
  link.addEventListener("click", function (e) {
    var target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    e.preventDefault();
    var isRocket = link.id === "topRocket";
    if (isRocket) link.classList.add("launching");
    targetSpeed = 40;
    warp.classList.add("on");
    setTimeout(function () {
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY, behavior: "instant" });
      warp.classList.remove("on");
    }, 800);
    setTimeout(function () {
      targetSpeed = 1.5;
      link.classList.remove("launching");
    }, 1400);
  });
});

// 3) Typing effect
var text = "Exploring ideas, building digital worlds.";
var index = 0;
var typedEl = document.getElementById("typed");

function typeLetter() {
  if (index <= text.length) {
    typedEl.textContent = text.slice(0, index);
    index++;
    setTimeout(typeLetter, 70);
  }
}
typeLetter();

// 5) Reveal sections when scrolling
var reveals = document.querySelectorAll(".reveal");
var observer = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (entry.isIntersecting) {
      entry.target.classList.add("show");
    }
  });
}, { threshold: 0.15 });

reveals.forEach(function (el) {
  observer.observe(el);
});


// ===== Burger menu (mobile) =====
var burger = document.getElementById("burger");
var navMenu = document.getElementById("menu");
function closeMenu() { burger.classList.remove("open"); navMenu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
burger.addEventListener("click", function (e) {
  e.stopPropagation();
  var open = navMenu.classList.toggle("open");
  burger.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open ? "true" : "false");
});
navMenu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeMenu); });
document.addEventListener("click", function (e) { if (!navMenu.contains(e.target)) closeMenu(); });

// ===== Back-to-top rocket shows from the 2nd section =====
var topRocketEl = document.getElementById("topRocket");
var aboutSec = document.getElementById("about");
function checkRocket() {
  var show = window.scrollY > aboutSec.offsetTop - window.innerHeight * 0.6;
  topRocketEl.classList.toggle("visible", show);
}
window.addEventListener("scroll", checkRocket, { passive: true });
window.addEventListener("resize", checkRocket);
checkRocket();
