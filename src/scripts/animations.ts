import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";

gsap.registerPlugin(ScrollTrigger, SplitText, Draggable, InertiaPlugin);

/**
 * Animaciones del sitio con GSAP.
 *
 * Marca los elementos en el HTML con atributos:
 *   data-animate="hero-title"  → título dividido en letras (entrada)
 *   data-animate="hero"        → aparece en secuencia al cargar
 *   data-animate="reveal"      → aparece al entrar en pantalla (scroll)
 *   data-count="16000"         → número que cuenta hacia arriba
 *   data-tilt                  → tarjeta con inclinación 3D al pasar el mouse
 *   data-magnetic              → botón que sigue al cursor
 *   data-ink                   → título que se llena de tinta con el scroll
 *   data-drag                  → tarjeta que se arrastra y regresa con rebote
 *
 * El elemento <html> recibe la clase `js-anim` (ver Layout.astro), que oculta
 * los elementos animados hasta que GSAP los muestra para evitar parpadeos.
 * Si el usuario prefiere movimiento reducido, nada se oculta ni se anima.
 */

const REDUCED = "(prefers-reduced-motion: reduce)";
const ANIM_CLASS = "js-anim";
const INTRO_CLASS = "js-intro";

let mm: gsap.MatchMedia | null = null;
/** Momento (performance.now) antes del cual no se revela nada con scroll. */
let revealNotBefore = 0;

/**
 * Pantalla de inicio "</> uziel.dev". Se muestra en cada carga o recarga
 * completa; Layout.astro agrega la clase `js-intro`. Al navegar entre
 * paginas con el ClientRouter no se repite.
 * Devuelve en cuantos segundos debe empezar el resto de animaciones.
 */
function initIntro(): number {
  const root = document.documentElement;
  const intro = document.querySelector<HTMLElement>("#intro");
  if (!intro || !root.classList.contains(INTRO_CLASS)) return 0;

  const q = gsap.utils.selector(intro);
  const name = SplitText.create(q("[data-intro='name']"), { type: "chars" });

  const tl = gsap.timeline({
    defaults: { ease: "power3.out" },
    onComplete: () => root.classList.remove(INTRO_CLASS),
  });

  tl.from(q("[data-intro='lt']"), { x: "0.6em", autoAlpha: 0, duration: 0.5 })
    .from(
      q("[data-intro='gt']"),
      { x: "-0.6em", autoAlpha: 0, duration: 0.5 },
      "<"
    )
    .from(
      q("[data-intro='slash']"),
      {
        scaleY: 0,
        rotate: -90,
        autoAlpha: 0,
        duration: 0.6,
        ease: "back.out(2)",
      },
      "-=0.2"
    )
    .addLabel("type", "+=0.05");

  // "Escribe" uziel.dev letra por letra: cada letra aparece y el cursor la
  // sigue. El ancho se fija antes para que el logo no se mueva al escribir.
  const typed = q("[data-intro='typed']")[0];
  if (typed) gsap.set(typed, { width: typed.offsetWidth });
  gsap.set(name.chars, { display: "none" });
  name.chars.forEach((char, i) => {
    tl.set(char, { display: "inline-block" }, `type+=${i * 0.06}`);
  });

  tl.to(
    q("[data-intro='caret']"),
    { autoAlpha: 0, duration: 0.01, repeat: 3, yoyo: true, repeatDelay: 0.15 },
    ">"
  )
    .to(q("[data-intro='logo']"), {
      scale: 0.92,
      autoAlpha: 0,
      duration: 0.4,
      ease: "power2.in",
    })
    .to(
      intro,
      { yPercent: -100, duration: 0.8, ease: "power4.inOut" },
      "-=0.1"
    );

  // El hero entra mientras la cortina sube.
  return tl.duration() - 0.5;
}

function initHero(delay = 0) {
  const title = document.querySelector<HTMLElement>(
    '[data-animate="hero-title"]'
  );
  const items = gsap.utils.toArray<HTMLElement>('[data-animate="hero"]');
  if (!title && items.length === 0) return;

  const tl = gsap.timeline({ delay, defaults: { ease: "power3.out" } });

  if (title) {
    const split = SplitText.create(title, {
      type: "words,chars",
      mask: "words",
    });
    gsap.set(title, { autoAlpha: 1 });
    tl.from(split.chars, {
      yPercent: 110,
      rotate: 8,
      duration: 0.8,
      stagger: 0.03,
    });
  }

  if (items.length) {
    tl.fromTo(
      items,
      { autoAlpha: 0, y: 24 },
      { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.12 },
      title ? "-=0.45" : 0
    );
  }
}

