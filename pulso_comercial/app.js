// =========================================================
// DATOS INICIALES DEL NEGOCIO (DISTRIBUIDORA CENTRAL)
// =========================================================
const state = {
  activeScreen: "screen-1",
  activeFilter: "all",
  searchQuery: "",
  lastSavedNote: null,
  clients: [
    {
      id: "el_martillo",
      business: "Ferretería El Martillo",
      contact: "Don Carlos",
      phone: "984 112 309",
      payment: "Crédito 15 días",
      creditLimit: 2500,
      tags: ["hoy"],
      tagLabel: "Llamar hoy",
      lastOrder: "Hace 12 días (S/ 1,420)",
      opportunity: "Suele comprar cemento y tubos PVC juntos."
    },
    {
      id: "san_jose",
      business: "Bodega San José",
      contact: "Sra. Elena",
      phone: "991 405 882",
      payment: "Solo contado",
      creditLimit: 0,
      tags: ["inactivo"],
      tagLabel: "Sin compra 38 días",
      lastOrder: "Hace 38 días (S/ 680)",
      opportunity: "Reactivar pedido mensual de abarrotes."
    },
    {
      id: "la_esquina",
      business: "Minimarket La Esquina",
      contact: "Luis Pérez",
      phone: "976 330 119",
      payment: "Crédito 15 días",
      creditLimit: 800,
      tags: ["hoy", "cruzada"],
      tagLabel: "Venta cruzada",
      lastOrder: "Hace 6 días (S/ 540)",
      opportunity: "Compra bebidas pero aún no lleva línea de limpieza."
    },
    {
      id: "dona_rosa",
      business: "Abarrotes Doña Rosa",
      contact: "Rosa Gómez",
      phone: "955 781 204",
      payment: "Contado / Transferencia",
      creditLimit: 0,
      tags: ["inactivo"],
      tagLabel: "Sin compra 45 días",
      lastOrder: "Hace 45 días (S/ 910)",
      opportunity: "Ofrecer pack de reposición rápida."
    },
    {
      id: "los_andes",
      business: "Comercial Los Andes",
      contact: "Marco Díaz",
      phone: "962 889 410",
      payment: "Crédito 15 días",
      creditLimit: 3000,
      tags: ["cruzada"],
      tagLabel: "Venta cruzada",
      lastOrder: "Hace 9 días (S/ 1,890)",
      opportunity: "Agregar pinturas a su pedido habitual de herramientas."
    }
  ],
  catalog: [
    { id: "p1", name: "Cemento Portland Tipo I (42.5 kg)", price: 29.5, stock: 120, prepHours: 24, qty: 20 },
    { id: "p2", name: "Pintura Látex Lavable Blanco (Balde 4L)", price: 58.0, stock: 8, prepHours: 24, qty: 10 },
    { id: "p3", name: "Tubo PVC Desagüe 4\" x 3m", price: 18.0, stock: 65, prepHours: 24, qty: 0 },
    { id: "p4", name: "Pack Detergente Industrial x 15 kg", price: 74.0, stock: 25, prepHours: 48, qty: 0 }
  ],
  quoteClient: "el_martillo",
  quotePayment: "contado"
};

// =========================================================
// UTILIDADES GENERALES
// =========================================================
function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.add("hidden"), 3200);
}

function formatMoney(num) {
  return "S/ " + num.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// =========================================================
// ACCESIBILIDAD (TAMAÑO DE LETRA Y CONTRASTE)
// =========================================================
document.querySelectorAll(".font-group .a11y-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".font-group .a11y-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    document.documentElement.style.setProperty("--font-scale", btn.dataset.scale);
    showToast("Tamaño de texto actualizado");
  });
});

document.getElementById("toggle-contrast").addEventListener("click", function () {
  const active = document.body.classList.toggle("high-contrast");
  this.classList.toggle("active", active);
  this.setAttribute("aria-pressed", String(active));
  showToast(active ? "Modo alto contraste activado" : "Contraste estándar activado");
});

