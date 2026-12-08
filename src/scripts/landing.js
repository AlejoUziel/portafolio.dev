// Interacciones del sitio. Cada bloque revisa que sus elementos existan,
// así el mismo script funciona en el home y en páginas como /posts/.

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover)").matches;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const lerp = (a, b, t) => a + (b - a) * t;

// Puntero compartido por todos los efectos
const ptr = { x: innerWidth / 2, y: innerHeight / 2 };
const mouse = { x: 0.5, y: 0.5 };
const sm = { x: 0.5, y: 0.5 }; // versión suavizada
addEventListener("pointermove", e => {
  ptr.x = e.clientX;
  ptr.y = e.clientY;
  mouse.x = ptr.x / innerWidth;
  mouse.y = ptr.y / innerHeight;
});

/* ---------- reloj (Roatán, UTC-6) ---------- */
const clocks = $$("[data-clock]");
if (clocks.length) {
  const fmt = new Intl.DateTimeFormat("es-HN", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Tegucigalpa",
  });
  const tick = () => {
    const t = fmt.format(new Date());
    clocks.forEach(c => (c.textContent = t));
  };
  tick();
  setInterval(tick, 15000);
}

/* ---------- fondo aurora ---------- */
const cv = $("#aurora");
if (cv) {
  const ctx = cv.getContext("2d");
  const blobs = [
    { c: "#3a5bff", r: 0.38, x: 0.25, y: 0.3, sx: 0.00021, sy: 0.00017 },
    { c: "#d4ff3a", r: 0.22, x: 0.75, y: 0.25, sx: 0.00017, sy: 0.00023 },
    { c: "#ff5b1f", r: 0.26, x: 0.6, y: 0.75, sx: 0.00025, sy: 0.00013 },
    { c: "#ff7ad9", r: 0.24, x: 0.15, y: 0.8, sx: 0.00013, sy: 0.00027 },
  ];
  const size = () => {
    cv.width = cv.offsetWidth / 2;
    cv.height = cv.offsetHeight / 2;
  };
  size();
  addEventListener("resize", size);
  const draw = t => {
    const w = cv.width,
      h = cv.height;
    ctx.fillStyle = "#0a0a0b";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    blobs.forEach((b, i) => {
      const x =
        (b.x +
          Math.sin(t * b.sx + i) * 0.15 +
          (sm.x - 0.5) * 0.15 * (i % 2 ? 1 : -1)) *
        w;
      const y = (b.y + Math.cos(t * b.sy + i) * 0.15 + (sm.y - 0.5) * 0.15) * h;
      const r = b.r * Math.max(w, h);
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, b.c + "aa");
      g.addColorStop(1, b.c + "00");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
    ctx.globalCompositeOperation = "source-over";
    if (!reduce) requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

/* ---------- loop principal: cursor + stickers ---------- */
const cur = $(".cursor"),
  dot = $(".cursor-dot"),
  label = $(".cursor-label");
const stickers = $$(".sticker");
const c = { x: ptr.x, y: ptr.y };
const frame = () => {
  sm.x = lerp(sm.x, mouse.x, 0.04);
  sm.y = lerp(sm.y, mouse.y, 0.04);
  if (fine && cur) {
    c.x = lerp(c.x, ptr.x, 0.18);
    c.y = lerp(c.y, ptr.y, 0.18);
    cur.style.transform = `translate(${c.x}px,${c.y}px) translate(-50%,-50%)`;
    dot.style.transform = `translate(${ptr.x}px,${ptr.y}px) translate(-50%,-50%)`;
  }
  if (!reduce && stickers.length) {
    const dx = sm.x - 0.5,
      dy = sm.y - 0.5,
      s = scrollY;
    stickers.forEach(el => {
      const d = +el.dataset.depth;
      el.style.transform = `translate(${dx * d}px,${dy * d - (s * d) / 120}px)`;
    });
  }
  requestAnimationFrame(frame);
};
requestAnimationFrame(frame);

if (fine && cur) {
  $$("[data-cursor]").forEach(el => {
    el.addEventListener("pointerenter", () => {
      label.textContent = el.dataset.cursor;
      cur.classList.add("big");
    });
    el.addEventListener("pointerleave", () => cur.classList.remove("big"));
  });
}

/* ---------- botones magnéticos ---------- */
if (fine && !reduce)
  $$(".magnetic").forEach(el => {
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2,
        y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * 0.3}px,${y * 0.4}px)`;
    });
    el.addEventListener("pointerleave", () => (el.style.transform = ""));
  });

/* ---------- palabra rotativa del hero ---------- */
const sw = $(".swap-word");
if (sw && !reduce) {
  const words = JSON.parse(sw.dataset.words || "[]");
  let wi = 0;
  if (words.length > 1)
    setInterval(() => {
      sw.classList.add("out");
      setTimeout(() => {
        wi = (wi + 1) % words.length;
        sw.textContent = words[wi];
        sw.classList.remove("out");
        sw.classList.add("in");
        void sw.offsetWidth;
        sw.classList.remove("in");
      }, 450);
    }, 2400);
}

/* ---------- aparición al hacer scroll + contadores ---------- */
const countUp = el => {
  const to = +el.dataset.to;
  if (reduce) {
    el.textContent = to;
    return;
  }
  const t0 = performance.now(),
    dur = 1400;
  const step = t => {
    const p = Math.min(1, (t - t0) / dur);
    el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
const io = new IntersectionObserver(
  ents =>
    ents.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      $$(".count", e.target).forEach(countUp);
      io.unobserve(e.target);
    }),
  { threshold: 0.15 }
);
$$(".reveal").forEach((el, i) => {
  el.style.transitionDelay = (i % 4) * 80 + "ms";
  io.observe(el);
});

/* ---------- tarjetas de servicios: inclinación + luz ---------- */
if (fine && !reduce)
  $$(".tilt").forEach(el => {
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width,
        y = (e.clientY - r.top) / r.height;
      el.style.setProperty("--mx", x * 100 + "%");
      el.style.setProperty("--my", y * 100 + "%");
      el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 10}deg) rotateY(${(x - 0.5) * 12}deg)`;
    });
    el.addEventListener("pointerleave", () => (el.style.transform = ""));
  });

