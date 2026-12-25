// Tarjeta para rascar. Al descubrirla, los precios con oferta, el formulario
// y los enlaces de WhatsApp muestran el descuento. Se recuerda en el navegador.

const KEY = "uziel-oferta";
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ticket = document.querySelector("#ticket");
const field = document.querySelector("[data-offer-field]");

const saved = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

/** Aplica el descuento en toda la página. */
const applyOffer = code => {
  document.documentElement.classList.add("has-offer");
  document
    .querySelectorAll("[data-offer-show]")
    .forEach(el => (el.hidden = false));
  if (field) field.disabled = false;
  document.querySelectorAll("[data-offer-wa]").forEach(a => {
    a.href += encodeURIComponent(`Tengo el código ${code}. `);
    a.removeAttribute("data-offer-wa");
  });
};

if (ticket) {
  const code = ticket.dataset.code;
  if (saved() === code) {
    applyOffer(code);
    ticket.classList.add("is-open");
  } else setupScratch(code);
} else if (field && saved() && field.value.includes(saved())) {
  applyOffer(saved()); // páginas sin tarjeta, como /contacto/
}

function setupScratch(code) {
  const canvas = ticket.querySelector("canvas");
  const skip = document.querySelector("#offer-skip");
  const ctx = canvas.getContext("2d");
  const foot = ticket.querySelector(".ticket-foot");
  const COLS = 24,
    ROWS = 14;
  const cells = new Set();
  let w = 0,
    h = 0,
    brush = 30,
    last = null,
    open = false;

  const paint = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    brush = Math.max(24, w * 0.055);
    cells.clear();
    const display = getComputedStyle(
      ticket.querySelector(".ticket-num")
    ).fontFamily;

    ctx.fillStyle = "#d4ff3a";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#0a0a0b";
    ctx.textBaseline = "middle";

    // trama con el nombre del sitio
    ctx.save();
    ctx.globalAlpha = 0.1;
    ctx.font = `22px ${display}`;
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-0.2);
    const step = ctx.measureText("UZIEL.DEV").width + 22;
    for (let y = -h, r = 0; y < h; y += 32, r++)
      for (let x = -w - (r % 2) * (step / 2); x < w; x += step)
        ctx.fillText("UZIEL.DEV", x, y);
    ctx.restore();

    ctx.textAlign = "center";
    ctx.font = `${Math.min(w * 0.2, h * 0.42)}px ${display}`;
    ctx.fillText("RASCA AQUÍ", w / 2, h / 2);
  };

  // Pedacitos que caen al rascar
  const crumbs = (x, y, n, power = 1) => {
    if (reduce) return;
    const box = canvas.getBoundingClientRect();
    const t = ticket.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const el = document.createElement("i");
      el.className = "crumb";
      el.style.left = `${x + box.left - t.left}px`;
      el.style.top = `${y + box.top - t.top}px`;
      el.style.background =
        power > 1
          ? ["#d4ff3a", "#ff7ad9", "#ff5b1f", "#3a5bff"][i % 4]
          : "#b4dc1f";
      ticket.append(el);
      const dx = (Math.random() - 0.5) * 120 * power;
      const up = -(20 + Math.random() * 70) * power;
      const spin = (Math.random() - 0.5) * 900;
      el.animate(
        [
          { transform: "none", easing: "cubic-bezier(.2,.7,.5,1)" },
          {
            transform: `translate(${dx * 0.5}px,${up}px) rotate(${spin / 2}deg)`,
            offset: 0.35,
            opacity: 1,
            easing: "cubic-bezier(.5,0,.9,.6)",
          },
          {
            transform: `translate(${dx}px,${260 + Math.random() * 160}px) rotate(${spin}deg)`,
            opacity: 0,
          },
        ],
        { duration: 900 + Math.random() * 600 }
      ).onfinish = () => el.remove();
    }
  };

  const reveal = () => {
    if (open) return;
    open = true;
    ro.disconnect();
    try {
      localStorage.setItem(KEY, code);
    } catch {
      /* navegación privada: solo dura esta visita */
    }
    foot.inert = false;
    ticket.classList.remove("is-covered");
    ticket.classList.add("is-open");
    // si el foco estaba en "Mostrar sin rascar", pasa al siguiente paso
    if (document.activeElement === skip)
      foot.querySelector("a").focus({ preventScroll: true });
    skip.hidden = true;
    applyOffer(code);
    crumbs(w / 2, h / 2, 44, 3);
  };

  const scratch = (a, b) => {
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineWidth = brush * 2;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x + 0.01, b.y);
    ctx.stroke();
    // borde irregular
    for (let i = 0; i < 10; i++) {
      const ang = Math.random() * Math.PI * 2;
      const r = brush * (0.9 + Math.random() * 0.35);
      ctx.beginPath();
      ctx.arc(
        b.x + Math.cos(ang) * r,
        b.y + Math.sin(ang) * r,
        1 + Math.random() * 4,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    // área descubierta, sin leer los píxeles del canvas
    const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / brush) || 1;
    for (let s = 0; s <= steps; s++) {
      const x = a.x + ((b.x - a.x) * s) / steps,
        y = a.y + ((b.y - a.y) * s) / steps;
      for (let c = 0; c < COLS; c++)
        for (let r = 0; r < ROWS; r++)
          if (
            Math.hypot(((c + 0.5) * w) / COLS - x, ((r + 0.5) * h) / ROWS - y) <
            brush
          )
            cells.add(r * COLS + c);
    }
    if (cells.size > COLS * ROWS * 0.45) reveal();
  };

  // offsetX/Y ya toma en cuenta la rotación de la tarjeta
  const at = e => ({ x: e.offsetX, y: e.offsetY });
  canvas.addEventListener("pointerdown", e => {
    if (open) return;
    canvas.setPointerCapture(e.pointerId);
    last = at(e);
    scratch(last, last);
    crumbs(last.x, last.y, 4);
  });
  canvas.addEventListener("pointermove", e => {
    if (!last || open) return;
    const p = at(e);
    if (Math.hypot(p.x - last.x, p.y - last.y) < 3) return;
    scratch(last, p);
    if (Math.random() < 0.5) crumbs(p.x, p.y, 2);
    last = p;
  });
  const end = () => (last = null);
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
  skip.addEventListener("click", reveal);

  canvas.hidden = skip.hidden = false;
  foot.inert = true;
  ticket.classList.add("is-covered");
  const ro = new ResizeObserver(() => {
    if (canvas.clientWidth !== w || canvas.clientHeight !== h) paint();
  });
  document.fonts.ready.then(() => {
    if (!open) {
      paint();
      ro.observe(canvas);
    }
  });
  paint();
}