// =========================================================
// NAVEGACIÓN ENTRE LAS 3 PANTALLAS
// =========================================================
function switchScreen(screenId) {
  state.activeScreen = screenId;
  document.querySelectorAll(".nav-tab").forEach(tab => {
    const isTarget = tab.dataset.screen === screenId;
    tab.classList.toggle("active", isTarget);
    tab.setAttribute("aria-pressed", String(isTarget));
  });
  document.querySelectorAll(".screen").forEach(sec => {
    sec.classList.toggle("active", sec.id === screenId);
  });
  renderAssistant();
}

document.querySelectorAll(".nav-tab").forEach(tab => {
  tab.addEventListener("click", () => switchScreen(tab.dataset.screen));
});

// =========================================================
// PANTALLA 1: SEGUIMIENTOS Y OPORTUNIDADES
// =========================================================
function renderFollowups() {
  const container = document.getElementById("followup-list");
  const query = state.searchQuery.toLowerCase().trim();

  const filtered = state.clients.filter(c => {
    const matchesFilter = state.activeFilter === "all" || c.tags.includes(state.activeFilter);
    const matchesQuery =
      !query ||
      c.business.toLowerCase().includes(query) ||
      c.contact.toLowerCase().includes(query) ||
      c.opportunity.toLowerCase().includes(query);
    return matchesFilter && matchesQuery;
  });

  if (filtered.length === 0) {
    container.innerHTML = `<div class="surface-card"><p>No hay clientes con ese filtro. Prueba seleccionar <strong>Todos</strong>.</p></div>`;
    return;
  }

  container.innerHTML = filtered
    .map(c => {
      const tagClass = c.tags.includes("inactivo")
        ? "tag-inactivo"
        : c.tags.includes("cruzada")
        ? "tag-cruzada"
        : "tag-hoy";

      return `
        <article class="client-card">
          <div>
            <div class="card-header">
              <div>
                <div class="client-title">${c.business}</div>
                <div class="client-person">${c.contact} · ${c.phone}</div>
              </div>
              <span class="tag ${tagClass}">${c.tagLabel}</span>
            </div>
            <div class="card-meta" style="margin-top:0.65rem;">
              <div><strong>Última compra:</strong> ${c.lastOrder}</div>
              <div style="margin-top:0.25rem;"><strong>Sugerencia:</strong> ${c.opportunity}</div>
            </div>
          </div>
          <div class="card-actions">
            <button type="button" class="btn-secondary btn-small" onclick="selectClientForNote('${c.business}')">Anotar visita</button>
            <button type="button" class="btn-primary btn-small" onclick="goToQuote('${c.id}')">Cotizar</button>
          </div>
        </article>
      `;
    })
    .join("");
}

window.selectClientForNote = function (businessName) {
  const select = document.getElementById("note-client");
  for (let i = 0; i < select.options.length; i++) {
    if (select.options[i].value === businessName) {
      select.selectedIndex = i;
      break;
    }
  }
  document.getElementById("note-text").focus();
  showToast("Cliente seleccionado para nota rápida");
};

window.goToQuote = function (clientId) {
  const select = document.getElementById("quote-client");
  if ([...select.options].some(o => o.value === clientId)) {
    select.value = clientId;
    state.quoteClient = clientId;
  }
  switchScreen("screen-3");
  renderQuote();
};

document.querySelectorAll(".filter-pill").forEach(pill => {
  pill.addEventListener("click", () => {
    document.querySelectorAll(".filter-pill").forEach(p => p.classList.remove("active"));
    pill.classList.add("active");
    state.activeFilter = pill.dataset.filter;
    renderFollowups();
  });
});

document.getElementById("client-search").addEventListener("input", e => {
  state.searchQuery = e.target.value;
  renderFollowups();
});

