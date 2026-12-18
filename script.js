document.getElementById("year").textContent = new Date().getFullYear();
document.getElementById("printResume").addEventListener("click", () => window.print());

// Text emerges from the dark: hero on load, everything else as it scrolls into view.
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const pick = (s) => [...document.querySelectorAll(s)];
  const hero = pick(".hero .status, .hero h1, .hero .role, .hero .intro, .hero .actions, .ticket");
  const rest = [...new Set(pick(".sec-title, .about-body p, .facts, .skills > div, .row, .proj, .contact h2, .contact p, .links"))];

  hero.forEach((el, i) => { el.classList.add("emerge"); el.style.setProperty("--d", `${0.2 + i * 0.22}s`); });
  hero.forEach((el) => el.classList.add("in"));

  rest.forEach((el) => el.classList.add("emerge"));
  const io = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, i) => {
      e.target.style.setProperty("--d", `${i * 0.12}s`);
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  rest.forEach((el) => io.observe(el));
}
// Cursor glow
(() => {
  // wala sa touch screens, ug respeto sa "reduce motion"
  if (matchMedia("(hover: none)").matches ||
      matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const glow = document.createElement("div");
  glow.className = "cursor-glow";
  document.body.appendChild(glow);

  let x = innerWidth / 2, y = innerHeight / 2;
  let gx = x, gy = y;

  addEventListener("mousemove", (e) => {
    x = e.clientX;
    y = e.clientY;
    glow.classList.add("on");
    glow.classList.toggle("hot", !!e.target.closest("a, button"));
  });
  document.addEventListener("mouseleave", () => glow.classList.remove("on"));

  (function follow() {
    gx += (x - gx) * 0.15;   // gamay nga lag para smooth
    gy += (y - gy) * 0.15;
    glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
    requestAnimationFrame(follow);
  })();
})();
// "Now learning" flip card: the arrows turn it horizontally, and it loops forever.
(() => {
  const flip = document.getElementById("flip");
  if (!flip) return;
  const slides = [
    { t: "Java", s: "Object-Oriented Programming", d: "Classes, objects, methods, inheritance and other OOP basics." },
    { t: "C++", s: "Programming fundamentals", d: "Variables, loops, arrays, functions and problem solving." },
    { t: "HTML", s: "Page structure", d: "Learning how to structure websites with clean, meaningful HTML." },
    { t: "CSS", s: "Styling and layout", d: "Creating responsive, modern interfaces with CSS." }
  ];
  const FLIP_MS = 1100, EVERY_MS = 3800;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const faces = [...flip.querySelectorAll(".face")];
  const ticket = flip.closest(".ticket");
  let current = 0, turns = 0, busy = false, paused = false, timer;

  const fill = (face, i) => {
    const pad = (n) => String(n).padStart(2, "0");
    face.querySelector(".f-count").textContent = `${pad(i + 1)} / ${pad(slides.length)}`;
    face.querySelector(".f-title").textContent = slides[i].t;
    face.querySelector(".f-sub").textContent = slides[i].s;
    face.querySelector(".f-desc").textContent = slides[i].d;
  };
  fill(faces[0], 0);
  fill(faces[1], 1);

  // dir = 1 flips forward, dir = -1 flips back the other way
  function step(dir) {
    if (busy) return;
    busy = true;
    const hidden = faces[turns % 2 === 0 ? 1 : 0];
    const shown = faces[turns % 2 === 0 ? 0 : 1];
    current = (current + dir + slides.length) % slides.length;
    fill(hidden, current);
    hidden.setAttribute("aria-hidden", "false");
    shown.setAttribute("aria-hidden", "true");
    turns += dir;
    flip.style.transform = `rotateY(${turns * 180}deg)`;
    setTimeout(() => { busy = false; }, reduce ? 0 : FLIP_MS);
  }

  function schedule() {
    clearTimeout(timer);
    if (reduce || paused) return;
    timer = setTimeout(() => { step(1); schedule(); }, EVERY_MS);
  }

  document.getElementById("flipPrev").addEventListener("click", () => { step(-1); schedule(); });
  document.getElementById("flipNext").addEventListener("click", () => { step(1); schedule(); });
  ticket.addEventListener("mouseenter", () => { paused = true; clearTimeout(timer); });
  ticket.addEventListener("mouseleave", () => { paused = false; schedule(); });
  ticket.addEventListener("focusin", () => { paused = true; clearTimeout(timer); });
  ticket.addEventListener("focusout", () => { paused = false; schedule(); });
  schedule();
})();