// Formulario de demo de Platia: envía a Web3Forms sin salir de la página.
// Sin JS, Web3Forms redirige de vuelta con ?enviado=1. Si falla, ofrece WhatsApp.
const form = document.getElementById("platia-form");

if (form) {
  const ok = document.getElementById("pf-ok");
  const err = document.getElementById("pf-err");
  const btn = form.querySelector('button[type="submit"]');

  if (new URLSearchParams(location.search).has("enviado")) ok.hidden = false;

  const whatsappText = () => {
    const d = new FormData(form);
    const lines = [
      "Hola, quiero probar Platia.",
      `Nombre: ${d.get("nombre") || ""}`,
      `Restaurante: ${d.get("restaurante") || ""}`,
      `Teléfono: ${d.get("telefono") || ""}`,
      d.get("email") && `Correo: ${d.get("email")}`,
      d.get("equipo") && `Equipo: ${d.get("equipo")}`,
      d.get("mensaje") && `Mensaje: ${d.get("mensaje")}`,
    ].filter(Boolean);
    return `${form.dataset.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
  };

  form.addEventListener("submit", async e => {
    e.preventDefault();
    ok.hidden = true;
    err.hidden = true;

    if (!form.access_key.value) {
      window.open(whatsappText(), "_blank", "noopener");
      return;
    }

    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Enviando…";
    try {
      const res = await fetch(form.action, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) throw new Error(data.message);
      form.reset();
      ok.hidden = false;
      ok.scrollIntoView({ block: "nearest", behavior: "smooth" });
    } catch {
      err.hidden = false;
      const a = document.createElement("a");
      a.href = whatsappText();
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = " Abrir WhatsApp con tus datos";
      err.append(a);
    } finally {
      btn.disabled = false;
      btn.textContent = label;
    }
  });
}
