import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * Animaciones de la página de Platia (/platia), con GSAP como el home.
 *
 * PlatiaLayout agrega la clase `js-anim` a <html> (si el usuario no pide
 * movimiento reducido) para ocultar lo que entra animado y evitar parpadeos.
 * Si este script no corre en 3 s, el layout quita la clase y todo se ve.
 */

declare global {
  interface Window {
    __platiaReady?: boolean;
  }
}

const root = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
const $ = <T extends Element = HTMLElement>(
  s: string,
  c: ParentNode = document
) => c.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(
  s: string,
  c: ParentNode = document
) => [...c.querySelectorAll<T>(s)];

window.__platiaReady = true;

/* ---------- siempre: barra de progreso y menú que se esconde ---------- */
function initChrome() {
  const nav = $(".nav");
  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: self => {
      const y = self.scroll();
      nav?.classList.toggle("is-scrolled", y > 8);
      const hide = self.direction === 1 && y > 500;
      nav?.classList.toggle("is-hidden", hide);
      root.classList.toggle("nav-hidden", hide);
    },
  });
  const bar = $(".progress");
  if (bar)
    gsap.to(bar, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
    });
}

/* ---------- número que cuenta hacia arriba dentro de un texto ---------- */
// "L 1,260" → cuenta 0..1260 conservando prefijo, sufijo y decimales.
function countText(el: Element, tl?: gsap.core.Timeline, at?: gsap.Position) {
  const node = [...el.childNodes].find(
    n => n.nodeType === 3 && /\d/.test(n.textContent || "")
  );
  if (!node) return;
  const m = (node.textContent || "").match(/^(\D*)([\d,]+(?:\.(\d+))?)(.*)$/s);
  if (!m) return;
  const [, pre, num, dec = "", post] = m;
  const to = parseFloat(num.replace(/,/g, ""));
  const fmt = (v: number) =>
    pre +
    v.toLocaleString("en-US", {
      minimumFractionDigits: dec.length,
      maximumFractionDigits: dec.length,
    }) +
    post;
  const o = { v: 0 };
  node.textContent = fmt(0);
  const tw = gsap.to(o, {
    v: to,
    duration: 1.2,
    ease: "power2.out",
    onUpdate: () => (node.textContent = fmt(o.v)),
  });
  if (tl) tl.add(tw, at);
}

/* ---------- títulos: palabras que suben desde una máscara ---------- */
function splitUp(el: HTMLElement, tl?: gsap.core.Timeline, at?: gsap.Position) {
  const split = SplitText.create(el, { type: "words", mask: "words" });
  gsap.set(el, { autoAlpha: 1 });
  const tw = gsap.from(split.words, {
    yPercent: 110,
    duration: 0.9,
    stagger: 0.05,
    ease: "power4.out",
    paused: !tl,
    scrollTrigger: tl
      ? undefined
      : { trigger: el, start: "top 85%", once: true },
  });
  if (tl) tl.add(tw.play(), at);
}

/* ---------- portada ---------- */
/* ---------- entrada: el logo se dibuja desde el mango del tenedor ---------- */
// Devuelve en cuántos segundos debe empezar la portada.
function initIntro(): number {
  const intro = $("#intro");
  if (!intro || !root.classList.contains("js-intro")) return 0;

  const q = gsap.utils.selector(intro);
  const svg = q(".intro-logo")[0];
  const tines = q(".intro-tine");
  const stem = q(".intro-stem");
  const neck = q(".intro-neck");
  const letters = q(".intro-letter");

  gsap.set([...tines, ...stem], {
    strokeDasharray: "1 2",
    strokeDashoffset: 1,
  });
  gsap.set(neck, { scaleY: 0, transformOrigin: "50% 100%" });
  gsap.set(letters, { y: 140 });
  gsap.set(svg, { visibility: "visible" });

  const done = () => {
    root.classList.remove("js-intro");
    intro.remove();
  };

  const tl = gsap.timeline({
    delay: 0.25,
    defaults: { ease: "power2.inOut" },
    onComplete: done,
  });

  // 1. Los dientes del tenedor se dibujan desde la punta.
  tl.to(tines, {
    strokeDashoffset: 0,
    duration: 0.4,
    stagger: 0.07,
    ease: "power2.out",
  })
    .to(neck, { scaleY: 1, duration: 0.25, ease: "power2.out" }, "-=0.1")
    // 2. El trazo sube por el mango y da la vuelta a la P.
    .to(stem, { strokeDashoffset: 0, duration: 1.25 }, "-=0.05")
    // 3. "Platia" sube letra por letra.
    .to(
      letters,
      { y: 0, duration: 0.7, stagger: 0.07, ease: "power3.out" },
      "-=0.3"
    )
    .addLabel("out", "+=0.45")
    // 4. Sale el logo y la cortina azul sube.
    .to(
      svg,
      { scale: 0.94, autoAlpha: 0, duration: 0.4, ease: "power2.in" },
      "out"
    )
    .to(
      intro,
      { yPercent: -100, duration: 0.85, ease: "power4.inOut" },
      "-=0.1"
    );

  // Un clic o una tecla salta la entrada.
  const skip = () => tl.progress() < 0.8 && tl.seek("out");
  intro.addEventListener("click", skip, { once: true });
  addEventListener("keydown", skip, { once: true });

  return tl.duration() - 0.55;
}