function initReveal() {
  const els = gsap.utils.toArray<HTMLElement>('[data-animate="reveal"]');
  if (!els.length) return;

  gsap.set(els, { autoAlpha: 0, y: 40 });

  // batch agrupa los elementos que entran juntos (ej. una fila de tarjetas)
  // y los anima con un pequeño desfase entre ellos.
  ScrollTrigger.batch(els, {
    start: "top 88%",
    once: true,
    onEnter: batch =>
      gsap.to(batch, {
        delay: Math.max(0, (revealNotBefore - performance.now()) / 1000),
        autoAlpha: 1,
        y: 0,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.12,
        overwrite: "auto",
      }),
  });
}

function initCounters() {
  gsap.utils.toArray<HTMLElement>("[data-count]").forEach(el => {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) return;
    const prefix = el.dataset.countPrefix ?? "";
    const original = el.textContent;
    const fmt = new Intl.NumberFormat("en-US");
    const state = { value: 0 };

    gsap.to(state, {
      value: target,
      duration: 1.6,
      ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
      onUpdate: () => {
        el.textContent = `${prefix}${fmt.format(Math.round(state.value))}`;
      },
      onComplete: () => {
        el.textContent = original;
      },
    });
  });
}

function initScrollProgress() {
  const bar = document.querySelector("#scroll-progress");
  if (!bar) return;
  gsap.fromTo(
    bar,
    { scaleX: 0 },
    {
      scaleX: 1,
      ease: "none",
      scrollTrigger: {
        start: 0,
        end: "max",
        scrub: 0.3,
      },
    }
  );
}

/**
 * Palabra que rota (data-rotate="a,b,c"): sale hacia arriba y entra la
 * siguiente desde abajo. Devuelve su limpieza.
 */
function initRotatingWords(startDelay = 0) {
  const restores: (() => void)[] = [];
  gsap.utils.toArray<HTMLElement>("[data-rotate]").forEach(el => {
    const words = (el.dataset.rotate ?? "")
      .split(",")
      .map(w => w.trim())
      .filter(Boolean);
    if (words.length < 2) return;
    const original = el.textContent;
    let i = 0;

    const tl = gsap.timeline({
      delay: startDelay + 2,
      repeat: -1,
      repeatDelay: 2,
    });
    tl.to(el, {
      yPercent: -100,
      autoAlpha: 0,
      duration: 0.35,
      ease: "power2.in",
    })
      .call(() => {
        i = (i + 1) % words.length;
        el.textContent = words[i];
      })
      .fromTo(
        el,
        { yPercent: 100, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 0.45, ease: "power3.out" }
      );
    restores.push(() => {
      tl.kill();
      el.textContent = original;
    });
  });

  return () => restores.forEach(fn => fn());
}

/**
 * Títulos que se llenan de tinta al aparecer en pantalla. Se reproduce una
 * sola vez y completo, para que nunca quede a medias si se deja de hacer scroll.
 */
function initInkText() {
  gsap.utils.toArray<HTMLElement>("[data-ink]").forEach(el => {
    gsap.set(el, { "--ink": "0%" });
    ScrollTrigger.create({
      trigger: el,
      start: "top 85%",
      once: true,
      onEnter: () =>
        gsap.to(el, {
          "--ink": "100%",
          delay:
            Math.max(0, (revealNotBefore - performance.now()) / 1000) + 0.3,
          duration: 0.9,
          ease: "power2.inOut",
        }),
    });
  });
}

/** Relleno de tinta de los botones: nace donde entra y sale el cursor. */
function initInkButtons(signal: AbortSignal) {
  const setOrigin = (e: PointerEvent) => {
    const btn = e.currentTarget as HTMLElement;
    const r = btn.getBoundingClientRect();
    btn.style.setProperty("--ink-x", `${e.clientX - r.left}px`);
    btn.style.setProperty("--ink-y", `${e.clientY - r.top}px`);
  };
  document.querySelectorAll<HTMLElement>(".btn-secondary").forEach(btn => {
    btn.addEventListener("pointerenter", setOrigin, { signal });
    btn.addEventListener("pointerleave", setOrigin, { signal });
  });
}

/**
 * Tarjetas arrastrables: se pueden lanzar y vuelven a su lugar con rebote.
 * Con mouse se mueven libremente; en pantallas táctiles solo en horizontal
 * para no bloquear el scroll vertical. Devuelve su limpieza.
 */
