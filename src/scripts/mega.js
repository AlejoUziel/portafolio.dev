// UZIEL.DEV gigante del footer: las letras caen con gravedad y quedan de pie;
// después se pueden agarrar, lanzar y tumbar. matter-js se descarga solo al acercarse al footer;
// sin él (o con "reducir movimiento") el texto queda fijo en su lugar.

const mega = document.querySelector("#mega");
if (mega) init();

function init() {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const letters = [...mega.querySelectorAll("span")];
  const again = document.querySelector("#mega-again");

  const fit = () => {
    mega.style.fontSize = "100px";
    const w = letters.reduce((a, l) => a + l.offsetWidth, 0);
    mega.style.fontSize = ((100 * mega.clientWidth) / w) * 0.8 + "px";
  };

  let width = innerWidth;
  let rebuild = null;
  document.fonts.ready.then(() => {
    fit();
    if (reduce) return;
    new IntersectionObserver(
      async ([e], o) => {
        if (!e.isIntersecting) return;
        o.disconnect();
        try {
          const { default: Matter } = await import("matter-js");
          rebuild = start(Matter);
        } catch {
          /* sin física, el texto se queda como está */
        }
      },
      { rootMargin: "800px" }
    ).observe(mega);
  });
  addEventListener("resize", () => {
    // en celular la barra del navegador cambia el alto, no el ancho
    if (innerWidth === width) return;
    width = innerWidth;
    fit();
    rebuild?.();
  });

  function start({ Engine, Bodies, Body, Composite, Constraint, Sleeping }) {
    const STEP = 1000 / 120;
    const engine = Engine.create({
      enableSleeping: true,
      positionIterations: 10,
      velocityIterations: 8,
    });
    engine.gravity.y = 2.2;
    let items = [];
    let visible = false,
      dropped = false,
      raf = 0,
      prev = 0,
      acc = 0;
    let grab = null;
    let area = { left: 0, right: 0, floor: 0 };
    let maxSpeed = 30;

    // Caja de la tinta de cada letra (no la del span) respecto a #mega
    const measure = () => {
      const cs = getComputedStyle(mega);
      const ctx = document.createElement("canvas").getContext("2d");
      ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const probe = document.createElement("i");
      probe.style.cssText = "display:inline-block;width:0;height:0";
      letters[0].append(probe);
      const base = probe.offsetTop - letters[0].offsetTop;
      probe.remove();
      return letters.map(el => {
        const m = ctx.measureText(el.textContent.trim());
        const w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft;
        const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
        const ox = -m.actualBoundingBoxLeft + w / 2;
        const oy = base - m.actualBoundingBoxAscent + h / 2;
        el.style.transformOrigin = `${ox}px ${oy}px`;
        return { el, w, h, x: el.offsetLeft + ox, y: el.offsetTop + oy };
      });
    };

    const render = () =>
      items.forEach(({ el, body, x, y }) => {
        el.style.transform = `translate(${(body.position.x - x).toFixed(2)}px,${(body.position.y - y).toFixed(2)}px) rotate(${body.angle.toFixed(4)}rad)`;
      });

    const build = () => {
      grab = null;
      falling = false;
      Composite.clear(engine.world, false);
      const pad = parseFloat(getComputedStyle(mega.parentElement).paddingLeft);
      const W = mega.clientWidth;
      const T = 600;
      const left = -pad, // todo se mide desde la esquina de #mega
        right = left + W + pad * 2;
      items = measure();
      const floor = Math.max(...items.map(i => i.y + i.h / 2));
      area = { left, right, floor };
      // velocidad justa para subir unas 3 letras de alto, en cualquier pantalla
      const tall = Math.max(...items.map(i => i.h));
      maxSpeed = Math.sqrt(2 * 0.61 * tall * 3);
      const wall = { isStatic: true, friction: 0.6 };
      Composite.add(engine.world, [
        Bodies.rectangle((left + right) / 2, floor + T / 2, W * 4, T, wall),
        Bodies.rectangle(left - T / 2, floor - 3000, T, 8000, wall),
        Bodies.rectangle(right + T / 2, floor - 3000, T, 8000, wall),
      ]);
      items.forEach(it => {
        it.body = Bodies.rectangle(it.x, it.y, it.w, it.h, {
          restitution: 0.35,
          friction: 0.5,
          frictionAir: 0.008,
          density: 0.001,
          slop: 0.5,
        });
        it.inertia = it.body.inertia;
      });
      Composite.add(
        engine.world,
        items.map(i => i.body)
      );
      render();
    };

    // Durante la caída las letras no giran, para que aterricen de pie
    let falling = false;
    const setFalling = on => {
      falling = on;
      items.forEach(({ body, inertia }) =>
        Body.setInertia(body, on ? Infinity : inertia)
      );
    };

    /** Sube las letras fuera de la vista, cada una sobre su lugar. */
    const lift = () => {
      const top = mega.offsetTop;
      items.forEach(({ body, x, h }, i) => {
        Sleeping.set(body, false);
        Body.setPosition(body, {
          x,
          y: -top - h - (((i * 4) % 9) * h) / 3.2,
        });
        Body.setVelocity(body, { x: 0, y: 0 });
        Body.setAngle(body, 0);
        Body.setAngularVelocity(body, 0);
      });
      setFalling(true);
      render();
    };

    /** Limita la velocidad y regresa las letras que un choque saque del área. */
    const contain = () =>
      items.forEach(({ body, w, h }) => {
        if (body.isSleeping) return;
        if (!falling) {
          const v = Body.getVelocity(body);
          const k = maxSpeed / Math.hypot(v.x, v.y);
          if (k < 1) Body.setVelocity(body, { x: v.x * k, y: v.y * k });
          const spin = Body.getAngularVelocity(body);
          if (Math.abs(spin) > 0.25)
            Body.setAngularVelocity(body, Math.sign(spin) * 0.25);
        }
        const m = Math.min(w, h) / 2;
        const { x, y } = body.position;
        const nx = Math.min(area.right - m, Math.max(area.left + m, x));
        const ny = Math.min(area.floor - m, y);
        if (Math.abs(nx - x) < 2 && Math.abs(ny - y) < 2) return;
        Body.setPosition(body, { x: nx, y: ny });
        Body.setVelocity(body, { x: 0, y: 0 });
      });

    const loop = t => {
      raf = 0;
      acc += Math.min(50, t - prev);
      prev = t;
      while (acc >= STEP) {
        Engine.update(engine, STEP);
        contain();
        acc -= STEP;
      }
      if (falling && items.every(i => i.body.isSleeping)) setFalling(false);
      render();
      // en reposo o fuera de pantalla no gasta batería
      if (visible && (grab || items.some(i => !i.body.isSleeping))) run();
    };
    const run = () => {
      if (raf || !visible || !dropped) return;
      if (performance.now() - prev > 100) prev = performance.now();
      raf = requestAnimationFrame(loop);
    };

    /* agarrar y lanzar */
    const local = e => {
      const r = mega.getBoundingClientRect();
      return {
        x: e.clientX - r.left,
        y: e.clientY - r.top,
      };
    };
    const wake = () => items.forEach(i => Sleeping.set(i.body, false));
    mega.addEventListener("pointerdown", e => {
      const it = items.find(i => i.el === e.target);
      if (!it || !dropped || grab) return;
      const p = local(e);
      if (falling) setFalling(false);
      wake();
      const { body } = it;
      const dx = p.x - body.position.x,
        dy = p.y - body.position.y;
      const joint = Constraint.create({
        pointA: p,
        bodyB: body,
        pointB: { x: dx, y: dy },
        length: 0,
        stiffness: 0.12,
        damping: 0.1,
      });
      grab = { id: e.pointerId, joint, body, from: p, moved: false };
      Composite.add(engine.world, joint);
      mega.setPointerCapture(e.pointerId);
      run();
    });
    mega.addEventListener("pointermove", e => {
      if (e.pointerId !== grab?.id) return;
      const p = local(e);
      grab.joint.pointA = {
        x: Math.min(area.right, Math.max(area.left, p.x)),
        y: Math.min(area.floor, p.y),
      };
      if (Math.hypot(p.x - grab.from.x, p.y - grab.from.y) > 6)
        grab.moved = true;
    });
    const release = e => {
      if (e.pointerId !== grab?.id) return;
      const { joint, body, moved } = grab;
      grab = null;
      Composite.remove(engine.world, joint);
      wake();
      if (!moved && e.type === "pointerup") {
        // un toque hace saltar la letra
        Body.setVelocity(body, {
          x: (Math.random() - 0.5) * 8,
          y: -maxSpeed * 0.7,
        });
        Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.16);
      }
      run();
    };
    mega.addEventListener("pointerup", release);
    mega.addEventListener("pointercancel", release);
    again.addEventListener("click", () => {
      lift();
      dropped = true;
      run();
    });

    mega.classList.add("is-physics");
    again.hidden = false;
    build();
    lift();
    new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (e.intersectionRatio >= 0.35) dropped = true;
        run();
      },
      { threshold: [0, 0.35] }
    ).observe(mega);

    return () => {
      build();
      if (!dropped) lift();
      run();
    };
  }
}