function initHero(delay = 0) {
  const h1 = $(".hero h1");
  const device = $(".hero .device");
  const ticket = $(".float-ticket");
  const tl = gsap.timeline({ delay, defaults: { ease: "power3.out" } });

  if (h1) {
    const split = SplitText.create(h1, {
      type: "words,chars",
      mask: "words",
    });
    gsap.set(h1, { autoAlpha: 1 });
    tl.from(split.chars, {
      yPercent: 115,
      rotate: 6,
      duration: 0.8,
      stagger: 0.012,
    });
  }

  tl.fromTo(
    [".hero .lead", ".hero .cta-row .btn", ".hero .reassure"],
    { autoAlpha: 0, y: 24 },
    { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.1 },
    "-=0.8"
  );

  if (device) {
    tl.fromTo(
      device,
      {
        autoAlpha: 0,
        y: 90,
        rotationX: 28,
        scale: 0.9,
        transformPerspective: 1400,
        transformOrigin: "50% 100%",
      },
      {
        autoAlpha: 1,
        y: 0,
        rotationX: 0,
        scale: 1,
        duration: 1.3,
        ease: "expo.out",
      },
      0.15
    );
    const total = $(".mo-total b", device);
    if (total) countText(total, tl, 0.7);
    tl.from(
      $$(".mo-dish", device),
      { autoAlpha: 0, y: 14, stagger: 0.05, duration: 0.5 },
      0.6
    ).from(
      $$(".mo-lines li", device),
      { autoAlpha: 0, x: 20, stagger: 0.12, duration: 0.5 },
      0.8
    );
  }

  if (ticket)
    tl.fromTo(
      ticket,
      { autoAlpha: 0, x: -40, rotate: -6 },
      {
        autoAlpha: 1,
        x: 0,
        rotate: 0,
        duration: 0.8,
        ease: "back.out(1.6)",
      },
      "-=0.5"
    );

  // Iconos de la franja de datos: se dibujan con el trazo.
  tl.fromTo(
    ".facts li",
    { autoAlpha: 0, y: 16 },
    { autoAlpha: 1, y: 0, stagger: 0.1, duration: 0.6 },
    "-=0.6"
  );
  $$<SVGGeometryElement>(".facts svg path, .facts svg circle").forEach(p => {
    p.setAttribute("pathLength", "1");
    tl.fromTo(
      p,
      { strokeDasharray: 1, strokeDashoffset: 1 },
      { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut" },
      "-=0.9"
    );
  });

  // La tablet se inclina con el mouse (efecto 3D).
  const shot = $(".hero-shot");
  if (device && shot && fine) {
    const rx = gsap.quickTo(device, "rotationX", {
      duration: 0.8,
      ease: "power3",
    });
    const ry = gsap.quickTo(device, "rotationY", {
      duration: 0.8,
      ease: "power3",
    });
    tl.call(() => {
      shot.addEventListener("pointermove", e => {
        const r = shot.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 12);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 9);
      });
      shot.addEventListener("pointerleave", () => {
        rx(0);
        ry(0);
      });
    });
  }

  // Al bajar, la tablet se aleja un poco hacia atrás.
  if (device)
    gsap.to(device, {
      yPercent: 8,
      scale: 0.96,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });

  tl.call(heroLoop);
}