// Chips de resultado
document.querySelectorAll("#outcome-chips .choice-chip").forEach(chip => {
  chip.addEventListener("click", () => {
    document.querySelectorAll("#outcome-chips .choice-chip").forEach(c => c.classList.remove("selected"));
    chip.classList.add("selected");
  });
});

// Guardado con prevención de doble clic y opción deshacer
document.getElementById("quick-note-form").addEventListener("submit", e => {
  e.preventDefault();
  const btn = document.getElementById("btn-save-note");
  if (btn.disabled) return;

  btn.disabled = true;
  btn.textContent = "Guardando...";

  const client = document.getElementById("note-client").value;
  const outcome = document.querySelector("#outcome-chips .choice-chip.selected").dataset.value;
  const text = document.getElementById("note-text").value.trim();

  setTimeout(() => {
    const now = new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
    state.lastSavedNote = { client, outcome, text, time: now };

    const badge = document.getElementById("save-status-badge");
    badge.className = "status-badge saved";
    badge.textContent = `Guardado a las ${now}`;

    document.getElementById("note-text").value = "";
    document.getElementById("btn-undo-note").classList.remove("hidden");

    btn.disabled = false;
    btn.textContent = "Guardar seguimiento";
    showToast(`Seguimiento guardado para ${client}`);
  }, 350);
});

document.getElementById("btn-undo-note").addEventListener("click", function () {
  if (!state.lastSavedNote) return;
  document.getElementById("note-text").value = state.lastSavedNote.text;
  const badge = document.getElementById("save-status-badge");
  badge.className = "status-badge neutral";
  badge.textContent = "Registro deshecho";
  this.classList.add("hidden");
  showToast("Se deshizo el último seguimiento");
});

// =========================================================
// PANTALLA 2: REGISTRO GUIADO DE CLIENTES
// =========================================================
function renderDirectory(highlightId = null) {
  const list = document.getElementById("registered-clients-list");
  document.getElementById("client-count-badge").textContent = `${state.clients.length} activos`;

  list.innerHTML = state.clients
    .map(
      c => `
      <li class="directory-item ${c.id === highlightId ? "new-highlight" : ""}">
        <div>
          <strong>${c.business}</strong>
          <div class="client-person">${c.contact} · ${c.phone}</div>
        </div>
        <span class="badge-blue">${c.payment}</span>
      </li>
    `
    )
    .join("");
}

// Autoguardado simulado al escribir
const regInputs = ["reg-business", "reg-contact", "reg-phone", "reg-ruc", "reg-address"];
regInputs.forEach(id => {
  document.getElementById(id).addEventListener("input", () => {
    const pill = document.getElementById("autosave-text");
    pill.textContent = "Guardando borrador...";
    clearTimeout(window._autoTimer);
    window._autoTimer = setTimeout(() => {
      pill.textContent = "Borrador guardado automáticamente";
    }, 500);
  });
});

// Prevención de duplicados en tiempo real
document.getElementById("reg-business").addEventListener("input", e => {
  const val = e.target.value.trim().toLowerCase();
  const warn = document.getElementById("duplicate-warning");
  if (val.length >= 4) {
    const exists = state.clients.some(c => c.business.toLowerCase().includes(val));
    warn.classList.toggle("hidden", !exists);
  } else {
    warn.classList.add("hidden");
  }
});

// Chips de tipo de pago
document.querySelectorAll("#payment-chips .choice-chip").forEach(chip => {
  chip.addEventListener("click", () => {
    document.querySelectorAll("#payment-chips .choice-chip").forEach(c => c.classList.remove("selected"));
    chip.classList.add("selected");
  });
});

// Divulgación progresiva
document.getElementById("toggle-extra-fields").addEventListener("click", function () {
  const box = document.getElementById("extra-fields-container");
  const isHidden = box.classList.toggle("hidden");
  this.setAttribute("aria-expanded", String(!isHidden));
  this.textContent = isHidden
    ? "+ Agregar dirección de entrega y RUC (opcional)"
    : "− Ocultar datos opcionales";
});

