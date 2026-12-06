(function () {
  "use strict";

  const STORAGE_KEY = "plagazero_erp_direct_v4";

  const ROLE_PERMISSIONS = {
    Administrador: {
      label: "Administrador",
      modules: [
        "dashboard", "clientes", "reservas", "cotizaciones", "ordenes",
        "tecnicos", "inventario", "certificados", "pagos", "recurrentes",
        "reportes", "mvp", "ayuda", "configuracion", "perfil"
      ],
      canDelete: true
    },
    Comercial: {
      label: "Comercial",
      modules: ["dashboard", "clientes", "reservas", "cotizaciones", "recurrentes", "mvp", "ayuda", "perfil"],
      canDelete: false
    },
    "Supervisor operativo": {
      label: "Supervisor operativo",
      modules: ["dashboard", "clientes", "reservas", "ordenes", "tecnicos", "inventario", "certificados", "recurrentes", "reportes", "mvp", "ayuda", "perfil"],
      canDelete: false
    },
    Técnico: {
      label: "Técnico",
      modules: ["reservas", "ordenes", "ayuda", "perfil"],
      canDelete: false
    },
    "Administración y finanzas": {
      label: "Administración y finanzas",
      modules: ["dashboard", "clientes", "cotizaciones", "pagos", "reportes", "mvp", "ayuda", "perfil"],
      canDelete: false
    }
  };

  const MODULE_META = {
    dashboard: { title: "Panel de Control", subtitle: "Indicadores ejecutivos y estado del negocio en tiempo real", icon: "📊" },
    clientes: { title: "Clientes y Sedes", subtitle: "Base de datos empresarial, establecimientos e historial", icon: "🏢" },
    reservas: { title: "Servicios y Reservas", subtitle: "Programación, calendario y detección de cruces horarios", icon: "📅" },
    cotizaciones: { title: "Cotizaciones Comerciales", subtitle: "Propuestas económicas con IGV configurable y conversión a reserva", icon: "💼" },
    ordenes: { title: "Órdenes de Servicio", subtitle: "Ejecución técnica MIP, dosificación, checklist y conformidad", icon: "🛠️" },
    tecnicos: { title: "Técnicos y Personal", subtitle: "Equipo operativo, tercerizados, especialidad y carga de trabajo", icon: "👷" },
    inventario: { title: "Productos e Inventario", subtitle: "Control de insumos químicos, lotes, vencimientos y equipos", icon: "🧪" },
    certificados: { title: "Certificados e Informes", subtitle: "Emisión de constancias técnicas para servicios completados", icon: "📜" },
    pagos: { title: "Pagos y Finanzas", subtitle: "Control de ingresos cobrados, adelantos y cuentas por cobrar", icon: "💰" },
    recurrentes: { title: "Servicios Recurrentes", subtitle: "Programación periódica y alertas de renovación", icon: "🔄" },
    reportes: { title: "Reportes e Indicadores", subtitle: "Exportación CSV/Excel e informes imprimibles", icon: "📈" },
    mvp: { title: "Ficha MVP & Publicación", subtitle: "Definición del Producto Mínimo Viable y guía de despliegue web", icon: "🚀" },
    ayuda: { title: "Centro de Ayuda", subtitle: "Guía paso a paso para operar PlagaZero sin conocimientos técnicos", icon: "❓" },
    configuracion: { title: "Configuración y Respaldo", subtitle: "Datos editables de la empresa y copias de seguridad", icon: "⚙️" },
    perfil: { title: "Mi Perfil", subtitle: "Gestión exclusiva de los datos personales del perfil activo", icon: "👤" }
  };

  const RESERVA_ESTADOS = [
    "Solicitud recibida",
    "Pendiente de cotización",
    "Cotización enviada",
    "Pendiente de confirmación",
    "Confirmada",
    "En ejecución",
    "Completada",
    "Cancelada"
  ];

  function createDefaultState() {
    return {
      activeUserId: "USR-01",
      company: {
        nombreComercial: "PlagaZero",
        marcaConsultoria: "Inocuidad 360",
        razonSocial: "",
        ruc: "",
        telefono: "944 376 566",
        correo: "",
        direccion: "Chiclayo, Lambayeque - Norte del Perú",
        igvPorcentaje: 18,
        condicionesComerciales: "Validez de oferta: 15 días calendario. Ejecución previa coordinación de horario.",
        formaPagoDefecto: "50% adelanto / 50% contra entrega de informe y certificado"
      },
      users: [
        { id: "USR-01", nombre: "Nataly (Gerencia / Admin)", email: "admin@plagazero.pe", rol: "Administrador", telefono: "944 376 566", cargo: "Gerente General y Comercial" },
        { id: "USR-02", nombre: "Deyvis (Dirección Técnica)", email: "supervisor@plagazero.pe", rol: "Supervisor operativo", telefono: "944 376 566", cargo: "Director Técnico / Operaciones" },
        { id: "USR-03", nombre: "Ejecutivo Comercial", email: "comercial@plagazero.pe", rol: "Comercial", telefono: "944 376 566", cargo: "Asesor Comercial B2B" },
        { id: "USR-04", nombre: "Carlos Mendoza (Aplicador)", email: "tecnico@plagazero.pe", rol: "Técnico", telefono: "944 000 111", cargo: "Técnico Aplicador MIP" },
        { id: "USR-05", nombre: "Finanzas y Cobranzas", email: "finanzas@plagazero.pe", rol: "Administración y finanzas", telefono: "944 376 566", cargo: "Administración y Finanzas" }
      ],
      tecnicos: [
        { id: "TEC-01", nombre: "Carlos Mendoza", dni: "45891234", telefono: "944 000 111", correo: "tecnico@plagazero.pe", cargo: "Técnico Aplicador Tercerizado (RxH)", fechaIngreso: "2026-06-01", estado: "Activo", especialidad: "Desinsectación ULV y Desratización MIP", capacitaciones: "BPM, Uso de EPP 3M Full Face, Manejo seguro de plaguicidas", observaciones: "Disponible turnos nocturnos y fines de semana" },
        { id: "TEC-02", nombre: "Ing. Deyvis (Supervisión Técnica)", dni: "41234567", telefono: "944 376 566", correo: "supervisor@plagazero.pe", cargo: "Director Técnico Colegiado", fechaIngreso: "2026-06-01", estado: "Activo", especialidad: "Auditoría Inocuidad, Planes MIP y Diagnóstico", capacitaciones: "HACCP, BRCGS, Saneamiento Ambiental", observaciones: "Responsable de dosificación y validación técnica" }
      ],
      clientes: [
        {
          id: "CLI-001", origen: "DEMO", tipo: "Empresa", documento: "20601234561",
          razonSocial: "Agroexportadora Valle Norte S.A.C.", nombreComercial: "Valle Norte Packing",
          sector: "Plantas empacadoras y agroindustria", contacto: "Ing. Mariana Paredes",
          cargo: "Jefa de Aseguramiento de la Calidad", telefono: "979 111 222", whatsapp: "51979111222",
          email: "calidad@vallenorte-demo.pe", direccionFiscal: "Carretera Panamericana Norte Km 785, Motupe",
          ubigeo: "Lambayeque / Lambayeque / Motupe", observaciones: "Requiere carpeta técnica con fichas MSDS y mapa de estaciones cebaderas.",
          estado: "Activo", fechaRegistro: "2026-12-01",
          sedes: [
            { id: "SED-001", nombre: "Planta Empacadora Motupe", direccion: "Km 785 Panamericana Norte", ubicacion: "Motupe", responsable: "Ing. Mariana Paredes", telefono: "979 111 222", tipo: "Planta empacadora", horario: "Lunes a Sábado 07:00 - 18:00 (Parada domingo)", observaciones: "42 estaciones cebaderas perimetrales e internas" },
            { id: "SED-002", nombre: "Almacén de Materiales Chiclayo", direccion: "Av. Industrial 420", ubicacion: "Chiclayo", responsable: "Luis Campos", telefono: "979 333 444", tipo: "Almacén logístico", horario: "Lunes a Viernes 08:00 - 17:00", observaciones: "Control preventivo de roedores e insectos" }
          ],
          historial: ["01/12/2026: Registro inicial de cliente corporativo [DEMO]"]
        },
        {
          id: "CLI-002", origen: "DEMO", tipo: "Empresa", documento: "20539876543",
          razonSocial: "Inversiones Hoteleras Costa del Sol Norte E.I.R.L.", nombreComercial: "Hotel & Restaurante Brisas de Pimentel",
          sector: "Hoteles", contacto: "Ricardo Salazar", cargo: "Administrador General",
          telefono: "978 555 666", whatsapp: "51978555666", email: "administracion@brisas-demo.pe",
          direccionFiscal: "Malecón Seoane 310, Pimentel", ubigeo: "Lambayeque / Chiclayo / Pimentel",
          observaciones: "Servicios programados en horario nocturno.", estado: "Activo", fechaRegistro: "2026-12-02",
          sedes: [
            { id: "SED-003", nombre: "Sede Principal Malecón Pimentel", direccion: "Malecón Seoane 310", ubicacion: "Pimentel", responsable: "Ricardo Salazar", telefono: "978 555 666", tipo: "Hotel y Restaurante", horario: "23:00 - 03:00", observaciones: "Cocina central y almacén" }
          ],
          historial: ["02/12/2026: Registro inicial de cliente HORECA [DEMO]"]
        }
      ],
      reservas: [
        {
          id: "RES-0001", origen: "DEMO", clienteId: "CLI-001", sedeId: "SED-001",
          servicio: "Control integrado de plagas", fecha: "2026-12-07", horaInicio: "08:00", horaFin: "12:00",
          direccion: "Km 785 Panamericana Norte, Motupe", responsableCliente: "Ing. Mariana Paredes",
          tecnicoId: "TEC-01", importe: 650, estado: "Confirmada",
          observaciones: "Monitoreo de 42 estaciones cebaderas y aspersión perimetral.",
          historial: ["03/12/2026: Reserva confirmada tras aprobación de cotización COT-0001"]
        },
        {
          id: "RES-0002", origen: "DEMO", clienteId: "CLI-002", sedeId: "SED-003",
          servicio: "Desinsectación y fumigación", fecha: "2026-12-06", horaInicio: "23:00", horaFin: "01:00",
          direccion: "Malecón Seoane 310, Pimentel", responsableCliente: "Ricardo Salazar",
          tecnicoId: "TEC-01", importe: 280, estado: "Completada",
          observaciones: "Aplicación en cocina, drenajes y almacén de alimentos.",
          historial: ["04/12/2026: Servicio completado conforme por el cliente"]
        }
      ],
      cotizaciones: [
        {
          id: "COT-0001", origen: "DEMO", fechaEmision: "2026-12-02", fechaVencimiento: "2026-12-17",
          clienteId: "CLI-001", sedeId: "SED-001",
          items: [{ servicio: "Control integrado de plagas", descripcion: "Inspección, monitoreo de estaciones cebaderas y control perimetral MIP", areas: "Planta de empaque y perímetro", cantidad: "1,200 m²", precioUnitario: 550.85 }],
          descuento: 0, aplicarIgv: true, igvRate: 18, subtotal: 550.85, igvMonto: 99.15, total: 650.00,
          condiciones: "Incluye certificado de servicio, ficha técnica de insumos y reporte de hallazgos.",
          formaPago: "50% adelanto / 50% contra entrega", observaciones: "", estado: "Aprobada"
        }
      ],
      ordenes: [
        {
          id: "OS-0001", origen: "DEMO", reservaId: "RES-0002", clienteId: "CLI-002", sedeId: "SED-003",
          fecha: "2026-12-06", horario: "23:00 - 01:00", servicio: "Desinsectación y fumigación",
          responsableCliente: "Ricardo Salazar", tecnicoId: "TEC-01",
          objetivo: "Control preventivo en cocina y almacén.", plagaIdentificada: "Blattella germanica (preventivo)",
          areasInspeccionadas: "Cocina central, cámara de frío y almacén", areasIntervenidas: "Zócalos, sumideros y perímetro",
          metodoControl: "Aspersión dirigida + gel insecticida", tipoTratamiento: "Preventivo",
          equipos: "Pulverizadora manual + Respirador Full Face 3M + Traje Tyvek", productoId: "PRD-01",
          dosisAplicada: "10 ml por litro de agua", cantidadUtilizada: 50, loteProducto: "LOT-2026-88A",
          registroSanitario: "Editable", observacionesTecnicas: "EPP 3M completo verificado.",
          recomendaciones: "Colocar rejilla fina en sumidero posterior de cocina.",
          horaInicioReal: "23:05", horaFinReal: "00:45", actividades: "Inspección, aplicación focalizada y verificación.",
          evidenciaAntes: "Sumidero sin tapa hermética.", evidenciaDespues: "Aplicación completada sin residuos.",
          incidencias: "Ninguna", firmaTecnico: "Carlos Mendoza", conformidadCliente: "Conforme - Ricardo Salazar",
          checklist: [
            { item: "Verificación de EPP completo (Respirador 3M, traje, guantes)", ok: true },
            { item: "Dosificación verificada antes de ingresar al establecimiento", ok: true },
            { item: "Conformidad firmada por el cliente", ok: true }
          ],
          estado: "Cerrada"
        }
      ],
      productos: [
        { id: "PRD-01", nombre: "Cipermetrina Concentrado Emulsionable 20%", ingredienteActivo: "Cipermetrina", fabricante: "", tipo: "Insecticida", plagaObjetivo: "Insectos rastreros y voladores", registro: "Editable", lote: "LOT-2026-88A", vencimiento: "2027-08-30", presentacion: "Frasco x 1 L", unidad: "ml", stock: 1950, stockMinimo: 500, ubicacion: "Estante A1", fichaTecnica: "", msds: "" },
        { id: "PRD-02", nombre: "Brodifacoum Bloque Parafinado 20g", ingredienteActivo: "Brodifacoum 0.005%", fabricante: "", tipo: "Rodenticida", plagaObjetivo: "Roedores", registro: "Editable", lote: "LOT-ROD-19", vencimiento: "2026-12-20", presentacion: "Balde x 5 kg", unidad: "g", stock: 4200, stockMinimo: 1000, ubicacion: "Estante B2", fichaTecnica: "", msds: "" }
      ],
      equipos: [
        { id: "EQ-01", nombre: "Nebulizadora ULV Eléctrica", codigo: "PZ-ULV-01", marca: "Industrial", modelo: "ULV-Pro", estado: "Operativo", fechaAdquisicion: "2026-06-05", mantenimiento: "2026-12-28", responsable: "Ing. Deyvis" },
        { id: "EQ-02", nombre: "Respirador Full Face + Filtros 6001", codigo: "PZ-EPP-01", marca: "3M", modelo: "Serie 6800", estado: "Operativo", fechaAdquisicion: "2026-06-05", mantenimiento: "2026-12-15", responsable: "Carlos Mendoza" }
      ],
      certificados: [
        { id: "CERT-2026-0001", ordenId: "OS-0001", clienteId: "CLI-002", sedeId: "SED-003", tipoDocumento: "Certificado de Servicio", fechaServicio: "2026-12-06", fechaEmision: "2026-12-06", proximaFecha: "2027-03-06", servicio: "Desinsectación y fumigación", actividades: "Aspersión dirigida y control focalizado", productosUsados: "Cipermetrina 20% (Lote LOT-2026-88A)", responsableTecnico: "Ing. Deyvis — Director Técnico", observaciones: "Emitido tras cierre de Orden OS-0001.", conformidad: "Validado" }
      ],
      pagos: [
        { id: "PAG-0001", clienteId: "CLI-002", cotizacionId: "", ordenId: "OS-0001", importeTotal: 280, abonos: [{ fecha: "2026-12-06", monto: 280, medio: "Transferencia BCP", operacion: "OP-994821" }], fechaVencimiento: "2026-12-06", estado: "Pagado" },
        { id: "PAG-0002", clienteId: "CLI-001", cotizacionId: "COT-0001", ordenId: "RES-0001", importeTotal: 650, abonos: [{ fecha: "2026-12-03", monto: 325, medio: "Transferencia Interbank", operacion: "OP-773104" }], fechaVencimiento: "2026-12-10", estado: "Pago parcial" }
      ],
      recurrentes: [
        { id: "REC-001", clienteId: "CLI-001", sedeId: "SED-001", servicio: "Control integrado de plagas", frecuencia: "Quincenal", ultimoServicio: "2026-12-07", proximaFecha: "2026-12-21", responsable: "Ing. Deyvis", observaciones: "Monitoreo quincenal agroindustrial." },
        { id: "REC-002", clienteId: "CLI-002", sedeId: "SED-003", servicio: "Desinsectación y fumigación", frecuencia: "Mensual", ultimoServicio: "2026-12-06", proximaFecha: "2027-01-06", responsable: "Carlos Mendoza", observaciones: "Mantenimiento mensual en cocina y almacén." }
      ],
      mvp: {
        nombreProducto: "PlagaZero | Gestión Empresarial (MVP v1.0)",
        problemaResuelto: "Centraliza reservas, cotizaciones, órdenes técnicas MIP, control de vencimiento de insumos químicos, certificados y cobranzas sin depender de hojas sueltas.",
        segmentoInicial: "Empresas de control de plagas y saneamiento ambiental (PlagaZero / Inocuidad 360) en Chiclayo y norte del Perú.",
        propuestaValor: "Trazabilidad técnica lista para auditorías con acceso directo sin barreras de inicio de sesión y operación sencilla sin conocimientos de programación.",
        alcanceFuncional: "1) Acceso directo con selector de perfil y Mi Perfil; 2) Dashboard con KPIs; 3) Clientes y multi-sede; 4) Reservas con calendario y detección de cruces; 5) Cotizaciones PDF; 6) Órdenes de servicio con checklist y bloqueo de insumos vencidos; 7) Certificados; 8) Pagos y cuentas por cobrar; 9) Recurrencia y respaldo JSON.",
        metricasExito: "Alcanzar el punto de equilibrio operativo (11 servicios/mes), 100% de órdenes cerradas con trazabilidad de lote y 0% de servicios vencidos sin seguimiento.",
        estadoDespliegue: "Publicado y listo en hosting estático (Vercel / Netlify / GitHub Pages) con index.html, style.css y app.js."
      },
      auditLog: ["Sistema iniciado con acceso directo."]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const init = createDefaultState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
        return init;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.users) || parsed.users.length === 0) {
        const init = createDefaultState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
        return init;
      }
      return parsed;
    } catch (e) {
      return createDefaultState();
    }
  }

  let state = loadState();
  let currentUser = state.users.find((u) => u.id === state.activeUserId) || state.users[0];
  let currentModule = "dashboard";
  let navHistory = [];
  let calendarViewMode = "month";
  let selectedDateFilter = "2026-12-07";

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  const $ = (id) => document.getElementById(id);
  const fmtMoney = (n) => "S/ " + Number(n || 0).toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const todayStr = () => new Date().toISOString().slice(0, 10);
  const getPerm = () => ROLE_PERMISSIONS[currentUser?.rol] || ROLE_PERMISSIONS["Administrador"];
  const getClienteName = (id) => state.clientes.find((c) => c.id === id)?.nombreComercial || "Cliente";
  const getSedeName = (cid, sid) => (state.clientes.find((c) => c.id === cid)?.sedes || []).find((s) => s.id === sid)?.nombre || "-";
  const getTecnicoName = (id) => state.tecnicos.find((t) => t.id === id)?.nombre || "Sin asignar";

  function openModal(title, html) {
    $("modalTitle").textContent = title;
    $("modalBody").innerHTML = html;
    $("modalBackdrop").classList.remove("hidden");
  }

  function closeModal() {
    $("modalBackdrop").classList.add("hidden");
  }

  function updateAlerts() {
    const today = todayStr();
    const alerts = [];
    state.productos.forEach((p) => {
      if (p.vencimiento < today) alerts.push({ type: "danger", text: `PRODUCTO VENCIDO: ${p.nombre} (Lote ${p.lote}) venció el ${p.vencimiento}.` });
      if (Number(p.stock) <= Number(p.stockMinimo)) alerts.push({ type: "danger", text: `Stock bajo en ${p.nombre}: ${p.stock} ${p.unidad}.` });
    });
    state.pagos.forEach((pg) => {
      const cob = (pg.abonos || []).reduce((s, a) => s + Number(a.monto || 0), 0);
      if (Number(pg.importeTotal) - cob > 0) {
        alerts.push({ type: "warning", text: `Cobro pendiente (${fmtMoney(Number(pg.importeTotal) - cob)}) — ${getClienteName(pg.clienteId)}.` });
      }
    });
    state.recurrentes.forEach((rec) => {
      alerts.push({ type: "info", text: `Servicio recurrente ${rec.id} (${getClienteName(rec.clienteId)}): próxima fecha ${rec.proximaFecha}.` });
    });
    $("notifCount").textContent = alerts.length;
    $("notifList").innerHTML = alerts.length
      ? alerts.map((a) => `<div class="alert-box alert-${a.type}" style="margin-bottom:0">${a.text}</div>`).join("")
      : `<p class="muted">Sin alertas pendientes.</p>`;
  }

  function renderProfileSwitcher() {
    const sel = $("quickProfileSelect");
    if (!sel) return;
    sel.innerHTML = state.users.map((u) => `<option value="${u.id}" ${u.id === currentUser.id ? "selected" : ""}>${u.rol} — ${u.nombre}</option>`).join("");
  }

  function navigateTo(modKey, push = true) {
    if (!getPerm().modules.includes(modKey)) {
      $("pageTitle").textContent = "Acceso Restringido";
      $("pageSubtitle").textContent = "Módulo no habilitado para este perfil";
      $("mainContent").innerHTML = `
        <div class="card">
          <div class="alert-box alert-danger">Tu perfil activo (<strong>${currentUser.rol}</strong>) no tiene acceso a este módulo.</div>
          <button class="btn btn-back" onclick="window.__pzBack()">← Regresar</button>
        </div>
      `;
      return;
    }
    if (push && currentModule && currentModule !== modKey) navHistory.push(currentModule);
    currentModule = modKey;
    renderSidebar();
    $("pageTitle").textContent = MODULE_META[modKey]?.title || "PlagaZero";
    $("pageSubtitle").textContent = MODULE_META[modKey]?.subtitle || "";
    updateAlerts();

    const views = {
      dashboard: renderDashboard,
      clientes: renderClientes,
      reservas: renderReservas,
      cotizaciones: renderCotizaciones,
      ordenes: renderOrdenes,
      tecnicos: renderTecnicos,
      inventario: renderInventario,
      certificados: renderCertificados,
      pagos: renderPagos,
      recurrentes: renderRecurrentes,
      reportes: renderReportes,
      mvp: renderMvp,
      ayuda: renderAyuda,
      configuracion: renderConfiguracion,
      perfil: renderPerfil
    };
    (views[modKey] || renderDashboard)();
    $("sidebar").classList.remove("open");
  }

  function goBack() {
    if (navHistory.length > 0) navigateTo(navHistory.pop(), false);
    else navigateTo(getPerm().modules[0] || "dashboard", false);
  }

  function renderSidebar() {
    $("sidebarUserName").textContent = currentUser.nombre;
    $("sidebarUserRole").textContent = currentUser.rol;
    $("sidebarAvatar").textContent = currentUser.nombre.slice(0, 2).toUpperCase();
    renderProfileSwitcher();
    $("sidebarNav").innerHTML = getPerm().modules.map((k) => {
      const m = MODULE_META[k];
      return `<button class="nav-item ${k === currentModule ? "active" : ""}" data-mod="${k}">${m.icon} ${m.title}</button>`;
    }).join("");
    document.querySelectorAll(".nav-item").forEach((b) => b.addEventListener("click", () => navigateTo(b.dataset.mod)));
  }

  // ==========================================================================
  // MÓDULO 1: PANEL DE CONTROL
  // ==========================================================================
  function renderDashboard() {
    let cobrado = 0, porCobrar = 0;
    state.pagos.forEach((p) => {
      const ab = (p.abonos || []).reduce((s, a) => s + Number(a.monto || 0), 0);
      cobrado += ab;
      porCobrar += Math.max(0, Number(p.importeTotal || 0) - ab);
    });
    const comp = state.reservas.filter((r) => r.estado === "Completada").length;
    const pend = state.reservas.filter((r) => !["Completada", "Cancelada"].includes(r.estado)).length;
    const cotPend = state.cotizaciones.filter((c) => ["Borrador", "Enviada"].includes(c.estado)).length;

    const byTipo = {};
    const bySector = {};
    state.reservas.forEach((r) => {
      byTipo[r.servicio] = (byTipo[r.servicio] || 0) + 1;
      const sec = state.clientes.find((c) => c.id === r.clienteId)?.sector || "Otros";
      bySector[sec] = (bySector[sec] || 0) + 1;
    });

    const renderBars = (obj) => {
      const entries = Object.entries(obj);
      if (!entries.length) return `<p class="muted">Sin datos.</p>`;
      const max = Math.max(...entries.map((e) => e[1]), 1);
      return `<div class="bar-chart">` + entries.map(([k, v]) => `
        <div class="bar-row">
          <span title="${k}">${k.length > 22 ? k.slice(0, 22) + "…" : k}</span>
          <div class="bar-track"><div class="bar-fill" style="width:${Math.round((v / max) * 100)}%"></div></div>
          <strong>${v}</strong>
        </div>
      `).join("") + `</div>`;
    };

    $("mainContent").innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card dark"><div class="kpi-label">Clientes Registrados</div><div class="kpi-value">${state.clientes.length}</div></div>
        <div class="kpi-card"><div class="kpi-label">Servicios Programados / Pend.</div><div class="kpi-value">${pend}</div></div>
        <div class="kpi-card teal"><div class="kpi-label">Servicios Completados</div><div class="kpi-value">${comp}</div></div>
        <div class="kpi-card teal"><div class="kpi-label">Ingresos Cobrados</div><div class="kpi-value">${fmtMoney(cobrado)}</div></div>
        <div class="kpi-card danger"><div class="kpi-label">Cuentas por Cobrar</div><div class="kpi-value">${fmtMoney(porCobrar)}</div></div>
        <div class="kpi-card warn"><div class="kpi-label">Cotizaciones Pendientes</div><div class="kpi-value">${cotPend}</div></div>
      </div>

      <div class="grid-2">
        <div class="card"><div class="card-header"><h3>Servicios por Tipo</h3></div>${renderBars(byTipo)}</div>
        <div class="card"><div class="card-header"><h3>Servicios por Sector Económico</h3></div>${renderBars(bySector)}</div>
      </div>

      <div class="card">
        <div class="card-header"><h3>Próximos Servicios</h3><button class="btn btn-sm btn-primary" onclick="window.__pzNav('reservas')">Ir a Reservas</button></div>
        <div class="table-responsive">
          <table>
            <thead><tr><th>Código</th><th>Cliente / Sede</th><th>Servicio</th><th>Fecha y Hora</th><th>Estado</th></tr></thead>
            <tbody>
              ${state.reservas.map((r) => `
                <tr>
                  <td><strong>${r.id}</strong></td>
                  <td>${getClienteName(r.clienteId)}<br><small class="muted">${getSedeName(r.clienteId, r.sedeId)}</small></td>
                  <td>${r.servicio}</td>
                  <td>${r.fecha} · ${r.horaInicio}</td>
                  <td><span class="badge badge-info">${r.estado}</span></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // ==========================================================================
  // MÓDULO 2: CLIENTES Y SEDES
  // ==========================================================================
  function renderClientes() {
    $("mainContent").innerHTML = `
      <div class="card">
        <div class="card-header"><h3>Registrar / Editar Cliente</h3></div>
        <form id="cliForm" class="form-grid">
          <input type="hidden" id="cliEditId" />
          <div class="form-group"><label>Tipo *</label><select id="cliTipo"><option>Empresa</option><option>Persona natural</option></select></div>
          <div class="form-group"><label>RUC o DNI *</label><input id="cliDoc" required /></div>
          <div class="form-group"><label>Razón social *</label><input id="cliRazon" required /></div>
          <div class="form-group"><label>Nombre comercial *</label><input id="cliCom" required /></div>
          <div class="form-group"><label>Sector *</label><select id="cliSec"><option>Plantas empacadoras y agroindustria</option><option>Hospitales, clínicas y centros médicos</option><option>Hoteles</option><option>Restaurantes, cafeterías y pollerías</option><option>Almacenes y centros de distribución</option><option>Supermercados y comercios</option><option>Oficinas y empresas de servicios generales</option></select></div>
          <div class="form-group"><label>Contacto *</label><input id="cliCon" required /></div>
          <div class="form-group"><label>Teléfono *</label><input id="cliTel" required /></div>
          <div class="form-group"><label>WhatsApp (51...)</label><input id="cliWa" /></div>
          <div class="form-group"><label>Dirección fiscal *</label><input id="cliDir" required /></div>
          <div class="form-group"><label>Estado</label><select id="cliEst"><option>Activo</option><option>Inactivo</option></select></div>
          <div class="form-group full" style="flex-direction:row; gap:10px;">
            <button type="submit" class="btn btn-primary">Guardar Cliente</button>
            <button type="button" id="cliCancelBtn" class="btn btn-secondary hidden">Cancelar</button>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="card-header"><h3>Clientes Registrados</h3></div>
        <div class="table-responsive">
          <table>
            <thead><tr><th>ID</th><th>Cliente / RUC</th><th>Sector</th><th>Contacto</th><th>Sedes</th><th>Acciones</th></tr></thead>
            <tbody>
              ${state.clientes.map((c) => `
                <tr>
                  <td><strong>${c.id}</strong></td>
                  <td><strong>${c.nombreComercial}</strong><br><small class="muted">${c.razonSocial} · ${c.documento}</small></td>
                  <td>${c.sector}</td>
                  <td>${c.contacto}<br><small class="muted">${c.telefono}</small></td>
                  <td>${(c.sedes || []).length} sede(s) <button class="btn btn-sm btn-teal" onclick="window.__pzSedes('${c.id}')">+ Sedes</button></td>
                  <td>
                    <button class="btn btn-sm btn-primary" onclick="window.__pzEditCli('${c.id}')">Editar</button>
                    ${getPerm().canDelete ? `<button class="btn btn-sm btn-danger-outline" onclick="window.__pzDelCli('${c.id}')">Eliminar</button>` : ""}
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    $("cliForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const editId = $("cliEditId").value;
      const data = {
        tipo: $("cliTipo").value, documento: $("cliDoc").value.trim(), razonSocial: $("cliRazon").value.trim(),
        nombreComercial: $("cliCom").value.trim(), sector: $("cliSec").value, contacto: $("cliCon").value.trim(),
        telefono: $("cliTel").value.trim(), whatsapp: $("cliWa").value.trim(), direccionFiscal: $("cliDir").value.trim(),
        estado: $("cliEst").value
      };
      if (editId) {
        const idx = state.clientes.findIndex((c) => c.id === editId);
        if (idx >= 0) state.clientes[idx] = { ...state.clientes[idx], ...data };
      } else {
        state.clientes.unshift({
          id: "CLI-" + String(state.clientes.length + 1).padStart(3, "0"),
          origen: "REAL", ...data, fechaRegistro: todayStr(),
          sedes: [{ id: "SED-" + Date.now().toString().slice(-4), nombre: "Sede Principal - " + data.nombreComercial, direccion: data.direccionFiscal, ubicacion: "Norte del Perú", responsable: data.contacto, telefono: data.telefono, tipo: data.sector, horario: "Horario comercial", observaciones: "" }],
          historial: [`${new Date().toLocaleString("es-PE")}: Cliente creado`]
        });
      }
      saveState();
      renderClientes();
    });

    window.__pzEditCli = (id) => {
      const c = state.clientes.find((x) => x.id === id);
      if (!c) return;
      $("cliEditId").value = c.id;
      $("cliTipo").value = c.tipo;
      $("cliDoc").value = c.documento;
      $("cliRazon").value = c.razonSocial;
      $("cliCom").value = c.nombreComercial;
      $("cliSec").value = c.sector;
      $("cliCon").value = c.contacto;
      $("cliTel").value = c.telefono;
      $("cliWa").value = c.whatsapp || "";
      $("cliDir").value = c.direccionFiscal;
      $("cliEst").value = c.estado;
      $("cliCancelBtn").classList.remove("hidden");
    };

    $("cliCancelBtn").addEventListener("click", () => {
      $("cliForm").reset();
      $("cliEditId").value = "";
      $("cliCancelBtn").classList.add("hidden");
    });

    window.__pzDelCli = (id) => {
      if (!confirm("¿Eliminar este cliente?")) return;
      state.clientes = state.clientes.filter((c) => c.id !== id);
      saveState();
      renderClientes();
    };

    window.__pzSedes = (cid) => {
      const cli = state.clientes.find((c) => c.id === cid);
      if (!cli) return;
      openModal(`Sedes de ${cli.nombreComercial}`, `
        <form id="sedForm" class="form-grid" style="margin-bottom:14px;">
          <div class="form-group"><label>Nombre sede *</label><input id="sNom" required /></div>
          <div class="form-group"><label>Dirección *</label><input id="sDir" required /></div>
          <div class="form-group"><label>Responsable</label><input id="sRes" /></div>
          <div class="form-group"><label>Horario</label><input id="sHor" /></div>
          <div class="form-group full"><button type="submit" class="btn btn-primary">Agregar Sede</button></div>
        </form>
        <table><thead><tr><th>Sede</th><th>Dirección</th><th>Responsable</th></tr></thead>
        <tbody>${(cli.sedes || []).map((s) => `<tr><td><strong>${s.nombre}</strong></td><td>${s.direccion}</td><td>${s.responsable || "-"}</td></tr>`).join("")}</tbody></table>
      `);
      $("sedForm").addEventListener("submit", (e) => {
        e.preventDefault();
        cli.sedes.push({ id: "SED-" + Date.now().toString().slice(-4), nombre: $("sNom").value, direccion: $("sDir").value, responsable: $("sRes").value, horario: $("sHor").value });
        saveState();
        closeModal();
        renderClientes();
      });
    };
  }

  // ==========================================================================
  // MÓDULO 3: RESERVAS Y CALENDARIO
  // ==========================================================================
  function renderReservas() {
    $("mainContent").innerHTML = `
      <div class="card">
        <div class="card-header"><h3>Nueva Reserva / Programación</h3></div>
        <form id="resForm" class="form-grid">
          <div class="form-group"><label>Cliente *</label><select id="rCli">${state.clientes.map((c) => `<option value="${c.id}">${c.nombreComercial}</option>`).join("")}</select></div>
          <div class="form-group"><label>Sede *</label><select id="rSed"></select></div>
          <div class="form-group"><label>Servicio *</label><select id="rSer"><option>Desinsectación y fumigación</option><option>Desratización y control de roedores</option><option>Desinfección de ambientes</option><option>Control integrado de plagas</option><option>Inspecciones y monitoreo de plagas</option><option>Limpieza y desinfección de reservorios</option><option>Asesoría en inocuidad alimentaria</option></select></div>
          <div class="form-group"><label>Fecha *</label><input type="date" id="rFec" value="${todayStr()}" required /></div>
          <div class="form-group"><label>Hora inicio *</label><input type="time" id="rIni" value="09:00" required /></div>
          <div class="form-group"><label>Hora fin *</label><input type="time" id="rFin" value="11:00" required /></div>
          <div class="form-group"><label>Técnico *</label><select id="rTec">${state.tecnicos.map((t) => `<option value="${t.id}">${t.nombre}</option>`).join("")}</select></div>
          <div class="form-group"><label>Importe (S/)</label><input type="number" step="0.01" id="rImp" value="250" /></div>
          <div class="form-group"><label>Estado</label><select id="rEst">${RESERVA_ESTADOS.map((s) => `<option>${s}</option>`).join("")}</select></div>
          <div id="rAlert" class="form-group full hidden"></div>
          <div class="form-group full"><button type="submit" class="btn btn-primary">Guardar Reserva</button></div>
        </form>
      </div>

      <div class="card">
        <div class="card-header">
          <h3>Calendario Mensual</h3>
          <input type="date" id="calDate" value="${selectedDateFilter}" style="width:160px;" />
        </div>
        <div id="calGrid"></div>
      </div>

      <div class="card">
        <div class="card-header"><h3>Listado de Reservas</h3></div>
        <div class="table-responsive">
          <table>
            <thead><tr><th>Código</th><th>Cliente / Sede</th><th>Servicio</th><th>Fecha y Hora</th><th>Técnico</th><th>Importe</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody>
              ${state.reservas.map((r) => `
                <tr>
                  <td><strong>${r.id}</strong></td>
                  <td>${getClienteName(r.clienteId)}<br><small class="muted">${getSedeName(r.clienteId, r.sedeId)}</small></td>
                  <td>${r.servicio}</td>
                  <td>${r.fecha}<br><small class="muted">${r.horaInicio} - ${r.horaFin}</small></td>
                  <td>${getTecnicoName(r.tecnicoId)}</td>
                  <td>${fmtMoney(r.importe)}</td>
                  <td><span class="badge badge-info">${r.estado}</span></td>
                  <td style="white-space:nowrap;">
                    <button class="btn btn-sm btn-teal" onclick="window.__pzToOrder('${r.id}')">Orden Servicio</button>
                    <button class="btn btn-sm btn-secondary" onclick="window.__pzWa('${r.id}')">WhatsApp</button>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    const syncSedes = () => {
      const cli = state.clientes.find((c) => c.id === $("rCli").value);
      $("rSed").innerHTML = (cli?.sedes || []).map((s) => `<option value="${s.id}">${s.nombre}</option>`).join("");
    };
    syncSedes();
    $("rCli").addEventListener("change", syncSedes);

    const paintCal = () => {
      const ref = $("calDate").value || todayStr();
      selectedDateFilter = ref;
      const [yr, mo] = ref.split("-").map(Number);
      const first = new Date(yr, mo - 1, 1).getDay();
      const totalDays = new Date(yr, mo, 0).getDate();
      let html = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].map((d) => `<div class="cal-day-header">${d}</div>`).join("");
      for (let i = 0; i < first; i++) html += `<div class="cal-cell empty"></div>`;
      for (let d = 1; d <= totalDays; d++) {
        const ds = `${yr}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        const evs = state.reservas.filter((r) => r.fecha === ds);
        html += `<div class="cal-cell"><div class="cal-date-num">${d}</div>${evs.map((e) => `<div class="cal-event">${e.horaInicio} ${e.id}</div>`).join("")}</div>`;
      }
      $("calGrid").innerHTML = `<div class="calendar-grid">${html}</div>`;
    };
    paintCal();
    $("calDate").addEventListener("change", paintCal);

    $("resForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fecha = $("rFec").value, ini = $("rIni").value, fin = $("rFin").value, tec = $("rTec").value;
      const clash = state.reservas.find((r) => r.estado !== "Cancelada" && r.tecnicoId === tec && r.fecha === fecha && !(fin <= r.horaInicio || ini >= r.horaFin));
      if (clash) {
        $("rAlert").classList.remove("hidden");
        $("rAlert").innerHTML = `<div class="alert-box alert-danger">Cruce de horario con ${clash.id} (${clash.horaInicio} - ${clash.horaFin}) para ${getTecnicoName(tec)}.</div>`;
        return;
      }
      state.reservas.unshift({
        id: "RES-" + String(state.reservas.length + 1).padStart(4, "0"),
        origen: "REAL", clienteId: $("rCli").value, sedeId: $("rSed").value, servicio: $("rSer").value,
        fecha, horaInicio: ini, horaFin: fin, tecnicoId: tec, importe: Number($("rImp").value || 0),
        estado: $("rEst").value, observaciones: "", historial: []
      });
      saveState();
      renderReservas();
    });

    window.__pzToOrder = (resId) => {
      const r = state.reservas.find((x) => x.id === resId);
      if (!r) return;
      if (!state.ordenes.find((o) => o.reservaId === resId)) {
        state.ordenes.unshift({
          id: "OS-" + String(state.ordenes.length + 1).padStart(4, "0"),
          reservaId: r.id, clienteId: r.clienteId, sedeId: r.sedeId, fecha: r.fecha,
          horario: `${r.horaInicio} - ${r.horaFin}`, servicio: r.servicio, tecnicoId: r.tecnicoId,
          productoId: state.productos[0]?.id || "", cantidadUtilizada: 0, dosisAplicada: "",
          actividades: "", recomendaciones: "", conformidadCliente: "", estado: "En proceso",
          checklist: [{ item: "EPP 3M y dosificación verificados", ok: false }]
        });
        saveState();
      }
      navigateTo("ordenes");
    };

    window.__pzWa = (resId) => {
      const r = state.reservas.find((x) => x.id === resId);
      const cli = state.clientes.find((c) => c.id === r?.clienteId);
      const phone = (cli?.whatsapp || "51944376566").replace(/\D/g, "");
      const msg = encodeURIComponent(`Hola ${cli?.contacto || ""}, le saludamos de PlagaZero. Confirmamos su reserva ${r.id} (${r.servicio}) para el ${r.fecha} a las ${r.horaInicio}.`);
      window.open(`https://wa.me/${phone}?text=${msg}`, "_blank");
    };
  }

  // ==========================================================================
  // MÓDULO 4: COTIZACIONES
  // ==========================================================================
  function renderCotizaciones() {
    $("mainContent").innerHTML = `
      <div class="card">
        <div class="card-header"><h3>Nueva Cotización Comercial</h3></div>
        <form id="cotForm" class="form-grid">
          <div class="form-group"><label>Cliente *</label><select id="ctCli">${state.clientes.map((c) => `<option value="${c.id}">${c.nombreComercial}</option>`).join("")}</select></div>
          <div class="form-group"><label>Servicio *</label><input id="ctSer" value="Control integrado de plagas" required /></div>
          <div class="form-group"><label>Descripción</label><input id="ctDes" value="Inspección, monitoreo y control técnico MIP" /></div>
          <div class="form-group"><label>Precio base (S/) *</label><input type="number" step="0.01" id="ctPre" value="250" required /></div>
          <div class="form-group"><label>IGV (${state.company.igvPorcentaje}%)</label><select id="ctIgv"><option value="true">Incluir IGV</option><option value="false">Sin IGV</option></select></div>
          <div class="form-group full"><button type="submit" class="btn btn-primary">Generar Cotización</button></div>
        </form>
      </div>
      <div class="card">
        <div class="card-header"><h3>Cotizaciones</h3></div>
        <div class="table-responsive">
          <table><thead><tr><th>N°</th><th>Cliente</th><th>Total</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>${state.cotizaciones.map((c) => `<tr><td><strong>${c.id}</strong></td><td>${getClienteName(c.clienteId)}</td><td>${fmtMoney(c.total)}</td><td><span class="badge badge-info">${c.estado}</span></td><td><button class="btn btn-sm btn-secondary" onclick="window.print()">PDF</button></td></tr>`).join("")}</tbody></table>
        </div>
      </div>
    `;
    $("cotForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const base = Number($("ctPre").value || 0);
      const igv = $("ctIgv").value === "true" ? base * (Number(state.company.igvPorcentaje || 18) / 100) : 0;
      state.cotizaciones.unshift({
        id: "COT-" + String(state.cotizaciones.length + 1).padStart(4, "0"),
        fechaEmision: todayStr(), clienteId: $("ctCli").value,
        items: [{ servicio: $("ctSer").value, descripcion: $("ctDes").value, precioUnitario: base }],
        subtotal: base, igvMonto: igv, total: base + igv, estado: "Enviada"
      });
      saveState();
      renderCotizaciones();
    });
  }

  // ==========================================================================
  // MÓDULO 5: ÓRDENES DE SERVICIO
  // ==========================================================================
  function renderOrdenes() {
    $("mainContent").innerHTML = `
      <div class="card">
        <div class="card-header"><h3>Órdenes de Servicio</h3></div>
        <div class="table-responsive">
          <table>
            <thead><tr><th>Orden</th><th>Cliente</th><th>Fecha</th><th>Servicio</th><th>Estado</th><th>Acción</th></tr></thead>
            <tbody>
              ${state.ordenes.map((o) => `
                <tr>
                  <td><strong>${o.id}</strong></td>
                  <td>${getClienteName(o.clienteId)}</td>
                  <td>${o.fecha}</td>
                  <td>${o.servicio}</td>
                  <td><span class="badge ${o.estado === "Cerrada" ? "badge-success" : "badge-warning"}">${o.estado}</span></td>
                  <td><button class="btn btn-sm btn-primary" onclick="window.__pzOpenOs('${o.id}')">Completar / Cerrar</button></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    window.__pzOpenOs = (id) => {
      const o = state.ordenes.find((x) => x.id === id);
      if (!o) return;
      const today = todayStr();
      openModal(`Orden de Servicio ${o.id}`, `
        <form id="osForm" class="form-grid">
          <div class="form-group">
            <label>Producto químico</label>
            <select id="osPrd">
              <option value="">-- Ninguno --</option>
              ${state.productos.map((p) => `<option value="${p.id}" ${o.productoId === p.id ? "selected" : ""}>${p.nombre} (${p.lote}) ${p.vencimiento < today ? "[VENCIDO]" : ""}</option>`).join("")}
            </select>
          </div>
          <div class="form-group"><label>Cantidad aplicada</label><input type="number" id="osCan" value="${o.cantidadUtilizada || 0}" /></div>
          <div class="form-group"><label>Dosificación</label><input id="osDos" value="${o.dosisAplicada || ""}" /></div>
          <div class="form-group"><label>Conformidad cliente</label><input id="osCon" value="${o.conformidadCliente || ""}" /></div>
          <div class="form-group full"><label>Actividades realizadas</label><textarea id="osAct">${o.actividades || ""}</textarea></div>
          <div class="form-group full"><label>Recomendaciones técnicas</label><textarea id="osRec">${o.recomendaciones || ""}</textarea></div>
          <div id="osErr" class="form-group full hidden"></div>
          <div class="form-group full"><button type="submit" class="btn btn-teal">Cerrar y Validar Orden</button></div>
        </form>
      `);
      $("osForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const prod = state.productos.find((p) => p.id === $("osPrd").value);
        const cant = Number($("osCan").value || 0);
        if (prod && prod.vencimiento < todayStr()) {
          $("osErr").classList.remove("hidden");
          $("osErr").innerHTML = `<div class="alert-box alert-danger">Producto vencido bloqueado (${prod.nombre}).</div>`;
          return;
        }
        if (prod && cant > 0 && o.estado !== "Cerrada") prod.stock = Math.max(0, Number(prod.stock) - cant);
        o.productoId = $("osPrd").value;
        o.cantidadUtilizada = cant;
        o.dosisAplicada = $("osDos").value;
        o.conformidadCliente = $("osCon").value;
        o.actividades = $("osAct").value;
        o.recomendaciones = $("osRec").value;
        o.estado = "Cerrada";
        const r = state.reservas.find((x) => x.id === o.reservaId);
        if (r) r.estado = "Completada";
        saveState();
        closeModal();
        renderOrdenes();
      });
    };
  }

  // ==========================================================================
  // MÓDULOS 6 AL 11, MVP, AYUDA, CONFIGURACIÓN Y MI PERFIL
  // ==========================================================================
  function renderTecnicos() {
    $("mainContent").innerHTML = `<div class="card"><div class="card-header"><h3>Equipo Técnico</h3></div><div class="table-responsive"><table><thead><tr><th>Nombre</th><th>Cargo</th><th>Especialidad</th><th>Teléfono</th></tr></thead><tbody>${state.tecnicos.map((t) => `<tr><td><strong>${t.nombre}</strong></td><td>${t.cargo}</td><td>${t.especialidad}</td><td>${t.telefono}</td></tr>`).join("")}</tbody></table></div></div>`;
  }

  function renderInventario() {
    const today = todayStr();
    $("mainContent").innerHTML = `<div class="card"><div class="card-header"><h3>Productos Químicos y Equipos</h3></div><div class="table-responsive"><table><thead><tr><th>Producto</th><th>Lote</th><th>Vencimiento</th><th>Stock</th><th>Estado</th></tr></thead><tbody>${state.productos.map((p) => `<tr><td><strong>${p.nombre}</strong></td><td>${p.lote}</td><td>${p.vencimiento}</td><td>${p.stock} ${p.unidad}</td><td>${p.vencimiento < today ? `<span class="badge badge-danger">VENCIDO</span>` : `<span class="badge badge-success">Vigente</span>`}</td></tr>`).join("")}</tbody></table></div></div>`;
  }

  function renderCertificados() {
    $("mainContent").innerHTML = `
      <div class="card">
        <div class="card-header"><h3>Certificados e Informes Emitidos</h3><button class="btn btn-sm btn-primary" onclick="window.print()">Imprimir / PDF</button></div>
        <div class="table-responsive">
          <table><thead><tr><th>N° Certificado</th><th>Tipo</th><th>Cliente</th><th>Servicio</th><th>Fecha</th></tr></thead>
          <tbody>${state.certificados.map((c) => `<tr><td><strong>${c.id}</strong></td><td>${c.tipoDocumento}</td><td>${getClienteName(c.clienteId)}</td><td>${c.servicio}</td><td>${c.fechaEmision}</td></tr>`).join("")}</tbody></table>
        </div>
      </div>
    `;
  }

  function renderPagos() {
    $("mainContent").innerHTML = `
      <div class="card">
        <div class="card-header"><h3>Pagos y Cuentas por Cobrar</h3></div>
        <div class="table-responsive">
          <table><thead><tr><th>ID</th><th>Cliente</th><th>Total</th><th>Cobrado</th><th>Saldo</th><th>Estado</th></tr></thead>
          <tbody>
            ${state.pagos.map((p) => {
              const cob = (p.abonos || []).reduce((s, a) => s + Number(a.monto || 0), 0);
              const sal = Math.max(0, Number(p.importeTotal) - cob);
              return `<tr><td><strong>${p.id}</strong></td><td>${getClienteName(p.clienteId)}</td><td>${fmtMoney(p.importeTotal)}</td><td>${fmtMoney(cob)}</td><td>${fmtMoney(sal)}</td><td><span class="badge ${sal === 0 ? "badge-success" : "badge-warning"}">${sal === 0 ? "Pagado" : "Pendiente"}</span></td></tr>`;
            }).join("")}
          </tbody></table>
        </div>
      </div>
    `;
  }

  function renderRecurrentes() {
    $("mainContent").innerHTML = `<div class="card"><div class="card-header"><h3>Servicios Recurrentes</h3></div><div class="table-responsive"><table><thead><tr><th>Cliente</th><th>Servicio</th><th>Frecuencia</th><th>Próxima Fecha</th></tr></thead><tbody>${state.recurrentes.map((r) => `<tr><td><strong>${getClienteName(r.clienteId)}</strong></td><td>${r.servicio}</td><td>${r.frecuencia}</td><td>${r.proximaFecha}</td></tr>`).join("")}</tbody></table></div></div>`;
  }

  function renderReportes() {
    $("mainContent").innerHTML = `<div class="card"><div class="card-header"><h3>Reportes Ejecutivos</h3></div><button class="btn btn-primary" onclick="window.print()">🖨️ Imprimir / Guardar Reporte PDF</button></div>`;
  }

  function renderMvp() {
    const m = state.mvp;
    $("mainContent").innerHTML = `
      <div class="card">
        <div class="card-header"><h3>Ficha MVP — ${m.nombreProducto}</h3><button class="btn btn-sm btn-primary" onclick="window.print()">Imprimir / PDF</button></div>
        <p style="margin-bottom:8px;"><strong>Problema resuelto:</strong> ${m.problemaResuelto}</p>
        <p style="margin-bottom:8px;"><strong>Segmento inicial:</strong> ${m.segmentoInicial}</p>
        <p style="margin-bottom:8px;"><strong>Propuesta de valor:</strong> ${m.propuestaValor}</p>
        <p style="margin-bottom:8px;"><strong>Alcance funcional:</strong> ${m.alcanceFuncional}</p>
        <p style="margin-bottom:8px;"><strong>Métricas de éxito:</strong> ${m.metricasExito}</p>
        <p><strong>Estado de despliegue:</strong> ${m.estadoDespliegue}</p>
      </div>
    `;
  }

  function renderAyuda() {
    $("mainContent").innerHTML = `
      <div class="card">
        <div class="card-header"><h3>Centro de Ayuda Rápido</h3></div>
        <ol style="margin-left:18px; display:flex; flex-direction:column; gap:6px;">
          <li><strong>Clientes y Sedes:</strong> Registra empresas o personas naturales y sus locales.</li>
          <li><strong>Servicios y Reservas:</strong> Agenda visitas verificando cruces horarios y envía confirmaciones por WhatsApp.</li>
          <li><strong>Órdenes de Servicio y Certificados:</strong> Cierra órdenes descontando stock vigente y emite constancias en PDF.</li>
          <li><strong>Cambiar Perfil:</strong> Usa el selector superior izquierdo para alternar entre roles o edita tus datos en <em>Mi Perfil</em>.</li>
        </ol>
      </div>
    `;
  }

  function renderConfiguracion() {
    $("mainContent").innerHTML = `
      <div class="card">
        <div class="card-header"><h3>Configuración y Copia de Seguridad</h3></div>
        <button id="btnJsonBackup" class="btn btn-teal">💾 Descargar Respaldo (.json)</button>
      </div>
    `;
    $("btnJsonBackup").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `Respaldo_PlagaZero_${todayStr()}.json`;
      a.click();
    });
  }

  function renderPerfil() {
    const u = state.users.find((x) => x.id === currentUser.id) || currentUser;
    $("mainContent").innerHTML = `
      <div class="card">
        <div class="card-header"><h3>Mi Perfil (${u.rol})</h3></div>
        <form id="profForm" class="form-grid">
          <div class="form-group"><label>Nombre</label><input id="pNom" value="${u.nombre}" required /></div>
          <div class="form-group"><label>Cargo</label><input id="pCar" value="${u.cargo || ""}" /></div>
          <div class="form-group"><label>Correo</label><input id="pEma" value="${u.email}" required /></div>
          <div class="form-group"><label>Teléfono</label><input id="pTel" value="${u.telefono || ""}" /></div>
          <div class="form-group full"><button type="submit" class="btn btn-primary">Guardar Cambios</button></div>
        </form>
      </div>
    `;
    $("profForm").addEventListener("submit", (e) => {
      e.preventDefault();
      u.nombre = $("pNom").value.trim();
      u.cargo = $("pCar").value.trim();
      u.email = $("pEma").value.trim();
      u.telefono = $("pTel").value.trim();
      currentUser = { ...u };
      saveState();
      renderSidebar();
      alert("Perfil actualizado correctamente.");
    });
  }

  window.__pzNav = (m) => navigateTo(m);
  window.__pzBack = goBack;

  document.addEventListener("DOMContentLoaded", () => {
    $("quickProfileSelect").addEventListener("change", (e) => {
      const found = state.users.find((u) => u.id === e.target.value);
      if (found) {
        currentUser = { ...found };
        state.activeUserId = found.id;
        navHistory = [];
        saveState();
        navigateTo(getPerm().modules[0] || "dashboard", false);
      }
    });

    $("btnGlobalBack").addEventListener("click", goBack);
    $("btnTopProfile").addEventListener("click", () => navigateTo("perfil"));
    $("btnSidebarProfile").addEventListener("click", () => navigateTo("perfil"));
    $("btnNotif").addEventListener("click", () => $("notifDrawer").classList.toggle("hidden"));
    $("closeNotifBtn").addEventListener("click", () => $("notifDrawer").classList.add("hidden"));
    $("modalCloseBtn").addEventListener("click", closeModal);
    $("openSidebarBtn").addEventListener("click", () => $("sidebar").classList.add("open"));
    $("closeSidebarBtn").addEventListener("click", () => $("sidebar").classList.remove("open"));

    // Ingreso directo automático al iniciar la app
    navigateTo(getPerm().modules[0] || "dashboard", false);
  });
})();