/* Demo en bucle: el mesero toca "Enviar a cocina" y la comanda vuela. */
function heroLoop() {
  const send = $(".hero .mo-send");
  const pill = $(".hero .mo-head .pill");
  const ticket = $(".float-ticket");
  const chip = $(".float-ticket .ft-head span");
  if (!send || !pill || !ticket || getComputedStyle(ticket).display === "none")
    return;

  const tap = document.createElement("span");
  tap.className = "tap";
  tap.setAttribute("aria-hidden", "true");
  send.append(tap);

  const loop = gsap.timeline({ repeat: -1, repeatDelay: 1.6, delay: 1.8 });
  loop
    .to(ticket, {
      autoAlpha: 0,
      x: 40,
      y: -20,
      scale: 0.9,
      duration: 0.45,
      ease: "power2.in",
    })
    .call(() => {
      pill.textContent = "Abierta";
    })
    .fromTo(
      tap,
      { scale: 0, autoAlpha: 0.9 },
      { scale: 1, duration: 0.25, ease: "power2.out" },
      "+=0.5"
    )
    .to(send, { scale: 0.95, duration: 0.12, yoyo: true, repeat: 1 }, "<0.1")
    .to(tap, { scale: 3, autoAlpha: 0, duration: 0.6, ease: "power2.out" })
    .call(
      () => {
        pill.textContent = "En cocina";
      },
      undefined,
      "<"
    )
    .fromTo(
      pill,
      { scale: 0.7 },
      { scale: 1, duration: 0.5, ease: "back.out(3)" },
      "<"
    )
    .fromTo(
      ticket,
      { autoAlpha: 0, x: 160, y: -90, rotate: 10, scale: 0.75 },
      {
        autoAlpha: 1,
        x: 0,
        y: 0,
        rotate: 0,
        scale: 1,
        duration: 0.9,
        ease: "back.out(1.3)",
      },
      "<0.1"
    )
    .fromTo(
      chip,
      { scale: 0 },
      { scale: 1, duration: 0.45, ease: "back.out(3)" },
      "-=0.3"
    )
    .to({}, { duration: 2.6 });

  ScrollTrigger.create({
    trigger: ".hero",
    start: "top top",
    end: "bottom top",
    onToggle: self => (self.isActive ? loop.play() : loop.pause()),
  });
}

/* ---------- luz que sigue al cursor en fondos y tarjetas ---------- */
function initSpotlights() {
  if (!fine) return;
  $$("[data-spot], .b-card").forEach(el => {
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });
}

/* ---------- botones magnéticos ---------- */
function initMagnetic() {
  if (!fine) return;
  $$("[data-magnetic]").forEach(el => {
    const x = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3" });
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.3);
      y((e.clientY - r.top - r.height / 2) * 0.4);
    });
    el.addEventListener("pointerleave", () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.4)" });
    });
  });
}

/* ---------- títulos y apariciones al hacer scroll ---------- */
function initReveals() {
  $$(".sec-head h2, .demo-copy h2, .step-copy h3").forEach(el => splitUp(el));

  // Título del problema: se "entinta" palabra por palabra con el scroll.
  const ink = $(".problem-copy h2");
  if (ink) {
    const split = SplitText.create(ink, { type: "words" });
    gsap.fromTo(
      split.words,
      { opacity: 0.14 },
      {
        opacity: 1,
        stagger: 0.1,
        ease: "none",
        scrollTrigger: {
          trigger: ink,
          start: "top 80%",
          end: "bottom 45%",
          scrub: true,
        },
      }
    );
  }

  const els = $$(
    ".sec-head p, .problem-copy p, .guide, .step-copy p, .ticks li, .faq details, .demo-copy p, .demo-alt li, .form"
  );
  gsap.set(els, { autoAlpha: 0, y: 36 });
  ScrollTrigger.batch(els, {
    start: "top 88%",
    once: true,
    onEnter: batch =>
      gsap.to(batch, {
        autoAlpha: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: "power3.out",
        overwrite: true,
      }),
  });

  // Problemas: la línea de arriba se dibuja y el texto sube.
  const pains = $$(".pains li");
  gsap.set(pains, { autoAlpha: 0, y: 30, "--line-s": 0 });
  ScrollTrigger.batch(pains, {
    start: "top 88%",
    once: true,
    onEnter: batch =>
      gsap.to(batch, {
        autoAlpha: 1,
        y: 0,
        "--line-s": 1,
        duration: 0.9,
        stagger: 0.12,
        ease: "power3.out",
      }),
  });

  // Resaltado cian de la frase del guía.
  const strong = $(".guide strong");
  if (strong)
    gsap.fromTo(
      strong,
      { "--hl": "0%" },
      {
        "--hl": "100%",
        duration: 1.1,
        ease: "power2.inOut",
        scrollTrigger: { trigger: strong, start: "top 80%", once: true },
      }
    );
}