document.getElementById("client-register-form").addEventListener("submit", e => {
  e.preventDefault();
  const business = document.getElementById("reg-business").value.trim();
  const contact = document.getElementById("reg-contact").value.trim();
  const phone = document.getElementById("reg-phone").value.trim();
  const payment = document.querySelector("#payment-chips .choice-chip.selected").dataset.value;

  if (!business || !contact || !phone) {
    showToast("Completa los 3 datos obligatorios marcados con *");
    return;
  }

  const newId = "cli_" + Date.now();
  state.clients.unshift({
    id: newId,
    business,
    contact,
    phone,
    payment,
    creditLimit: payment.includes("Crédito") ? 1000 : 0,
    tags: ["hoy"],
    tagLabel: "Cliente nuevo",
    lastOrder: "Sin pedidos aún",
    opportunity: "Enviar catálogo de bienvenida."
  });

  // Agregar también a los selectores de pantalla 1 y 3
  const opt1 = new Option(`${business} (${contact})`, business);
  document.getElementById("note-client").add(opt1);

  const opt3 = new Option(`${business} — ${payment}`, newId);
  document.getElementById("quote-client").add(opt3);

  renderDirectory(newId);
  renderFollowups();
  e.target.reset();
  document.getElementById("duplicate-warning").classList.add("hidden");
  showToast(`Cliente "${business}" registrado y sincronizado`);
});

document.getElementById("btn-clear-client").addEventListener("click", () => {
  document.getElementById("client-register-form").reset();
  document.getElementById("duplicate-warning").classList.add("hidden");
  showToast("Formulario limpio");
});