function initDraggable(finePointer: boolean) {
  const cards = gsap.utils.toArray<HTMLElement>("[data-drag]");
  if (!cards.length) return () => {};
  const root = document.documentElement;
  root.classList.add("js-drag");

  const draggables = cards.flatMap(card => {
    const rotate = gsap.quickTo(card, "rotation", {
      duration: 0.4,
      ease: "power3",
    });
    const goHome = () => {
      card.classList.remove("is-dragging");
      rotate(0);
      gsap.to(card, {
        x: 0,
        y: 0,
        rotationX: 0,
        rotationY: 0,
        duration: 1.1,
        ease: "elastic.out(1, 0.45)",
        overwrite: "auto",
      });
    };

    return Draggable.create(card, {
      type: finePointer ? "x,y" : "x",
      inertia: true,
      edgeResistance: 0.65,
      dragResistance: 0.05,
      zIndexBoost: true,
      minimumMovement: 6,
      onPress() {
        gsap.killTweensOf(card, "x,y");
      },
      onDragStart() {
        card.classList.add("is-dragging");
        gsap.to(card, { rotationX: 0, rotationY: 0, duration: 0.2 });
      },
      onDrag() {
        // Se inclina según la velocidad horizontal, como una carta en la mano.
        const vx = InertiaPlugin.getVelocity(card, "x") ?? 0;
        rotate(gsap.utils.clamp(-12, 12, vx / 80));
      },
      onRelease() {
        if (!this.isThrowing) goHome();
      },
      onThrowComplete: goHome,
      // Mantiene la inercia breve para que la tarjeta no salga de la vista.
      throwResistance: 2500,
      maxDuration: 0.6,
    });
  });

  return () => {
    draggables.forEach(d => d.kill());
    gsap.set(cards, { clearProps: "x,y,rotation,zIndex" });
    root.classList.remove("js-drag");
  };
}

/** Interacciones solo para dispositivos con mouse. Devuelve su limpieza. */
function initPointerEffects() {
  const controller = new AbortController();
  const { signal } = controller;

  initInkButtons(signal);

  gsap.utils.toArray<HTMLElement>("[data-tilt]").forEach(card => {
    gsap.set(card, { transformPerspective: 800 });
    const rotX = gsap.quickTo(card, "rotationX", {
      duration: 0.5,
      ease: "power3",
    });
    const rotY = gsap.quickTo(card, "rotationY", {
      duration: 0.5,
      ease: "power3",
    });

    const move = (e: PointerEvent) => {
      if (card.classList.contains("is-dragging")) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      rotY(x * 8);
      rotX(-y * 8);
    };
    const leave = () => {
      rotX(0);
      rotY(0);
    };
    card.addEventListener("pointermove", move, { signal });
    card.addEventListener("pointerleave", leave, { signal });
  });

  gsap.utils.toArray<HTMLElement>("[data-magnetic]").forEach(btn => {
    const xTo = gsap.quickTo(btn, "x", { duration: 0.4, ease: "power3" });
    const yTo = gsap.quickTo(btn, "y", { duration: 0.4, ease: "power3" });

    btn.addEventListener(
      "pointermove",
      e => {
        const r = btn.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.25);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
      },
      { signal }
    );
    btn.addEventListener(
      "pointerleave",
      () =>
        gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1,0.4)" }),
      { signal }
    );
  });

  return () => controller.abort();
}

function init() {
  (window as unknown as { __animReady?: boolean }).__animReady = true;

  mm = gsap.matchMedia();
  mm.add(
    {
      motion: `not ${REDUCED}`,
      reduced: REDUCED,
      finePointer: "(hover: hover) and (pointer: fine)",
    },
    c => {
      const { motion, finePointer } = c.conditions ?? {};
      const root = document.documentElement;
      if (!motion) {
        root.classList.remove(ANIM_CLASS, INTRO_CLASS);
        return;
      }
      const introDelay = initIntro();
      revealNotBefore = performance.now() + introDelay * 1000;
      initHero(introDelay);
      initReveal();
      initCounters();
      initScrollProgress();
      initInkText();
      const dragCleanup = initDraggable(Boolean(finePointer));
      const rotateCleanup = initRotatingWords(introDelay);
      const pointerCleanup = finePointer ? initPointerEffects() : undefined;
      return () => {
        rotateCleanup();
        dragCleanup();
        pointerCleanup?.();
        root.classList.remove(INTRO_CLASS);
      };
    }
  );

  // Recalcula posiciones cuando terminan de cargar fuentes e imágenes.
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

function cleanup() {
  mm?.revert();
  mm = null;
}

document.addEventListener("astro:page-load", init);
document.addEventListener("astro:before-swap", event => {
  cleanup();
  // El ClientRouter reemplaza los atributos de <html>; mantenemos la clase
  // para que la nueva página también oculte sus elementos antes de animarlos.
  if (!window.matchMedia(REDUCED).matches) {
    (
      event as unknown as { newDocument: Document }
    ).newDocument.documentElement.classList.add(ANIM_CLASS);
  }
});