/* ---------- cómo funciona: recorrido fijo + pantallas animadas ---------- */
function initHow() {
  const flowItems = $$(".flow li");
  const steps = $$(".step");

  steps.forEach((step, i) => {
    const link = flowItems[i]?.querySelector("a");
    ScrollTrigger.create({
      trigger: step,
      start: "top 60%",
      // El último paso queda activo hasta salir de la sección.
      end: i === steps.length - 1 ? "bottom top" : "bottom 60%",
      onToggle: self => link?.classList.toggle("on", self.isActive),
      onEnter: () => flowItems[i]?.classList.add("reached"),
      onLeaveBack: () => flowItems[i]?.classList.remove("reached"),
    });

    const shot = $(".step-shot", step);
    const mock = shot && $(".mock", shot);
    if (!shot || !mock) return;

    const tl = gsap.timeline({
      defaults: { ease: "power3.out" },
      scrollTrigger: { trigger: shot, start: "top 78%", once: true },
    });
    tl.from(shot, {
      autoAlpha: 0,
      y: 70,
      rotationX: 12,
      transformPerspective: 1200,
      transformOrigin: "50% 100%",
      duration: 1.1,
    });

    if (mock.classList.contains("mock-tables")) animTables(mock, tl);
    if (mock.classList.contains("mock-dish")) animDish(mock, tl);
    if (mock.classList.contains("mock-kitchen")) animKitchen(mock, tl);
    if (mock.classList.contains("mock-checkout")) animCheckout(mock, tl);

    // Parallax suave y tilt 3D con el mouse.
    gsap.fromTo(
      mock,
      { y: 30 },
      {
        y: -30,
        ease: "none",
        scrollTrigger: {
          trigger: step,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      }
    );
    if (fine) {
      const rx = gsap.quickTo(mock, "rotationX", {
        duration: 0.7,
        ease: "power3",
      });
      const ry = gsap.quickTo(mock, "rotationY", {
        duration: 0.7,
        ease: "power3",
      });
      gsap.set(mock, { transformPerspective: 1200 });
      shot.addEventListener("pointermove", e => {
        const r = shot.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 8);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 6);
      });
      shot.addEventListener("pointerleave", () => {
        rx(0);
        ry(0);
      });
    }
  });
}

function animTables(m: HTMLElement, tl: gsap.core.Timeline) {
  tl.from(
    $$(".mt-table", m),
    {
      autoAlpha: 0,
      scale: 0.8,
      y: 16,
      duration: 0.6,
      stagger: { each: 0.07, from: "start" },
      ease: "back.out(1.7)",
    },
    "-=0.6"
  );
  $$(".mt-foot b, .mt-foot span", m).forEach(el => countText(el, tl, "-=1"));
}

function animDish(m: HTMLElement, tl: gsap.core.Timeline) {
  const extra = $(".md-extra.on", m);
  const chip = $(".md-quick .chip.on", m);
  const note = $(".md-note", m);
  const add = $(".md-add", m);
  extra?.classList.remove("on");
  chip?.classList.remove("on");
  const textNode = note?.firstChild;
  const full = textNode?.textContent || "";
  if (textNode) textNode.textContent = "";

  tl.from(
    $$(".md-extra", m),
    { autoAlpha: 0, x: -16, stagger: 0.08, duration: 0.5 },
    "-=0.5"
  )
    .call(() => extra?.classList.add("on"), undefined, "+=0.2")
    .fromTo(
      extra,
      { scale: 0.96 },
      { scale: 1, duration: 0.5, ease: "back.out(3)" },
      "<"
    )
    .call(() => chip?.classList.add("on"), undefined, "+=0.35")
    .fromTo(
      chip,
      { scale: 0.8 },
      { scale: 1, duration: 0.5, ease: "back.out(3)" },
      "<"
    );
  if (textNode) {
    const o = { n: 0 };
    tl.to(
      o,
      {
        n: full.length,
        duration: full.length * 0.06,
        ease: "none",
        onUpdate: () => (textNode.textContent = full.slice(0, Math.round(o.n))),
      },
      "+=0.2"
    );
  }
  tl.call(() => add?.classList.add("shine"));
}

function animKitchen(m: HTMLElement, tl: gsap.core.Timeline) {
  const late = $(".mk-ticket.late", m);
  tl.from(
    $$(".mk-ticket", m),
    { autoAlpha: 0, x: 70, stagger: 0.15, duration: 0.7, ease: "power3.out" },
    "-=0.6"
  ).from(
    $$(".mk-next div", m),
    { autoAlpha: 0, x: 20, stagger: 0.07, duration: 0.4 },
    "<0.2"
  );
  $$(".mk-t-head span", m).forEach(el => countText(el, tl, "<"));
  if (late) {
    tl.from(
      $(".mk-t-head", late),
      { backgroundColor: "#1c2740", duration: 0.5 },
      "+=0.1"
    )
      .to(
        late,
        { x: -6, duration: 0.06, repeat: 7, yoyo: true, ease: "none" },
        "<"
      )
      .set(late, { x: 0 })
      .call(() => late.classList.add("glow"));
  }
}