/* ---------- precios arrastrables (regresan con rebote) ---------- */
$$(".drag").forEach(card => {
  let sx = 0,
    sy = 0,
    down = false;
  card.addEventListener("pointerdown", e => {
    if (e.target.closest("a,button")) return;
    down = true;
    sx = e.clientX;
    sy = e.clientY;
    card.setPointerCapture(e.pointerId);
    card.classList.add("dragging");
    card.style.transition = "box-shadow .3s";
  });
  card.addEventListener("pointermove", e => {
    if (!down) return;
    const dx = e.clientX - sx,
      dy = e.clientY - sy;
    card.style.translate = `${dx}px ${dy}px`;
    card.style.rotate = `${dx * 0.04}deg`;
  });
  const up = () => {
    if (!down) return;
    down = false;
    card.classList.remove("dragging");
    card.style.transition =
      "translate .7s cubic-bezier(.3,1.6,.4,1), rotate .7s cubic-bezier(.3,1.6,.4,1), box-shadow .3s";
    card.style.translate = "0 0";
    card.style.rotate = "0deg";
  };
  card.addEventListener("pointerup", up);
  card.addEventListener("pointercancel", up);
});

/* ---------- formulario: FormSubmit (correo) o WhatsApp ---------- */
const form = $("#form");
if (form) {
  const plan = $("#plan", form);
  // ids de los planes anteriores (enlaces viejos a ?plan=)
  const legacy = { starter: "sitio", pro: "sitio", business: "reservas" };
  const pickPlan = id => {
    const o = $(`option[data-plan="${legacy[id] || id}"]`, plan);
    if (o) o.selected = true;
  };
  $$("[data-plan]:not(option)").forEach(a =>
    a.addEventListener("click", e => {
      e.preventDefault();
      pickPlan(a.dataset.plan);
      $("#contacto").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    })
  );
  // ?plan=pro preselecciona (compatible con los enlaces viejos a /contacto/?plan=)
  const params = new URLSearchParams(location.search);
  if (params.get("plan")) pickPlan(params.get("plan"));
  const ok = $("#form-ok", form);
  const err = $("#form-err", form);
  // Sin JS, Web3Forms regresa con ?enviado=1 después de enviar
  if (params.has("enviado")) ok.hidden = false;

  const sendWhatsApp = () => {
    const d = new FormData(form);
    const lines = [
      `Hola Uziel, soy ${d.get("nombre") || "..."}.`,
      d.get("negocio") ? `Negocio: ${d.get("negocio")}` : "",
      `Me interesa: ${d.get("proyecto")}`,
      d.get("mensaje") ? `\n${d.get("mensaje")}` : "",
    ].filter(Boolean);
    window.open(
      `${form.dataset.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`,
      "_blank",
      "noopener"
    );
  };
  $("#send-wa", form)?.addEventListener("click", sendWhatsApp);

  // Envío por correo sin salir de la página
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!form.access_key.value) return sendWhatsApp(); // aún sin clave
    const btn = $('button[type="submit"]', form);
    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Enviando…";
    ok.hidden = err.hidden = true;
    try {
      const res = await fetch(form.action, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.message);
      form.reset();
      ok.hidden = false;
    } catch {
      err.hidden = false;
    } finally {
      btn.disabled = false;
      btn.textContent = label;
    }
  });
}
/* ---------- footer gigante: ajustar al ancho + ola ---------- */
const mega = $("#mega");
if (mega) {
  const letters = $$("span", mega);
  const fit = () => {
    mega.style.fontSize = "100px";
    const w = letters.reduce((a, l) => a + l.offsetWidth, 0);
    mega.style.fontSize = ((100 * mega.clientWidth) / w) * 0.8 + "px";
  };
  document.fonts.ready.then(fit);
  addEventListener("resize", fit);

  if (!reduce) {
    const sc = letters.map(() => 1);
    let inside = false;
    mega.addEventListener("pointerenter", () => (inside = true));
    mega.addEventListener("pointerleave", () => (inside = false));
    const wave = () => {
      letters.forEach((l, i) => {
        let target = 1;
        if (inside) {
          const r = l.getBoundingClientRect();
          target =
            1 +
            Math.max(
              0,
              0.35 - Math.abs(ptr.x - (r.left + r.width / 2)) / innerWidth
            ) *
              1.6;
        }
        sc[i] = lerp(sc[i], target, 0.15);
        l.style.transform = `scaleY(${sc[i].toFixed(3)})`;
      });
      requestAnimationFrame(wave);
    };
    wave();
    new IntersectionObserver(
      ([e], o) => {
        if (!e.isIntersecting) return;
        letters.forEach((l, i) =>
          l.animate(
            [
              { transform: "translateY(60%) rotate(8deg)", opacity: 0 },
              { transform: "none", opacity: 1 },
            ],
            {
              duration: 900,
              delay: i * 70,
              easing: "cubic-bezier(.2,.8,.2,1)",
              fill: "backwards",
            }
          )
        );
        o.disconnect();
      },
      { threshold: 0.3 }
    ).observe(mega);
  }
}