// =========================================================
// PANTALLA 3: COTIZADOR Y CIERRE DE VENTA
// =========================================================
function renderQuote() {
  const catalogContainer = document.getElementById("catalog-items");
  catalogContainer.innerHTML = state.catalog
    .map(item => {
      const overStock = item.qty > item.stock;
      return `
        <div class="product-row">
          <div class="product-info">
            <strong>${item.name}</strong>
            <div class="product-meta">
              Precio: <strong>${formatMoney(item.price)}</strong> · 
              <span class="${overStock ? "stock-low" : "stock-ok"}">
                Stock disponible: ${item.stock} und.
              </span>
            </div>
          </div>
          <div class="qty-control">
            <button type="button" class="qty-btn" onclick="updateQty('${item.id}', -1)" aria-label="Restar unidad">−</button>
            <span class="qty-val">${item.qty}</span>
            <button type="button" class="qty-btn" onclick="updateQty('${item.id}', 1)" aria-label="Sumar unidad">+</button>
          </div>
        </div>
      `;
    })
    .join("");

  // Cálculos de subtotal, stock y crédito
  let subtotal = 0;
  let hasStockIssue = false;
  let maxPrepHours = 24;
  const selectedLines = [];

  state.catalog.forEach(item => {
    if (item.qty > 0) {
      subtotal += item.price * item.qty;
      selectedLines.push(`• ${item.qty}x ${item.name} (${formatMoney(item.price * item.qty)})`);
      if (item.qty > item.stock) hasStockIssue = true;
      if (item.prepHours > maxPrepHours) maxPrepHours = item.prepHours;
    }
  });

  const shipping = subtotal > 0 && subtotal < 500 ? 25 : 0;
  const total = subtotal + shipping;

  // Alertas preventivas
  const alertsEl = document.getElementById("quote-alerts");
  const alertsHtml = [];

  const clientObj = state.clients.find(c => c.id === state.quoteClient) || state.clients[0];

  if (state.quotePayment === "credito") {
    if (clientObj.creditLimit === 0) {
      alertsHtml.push(`
        <div class="inline-alert danger">
          <strong>Crédito no habilitado:</strong> ${clientObj.business} solo opera al contado.
          <br><button type="button" class="alert-action-btn" onclick="setQuotePayment('contado')">Cambiar a Contado</button>
        </div>
      `);
    } else if (total > clientObj.creditLimit) {
      alertsHtml.push(`
        <div class="inline-alert warning">
          <strong>Supera línea de crédito (${formatMoney(clientObj.creditLimit)}):</strong> El total excede el límite aprobado por ${formatMoney(total - clientObj.creditLimit)}.
          <br><button type="button" class="alert-action-btn" onclick="setQuotePayment('contado')">Cambiar a Contado para cerrar hoy</button>
        </div>
      `);
    }
  }

  if (hasStockIssue) {
    alertsHtml.push(`
      <div class="inline-alert warning">
        <strong>Stock insuficiente en almacén:</strong> Uno de los productos supera el inventario inmediato.
        <br><button type="button" class="alert-action-btn" onclick="adjustToAvailableStock()">Ajustar al stock disponible</button>
      </div>
    `);
  }

  alertsEl.innerHTML = alertsHtml.join("");

  // Actualizar condiciones
  const stockLabel = document.getElementById("cond-stock-status");
  stockLabel.textContent = hasStockIssue ? "Requiere reposición (+24h)" : "Completo en almacén";
  stockLabel.className = hasStockIssue ? "text-warn" : "text-ok";

  document.getElementById("cond-delivery-time").textContent = hasStockIssue
    ? "48 horas hábiles"
    : `${maxPrepHours} horas hábiles`;

  document.getElementById("cond-payment-label").textContent =
    state.quotePayment === "contado" ? "Contado / Transferencia" : "Crédito 15 días";

  document.getElementById("quote-subtotal").textContent = formatMoney(subtotal);
  document.getElementById("quote-shipping").textContent =
    subtotal === 0 ? "S/ 0.00" : shipping === 0 ? "Gratis (+S/ 500)" : formatMoney(shipping);
  document.getElementById("quote-total").textContent = formatMoney(total);

  // Mensaje listo para el cliente
  const preview = [
    `Hola ${clientObj.contact}, te comparto la cotización actualizada de ${clientObj.business}:`,
    "",
    ...(selectedLines.length ? selectedLines : ["• (Selecciona productos del catálogo)"]),
    "",
    `Total: ${formatMoney(total)}`,
    `Condición de pago: ${state.quotePayment === "contado" ? "Contado" : "Crédito 15 días"}`,
    `Entrega estimada: ${hasStockIssue ? "48 horas hábiles" : maxPrepHours + " horas hábiles"}`,
    `Precios válidos por 48 horas.`
  ].join("
");

  document.getElementById("quote-preview-text").value = preview;
}

window.updateQty = function (id, delta) {
  const item = state.catalog.find(p => p.id === id);
  if (!item) return;
  item.qty = Math.max(0, item.qty + delta);
  renderQuote();
};

window.setQuotePayment = function (mode) {
  state.quotePayment = mode;
  document.querySelectorAll("#quote-payment-chips .choice-chip").forEach(c => {
    c.classList.toggle("selected", c.dataset.pay === mode);
  });
  renderQuote();
  showToast("Condición de pago actualizada");
};

window.adjustToAvailableStock = function () {
  state.catalog.forEach(item => {
    if (item.qty > item.stock) item.qty = item.stock;
  });
  renderQuote();
  showToast("Cantidades ajustadas al stock real");
};

document.getElementById("quote-client").addEventListener("change", e => {
  state.quoteClient = e.target.value;
  renderQuote();
});

document.querySelectorAll("#quote-payment-chips .choice-chip").forEach(chip => {
  chip.addEventListener("click", () => setQuotePayment(chip.dataset.pay));
});

document.getElementById("btn-copy-quote").addEventListener("click", () => {
  const text = document.getElementById("quote-preview-text").value;
  navigator.clipboard?.writeText(text);
  const fb = document.getElementById("quote-feedback");
  fb.textContent = "Cotización copiada. Lista para pegar en WhatsApp o correo con precios vigentes.";
  fb.classList.remove("hidden");
  showToast("Cotización copiada al portapapeles");
});

document.getElementById("btn-confirm-quote").addEventListener("click", () => {
  const fb = document.getElementById("quote-feedback");
  fb.textContent = "Pedido registrado con todas las condiciones verificadas.";
  fb.classList.remove("hidden");
  showToast("Pedido guardado correctamente");
});

// =========================================================
// ASISTENTE HUMAN-AI CONTEXTUAL (RECOMENDACIONES, GUÍA Y RESUMEN)
// =========================================================
function renderAssistant() {
  const box = document.getElementById("ai-content");

  if (state.activeScreen === "screen-1") {
    box.innerHTML = `
      <div class="ai-block highlight">
        <div class="ai-block-title">Recomendación prioritaria</div>
        <p><strong>Bodega San José</strong> lleva 38 días sin pedir. Contactarla hoy recupera un ticket promedio de <strong>S/ 680</strong>.</p>
        <button type="button" class="ai-action-btn" onclick="selectClientForNote('Bodega San José')">Preparar nota para Bodega San José</button>
      </div>
      <div class="ai-block">
        <div class="ai-block-title">Resumen de tu cartera</div>
        <p>• <strong>2 clientes</strong> requieren llamada hoy.<br>• <strong>2 oportunidades</strong> de venta cruzada listas para ofrecer.</p>
      </div>
      <div class="ai-block">
        <div class="ai-block-title">¿Cómo funciona esta vista?</div>
        <p>Usa los botones superiores para filtrar sin configurar reglas. Al guardar una nota, el sistema confirma la hora exacta para evitar registros duplicados.</p>
      </div>
    `;
  } else if (state.activeScreen === "screen-2") {
    box.innerHTML = `
      <div class="ai-block highlight">
        <div class="ai-block-title">Sugerencia de registro rápido</div>
        <p>Si estás en ruta, registra solo <strong>nombre del negocio, contacto y teléfono</strong>. Puedes completar el RUC más adelante cuando pidan factura.</p>
      </div>
      <div class="ai-block">
        <div class="ai-block-title">Resumen de base de clientes</div>
        <p>Actualmente tienes <strong>${state.clients.length} clientes activos</strong> sincronizados. No hay registros incompletos pendientes.</p>
      </div>
      <div class="ai-block">
        <div class="ai-block-title">¿Cómo funciona el guardado?</div>
        <p>Mientras escribes, tus datos se respaldan en borrador automáticamente y el sistema te avisa si el negocio ya existe.</p>
      </div>
    `;
  } else {
    box.innerHTML = `
      <div class="ai-block highlight">
        <div class="ai-block-title">Sugerencia para cerrar venta</div>
        <p>Aumentar <strong>2 baldes de pintura</strong> ajusta el pedido al stock disponible hoy y evita demoras de 48 horas en la entrega.</p>
        <button type="button" class="ai-action-btn" onclick="adjustToAvailableStock()">Ajustar stock automáticamente</button>
      </div>
      <div class="ai-block">
        <div class="ai-block-title">Resumen de condiciones</div>
        <p>Pedidos mayores a <strong>S/ 500</strong> incluyen despacho gratuito en 24 horas hábiles.</p>
      </div>
      <div class="ai-block">
        <div class="ai-block-title">¿Cómo funciona el cotizador?</div>
        <p>Verifica en tiempo real el límite de crédito del cliente y el inventario antes de generar el mensaje final para WhatsApp.</p>
      </div>
    `;
  }
}

document.getElementById("ai-refresh-btn").addEventListener("click", () => {
  renderAssistant();
  showToast("Sugerencias actualizadas");
});

// Inicialización
renderFollowups();
renderDirectory();
renderQuote();
renderAssistant();