function animCheckout(m: HTMLElement, tl: gsap.core.Timeline) {
  const amount = $(".mc-amount b", m);
  if (amount) countText(amount, tl, "-=0.5");
  tl.fromTo(
    $(".mc-methods .on", m),
    { scale: 0.85 },
    { scale: 1, duration: 0.5, ease: "back.out(3)" },
    "-=0.6"
  );
  $$(".mc-row b", m).forEach(el => countText(el, tl, "<"));
  const inv = $(".mc-invoice", m);
  if (inv) {
    tl.fromTo(
      inv,
      { clipPath: "inset(0 0 100% 0)", y: -40 },
      {
        clipPath: "inset(0 0 0% 0)",
        y: 0,
        duration: 1.6,
        ease: "power1.inOut",
      },
      "-=0.8"
    ).from(
      $$(".mc-line", inv),
      { autoAlpha: 0, stagger: 0.06, duration: 0.3 },
      "-=1"
    );
  }
}

/* ---------- beneficios ---------- */
function initBenefits() {
  const cards = $$(".b-card");
  gsap.set(cards, { autoAlpha: 0, y: 40, scale: 0.96 });
  ScrollTrigger.batch(cards, {
    start: "top 88%",
    once: true,
    onEnter: batch =>
      gsap.to(batch, {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        duration: 0.9,
        stagger: 0.1,
        ease: "power3.out",
      }),
  });

  // Diagrama: alterna entre "en línea" y "sin internet". Sin conexión, la
  // nube se apaga pero las tablets y la cocina siguen hablando con la caja.
  const net = $(".net");
  const status = $(".net-status");
  if (!net || !status) return;
  let timer = 0;
  let offline = false;
  const tick = () => {
    offline = !offline;
    net.classList.toggle("offline", offline);
    status.textContent = offline ? status.dataset.off! : status.dataset.on!;
    gsap.fromTo(
      status,
      { y: 8, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.4 }
    );
  };
  ScrollTrigger.create({
    trigger: net,
    start: "top bottom",
    end: "bottom top",
    onToggle: self => {
      net.classList.toggle("live", self.isActive);
      clearInterval(timer);
      if (self.isActive) timer = window.setInterval(tick, 3200);
    },
  });
}

/* ---------- plan: la línea avanza con el scroll ---------- */
function initPlan() {
  const list = $(".plan-list");
  if (!list) return;
  const items = $$("li", list);
  gsap.set(items, { "--fill": 0, "--pop": 0 });
  gsap.to(items, {
    "--fill": 1,
    stagger: 0.6,
    ease: "none",
    scrollTrigger: {
      trigger: list,
      start: "top 75%",
      end: "bottom 55%",
      scrub: true,
    },
  });
  ScrollTrigger.batch(items, {
    start: "top 85%",
    once: true,
    onEnter: batch =>
      gsap.to(batch, {
        "--pop": 1,
        duration: 0.7,
        stagger: 0.25,
        ease: "back.out(2.5)",
      }),
  });
  gsap.from($$("h3, p", list), {
    autoAlpha: 0,
    y: 24,
    stagger: 0.08,
    duration: 0.7,
    ease: "power3.out",
    scrollTrigger: { trigger: list, start: "top 80%", once: true },
  });
}

/* ---------- footer: logo gigante que sube ---------- */
function initFooter() {
  const giant = $(".foot-giant .logo");
  if (!giant) return;
  gsap.fromTo(
    giant,
    { yPercent: 60, autoAlpha: 0.2 },
    {
      yPercent: 0,
      autoAlpha: 1,
      ease: "none",
      scrollTrigger: {
        trigger: ".foot",
        start: "top bottom",
        end: "bottom bottom",
        scrub: true,
      },
    }
  );
}

initChrome();
if (!reduce) {
  initHero(initIntro());
  initSpotlights();
  initMagnetic();
  initReveals();
  initHow();
  initBenefits();
  initPlan();
  initFooter();
}
root.classList.remove("js-anim");
if (reduce) root.classList.remove("js-intro");
// Las fuentes cambian medidas: recalcular posiciones cuando terminen de cargar.
document.fonts?.ready.then(() => ScrollTrigger.refresh());
