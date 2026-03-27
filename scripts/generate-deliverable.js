import fs from "node:fs";
import path from "node:path";

import ExcelJS from "exceljs";

import { gherkinScenarios, modulesUnderTest, projectInfo } from "../project-data.js";

// ──────────────────────────────────────────────
// PALETA
// ──────────────────────────────────────────────
const C = {
  darkBlue:   "1A2E44",
  medBlue:    "2E5090",
  lightBlue:  "D6E4F0",
  accent:     "E8630A",
  white:      "FFFFFF",
  lightGray:  "F2F4F6",
  midGray:    "BEC8D2",
  darkGray:   "444E5B",
  green:      "1E7E34",
  lightGreen: "D4EDDA",
  red:        "A71D2A",
  lightRed:   "F8D7DA",
  amber:      "856404",
  lightAmber: "FFF3CD",
};

// ──────────────────────────────────────────────
// HELPERS BASE
// ──────────────────────────────────────────────
const fill  = (argb) => ({ type: "pattern", pattern: "solid", fgColor: { argb } });
const thin  = (argb = C.midGray)  => { const s = { style: "thin",   color: { argb } }; return { top: s, bottom: s, left: s, right: s }; };
const thick = (argb = C.darkBlue) => { const s = { style: "medium", color: { argb } }; return { top: s, bottom: s, left: s, right: s }; };

// Convierte nro de columna (1-base) a letra Excel
function colLetter(n) {
  let r = "";
  for (; n > 0; n = Math.floor((n - 1) / 26))
    r = String.fromCharCode(((n - 1) % 26) + 65) + r;
  return r;
}

// Calcula la altura de fila segun la cantidad de saltos de linea en el contenido
// Cada linea = 15 puntos; minimo configurable
function calcHeight(values, min = 20) {
  const maxLines = values.reduce((acc, v) => {
    if (v == null || v === "") return acc;
    const lines = String(v).split("\n").length;
    return Math.max(acc, lines);
  }, 1);
  return Math.max(min, maxLines * 16 + 6);
}

// Aplica estilo a fila de encabezado; no modifica la altura (se controla en cada hoja)
function styleHeader(row, bg = C.darkBlue) {
  row.height = 24;
  row.eachCell({ includeEmpty: true }, (cell) => {
    cell.fill = fill(bg);
    cell.font = { bold: true, color: { argb: C.white }, size: 10, name: "Calibri" };
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    cell.border = thin();
  });
}

// Aplica estilo a fila de datos; la altura se pasa explicitamente
function styleData(row, alt, rowH) {
  row.height = rowH;
  row.eachCell({ includeEmpty: true }, (cell) => {
    cell.fill = fill(alt ? C.lightGray : C.white);
    cell.font = { size: 10, name: "Calibri", color: { argb: C.darkGray } };
    cell.alignment = { vertical: "middle", wrapText: true };
    cell.border = thin();
  });
}

// Celda con color de fondo + texto centrado (badge)
function badge(cell, text, bg, fg) {
  cell.value = text;
  cell.fill = fill(bg);
  cell.font = { bold: true, size: 10, color: { argb: fg }, name: "Calibri" };
  cell.alignment = { vertical: "middle", horizontal: "center", wrapText: false };
  cell.border = thin();
}

// Bloque de titulo fusionado que abarca todas las columnas
function titleBlock(ws, title, subtitle, numCols) {
  const addMerged = (text, height, fgColor, fontSize, bg) => {
    const row = ws.addRow([text]);
    row.height = height;
    ws.mergeCells(`A${row.number}:${colLetter(numCols)}${row.number}`);
    const cell = row.getCell(1);
    cell.fill = fill(bg);
    cell.font = { bold: true, color: { argb: fgColor }, size: fontSize, name: "Calibri" };
    cell.alignment = { vertical: "middle", horizontal: "left", indent: 1, wrapText: false };
  };
  addMerged(title,    34, C.white, 14, C.darkBlue);
  addMerged(subtitle, 18, C.white,  9, C.medBlue);
  ws.addRow([]).height = 6; // separador pequeno
}

// Configura impresion A4
function printSetup(ws, landscape = false) {
  ws.pageSetup = {
    paperSize: 9,
    orientation: landscape ? "landscape" : "portrait",
    fitToPage:   true,
    fitToWidth:  1,
    fitToHeight: 0,
    margins: { left: 0.5, right: 0.5, top: 0.75, bottom: 0.75, header: 0.3, footer: 0.3 },
  };
  ws.headerFooter = {
    oddHeader: `&L&B${projectInfo.company} \u2013 Plan de Pruebas&R&D`,
    oddFooter: `&L${projectInfo.testerFirstName} ${projectInfo.testerLastName}&CPagina &P de &N`,
  };
}

// Encabezado congelado + autofiltro
function freezeAndFilter(ws, headerRowNum, numCols) {
  ws.views = [{ state: "frozen", xSplit: 0, ySplit: headerRowNum }];
  ws.autoFilter = {
    from: { row: headerRowNum, column: 1 },
    to:   { row: headerRowNum, column: numCols },
  };
}

// ──────────────────────────────────────────────
// FECHAS
// ──────────────────────────────────────────────
function dateDisplay(raw) {
  return new Date(`${raw}T00:00:00`).toLocaleDateString("es-CO", {
    day: "2-digit", month: "long", year: "numeric",
  });
}
function dateForFile(raw) {
  const d = new Date(`${raw}T00:00:00`);
  return `${String(d.getDate()).padStart(2, "0")}${String(d.getMonth() + 1).padStart(2, "0")}${d.getFullYear()}`;
}

// ──────────────────────────────────────────────
// SETUP
// ──────────────────────────────────────────────
const deliverablesDir = path.resolve("deliverables");
fs.mkdirSync(deliverablesDir, { recursive: true });

const outputFile = path.join(
  deliverablesDir,
  `PTP_${projectInfo.testerFirstName}_${projectInfo.testerLastName}_${dateForFile(projectInfo.testStartDate)}.xlsx`
);

const wb = new ExcelJS.Workbook();
wb.creator  = `${projectInfo.testerFirstName} ${projectInfo.testerLastName}`;
wb.created  = new Date();
wb.modified = new Date();

// ══════════════════════════════════════════════
// HOJA 1 · PORTADA
// ══════════════════════════════════════════════
{
  const ws = wb.addWorksheet("Portada");
  ws.columns = [{ width: 34 }, { width: 46 }];
  printSetup(ws, false);

  // Espaciado superior
  ws.addRow([]).height = 20;
  ws.addRow([]).height = 6;

  // Titulo principal (fusionado A:B)
  const tRow = ws.addRow(["PLAN DE PRUEBAS"]);
  tRow.height = 52;
  ws.mergeCells(`A${tRow.number}:B${tRow.number}`);
  const tCell = tRow.getCell(1);
  tCell.fill = fill(C.darkBlue);
  tCell.font = { bold: true, color: { argb: C.white }, size: 26, name: "Calibri" };
  tCell.alignment = { vertical: "middle", horizontal: "center", wrapText: false };
  tCell.border = thick(C.accent);

  // Empresa (fusionado A:B)
  const eRow = ws.addRow([projectInfo.company.toUpperCase()]);
  eRow.height = 30;
  ws.mergeCells(`A${eRow.number}:B${eRow.number}`);
  const eCell = eRow.getCell(1);
  eCell.fill = fill(C.accent);
  eCell.font = { bold: true, color: { argb: C.white }, size: 16, name: "Calibri" };
  eCell.alignment = { vertical: "middle", horizontal: "center", wrapText: false };
  eCell.border = thick(C.accent);

  ws.addRow([]).height = 14;

  // Tabla de datos del proyecto (sin filas vacias entre items)
  const infoRows = [
    ["Tester",                       `${projectInfo.testerFirstName} ${projectInfo.testerLastName}`],
    ["Fecha",                        dateDisplay(projectInfo.testStartDate)],
    ["Sitio bajo prueba",            projectInfo.siteUrl],
    ["Herramienta",                  "Playwright + JavaScript"],
    ["Tipo de prueba",               "Funcional end-to-end"],
    ["Ambiente",                     "Produccion publica"],
    ["Escenarios documentados",      "7"],
    ["Escenarios automatizados",     "6"],
    ["Cobertura de automatizacion",  "85.7 %"],
  ];

  for (const [label, value] of infoRows) {
    const r = ws.addRow([label, value]);
    r.height = 22;

    const lc = r.getCell(1);
    lc.fill = fill(C.lightBlue);
    lc.font = { bold: true, size: 10, name: "Calibri", color: { argb: C.darkBlue } };
    lc.alignment = { vertical: "middle", horizontal: "right", indent: 1, wrapText: false };
    lc.border = thin(C.medBlue);

    const vc = r.getCell(2);
    vc.fill = fill(C.white);
    vc.font = { size: 10, name: "Calibri", color: { argb: C.darkGray } };
    vc.alignment = { vertical: "middle", horizontal: "left", indent: 1, wrapText: false };
    vc.border = thin(C.medBlue);
  }
}

// ══════════════════════════════════════════════
// HOJA 2 · RESUMEN / DASHBOARD
// ══════════════════════════════════════════════
{
  const ws = wb.addWorksheet("Resumen");
  ws.columns = [
    { width: 14 }, { width: 24 }, { width: 14 }, { width: 13 }, { width: 13 }, { width: 40 },
  ];
  printSetup(ws, true);

  titleBlock(ws, "Resumen de ejecucion", `${projectInfo.company} | Caso practico de automatizacion`, 6);

  // Estadisticas — fila de etiquetas
  const labelRow = ws.addRow(["TOTAL CASOS", "AUTOMATIZADOS", "PASANDO", "PENDIENTES", "COBERTURA", "HERRAMIENTA"]);
  labelRow.height = 20;
  for (let i = 1; i <= 6; i++) {
    const cell = labelRow.getCell(i);
    cell.fill = fill(C.medBlue);
    cell.font = { bold: true, color: { argb: C.white }, size: 9, name: "Calibri" };
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: false };
    cell.border = thin(C.darkBlue);
  }

  // Estadisticas — fila de valores grandes
  const statColors = [
    [C.lightBlue,   C.darkBlue],
    [C.lightGreen,  C.green],
    [C.lightGreen,  C.green],
    [C.lightAmber,  C.amber],
    [C.lightGreen,  C.green],
    [C.lightGray,   C.darkGray],
  ];
  const valueRow = ws.addRow(["7", "6", "6", "1", "85.7 %", "Playwright"]);
  valueRow.height = 48;
  for (let i = 1; i <= 6; i++) {
    const cell = valueRow.getCell(i);
    cell.fill = fill(statColors[i - 1][0]);
    cell.font = { bold: true, size: 22, name: "Calibri", color: { argb: statColors[i - 1][1] } };
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: false };
    cell.border = thick(statColors[i - 1][1]);
  }

  ws.addRow([]).height = 10;

  // Tabla resumen de casos
  const headerRow = ws.addRow(["ID", "Modulo", "Automatizado", "Estado", "Tiempo aprox.", "Notas"]);
  styleHeader(headerRow, C.darkBlue);
  freezeAndFilter(ws, headerRow.number, 6);

  const rows = [
    { id: "CP-01", module: "Catalogo Zapatos",    auto: true,  status: "Pasa",      time: "~5 s",  notes: "Heading y al menos 1 producto verificados" },
    { id: "CP-02", module: "Catalogo Bolsos",      auto: true,  status: "Pasa",      time: "~2 s",  notes: "Heading y al menos 1 producto verificados" },
    { id: "CP-03", module: "Outlet",               auto: true,  status: "Pasa",      time: "~2 s",  notes: "Heading y productos en oferta verificados" },
    { id: "CP-04", module: "Bonos de regalo",      auto: true,  status: "Pasa",      time: "~2 s",  notes: "Seccion disponible y con contenido" },
    { id: "CP-05", module: "PQRS",                 auto: true,  status: "Pasa",      time: "~3 s",  notes: "Formulario con campos y boton CREAR PQRS activo" },
    { id: "CP-06", module: "Registro de usuario",  auto: true,  status: "Pasa",      time: "~10 s", notes: "Cuenta creada y usuario autenticado exitosamente" },
    { id: "CP-07", module: "Edicion de datos",     auto: false, status: "Pendiente", time: "\u2014", notes: "Documentado en Gherkin; automatizacion en siguiente fase" },
  ];

  let alt = false;
  for (const row of rows) {
    const r = ws.addRow([row.id, row.module, row.auto ? "Si" : "No", row.status, row.time, row.notes]);
    styleData(r, alt, 22);
    badge(r.getCell(3), row.auto ? "Si" : "No", row.auto ? C.lightGreen : C.lightAmber, row.auto ? C.green : C.amber);
    badge(r.getCell(4), row.status, row.status === "Pasa" ? C.lightGreen : C.lightAmber, row.status === "Pasa" ? C.green : C.amber);
    r.getCell(2).alignment = { vertical: "middle", wrapText: false };
    r.getCell(6).alignment = { vertical: "middle", wrapText: true };
    alt = !alt;
  }
}

// ══════════════════════════════════════════════
// HOJA 3 · ALCANCE
// ══════════════════════════════════════════════
{
  const ws = wb.addWorksheet("Alcance");
  ws.columns = [{ width: 18 }, { width: 68 }];
  printSetup(ws, false);

  titleBlock(ws, "Alcance del plan de pruebas", `${projectInfo.company} | Caso practico de automatizacion`, 2);

  const headerRow = ws.addRow(["CATEGORIA", "DESCRIPCION"]);
  styleHeader(headerRow, C.medBlue);
  freezeAndFilter(ws, headerRow.number, 2);

  const rows = [
    { cat: "En alcance",       desc: "Catalogo Zapatos \u2013 carga y presencia de al menos un producto",                             bg: C.lightGreen, fg: C.green },
    { cat: "En alcance",       desc: "Catalogo Bolsos \u2013 carga y presencia de al menos un producto",                              bg: C.lightGreen, fg: C.green },
    { cat: "En alcance",       desc: "Catalogo Outlet \u2013 carga y presencia de productos en oferta",                               bg: C.lightGreen, fg: C.green },
    { cat: "En alcance",       desc: "Bonos de regalo \u2013 disponibilidad de la seccion",                                           bg: C.lightGreen, fg: C.green },
    { cat: "En alcance",       desc: "Formulario PQRS \u2013 verificacion de campos y disponibilidad",                                bg: C.lightGreen, fg: C.green },
    { cat: "En alcance",       desc: "Registro de usuario \u2013 flujo completo con datos dinamicos",                                 bg: C.lightGreen, fg: C.green },
    { cat: "En alcance",       desc: "Edicion de datos (documentado en Gherkin; automatizacion pendiente para siguiente fase)",        bg: C.lightAmber, fg: C.amber },
    { cat: "Fuera de alcance", desc: "Checkout y pasarela de pagos",                                                                  bg: C.lightRed,   fg: C.red   },
    { cat: "Fuera de alcance", desc: "Integraciones internas: inventario, facturacion, logistica",                                    bg: C.lightRed,   fg: C.red   },
    { cat: "Fuera de alcance", desc: "Confirmacion de correos de salida",                                                             bg: C.lightRed,   fg: C.red   },
    { cat: "Fuera de alcance", desc: "Pruebas de rendimiento, carga o accesibilidad profunda",                                        bg: C.lightRed,   fg: C.red   },
    { cat: "Fuera de alcance", desc: "Backoffice WordPress / WooCommerce",                                                            bg: C.lightRed,   fg: C.red   },
  ];

  let alt = false;
  for (const { cat, desc, bg, fg } of rows) {
    const r = ws.addRow([cat, desc]);
    styleData(r, alt, 22);
    badge(r.getCell(1), cat, bg, fg);
    r.getCell(2).alignment = { vertical: "middle", wrapText: false };
    alt = !alt;
  }
}

// ══════════════════════════════════════════════
// HOJA 4 · ESTRATEGIA
// ══════════════════════════════════════════════
{
  const ws = wb.addWorksheet("Estrategia");
  ws.columns = [{ width: 32 }, { width: 64 }];
  printSetup(ws, false);

  titleBlock(ws, "Estrategia de pruebas", `${projectInfo.company} | Caso practico de automatizacion`, 2);

  const headerRow = ws.addRow(["PARAMETRO", "DETALLE"]);
  styleHeader(headerRow, C.medBlue);
  ws.views = [{ state: "frozen", xSplit: 0, ySplit: headerRow.number }];

  const rows = [
    ["Herramienta de automatizacion", "Playwright v1.x con JavaScript"],
    ["Tipo de prueba",                "Funcional end-to-end, tecnica caja negra"],
    ["Ambiente de ejecucion",         `${projectInfo.siteUrl} (produccion publica)`],
    ["Criterio de entrada",           "Sitio disponible por HTTPS y formularios accesibles"],
    ["Criterio de salida",            "Minimo cinco escenarios ejecutados sin defectos bloqueantes"],
    ["Datos de prueba",               "Nombre, correo y documento generados dinamicamente por corrida para no acumular registros sucios"],
    ["Evidencias generadas",          "Reporte HTML, capturas de pantalla y traces solo ante fallo"],
    ["Riesgo principal",              "Sitio productivo con contenido variable; selectores tolerantes y validaciones de presencia"],
    ["Manejo de overlays",            "Helper que cierra banners y popups opcionales sin interrumpir el flujo de la prueba"],
  ];

  let alt = false;
  for (const [param, detail] of rows) {
    const h = calcHeight([detail], 22);
    const r = ws.addRow([param, detail]);
    styleData(r, alt, h);
    r.getCell(1).font = { bold: true, size: 10, name: "Calibri", color: { argb: C.darkBlue } };
    r.getCell(1).alignment = { vertical: "middle", wrapText: false };
    r.getCell(2).alignment = { vertical: "middle", wrapText: true };
    alt = !alt;
  }
}

// ══════════════════════════════════════════════
// HOJA 5 · CASOS DE PRUEBA
// ══════════════════════════════════════════════
{
  const ws = wb.addWorksheet("Casos de Prueba");
  ws.columns = [
    { width: 8  },  // ID
    { width: 20 },  // Modulo
    { width: 36 },  // Descripcion
    { width: 36 },  // Condicion previa
    { width: 48 },  // Pasos
    { width: 44 },  // Resultado esperado
    { width: 14 },  // Automatizado
    { width: 12 },  // Estado
  ];
  printSetup(ws, true);

  titleBlock(ws, "Casos de prueba", `${projectInfo.company} | Caso practico de automatizacion`, 8);

  const headerRow = ws.addRow([
    "ID", "Modulo", "Descripcion", "Condicion previa",
    "Pasos", "Resultado esperado", "Automatizado", "Estado",
  ]);
  styleHeader(headerRow, C.darkBlue);
  freezeAndFilter(ws, headerRow.number, 8);

  const casos = [
    {
      id: "CP-01", module: "Catalogo Zapatos",
      desc:     "Verificar que el catalogo de zapatos carga y muestra productos disponibles",
      pre:      "Usuario sin sesion activa. Sitio publico disponible.",
      steps:    "1. Ingresar al sitio\n2. Navegar a la categoria Zapatos\n3. Verificar heading y al menos un producto en listado",
      expected: "Pagina carga, heading Zapatos visible, minimo un producto en pantalla",
      auto: true,  status: "Pasa",
    },
    {
      id: "CP-02", module: "Catalogo Bolsos",
      desc:     "Verificar que el catalogo de bolsos carga y muestra productos disponibles",
      pre:      "Usuario sin sesion activa. Sitio publico disponible.",
      steps:    "1. Ingresar al sitio\n2. Navegar a la categoria Bolsos\n3. Verificar heading y al menos un producto en listado",
      expected: "Pagina carga, heading Bolsos visible, minimo un producto en pantalla",
      auto: true,  status: "Pasa",
    },
    {
      id: "CP-03", module: "Outlet",
      desc:     "Verificar que la seccion Outlet muestra productos en oferta",
      pre:      "Usuario sin sesion activa. Sitio publico disponible.",
      steps:    "1. Ingresar al sitio\n2. Navegar al Outlet\n3. Verificar heading y productos publicados",
      expected: "Pagina carga, heading Outlet visible, al menos un producto disponible",
      auto: true,  status: "Pasa",
    },
    {
      id: "CP-04", module: "Bonos de regalo",
      desc:     "Verificar disponibilidad y contenido de la seccion Bonos de regalo",
      pre:      "Usuario sin sesion activa. Sitio publico disponible.",
      steps:    "1. Ingresar al sitio\n2. Navegar a Bonos de regalo\n3. Verificar heading y contenido de la seccion",
      expected: "Seccion de bonos de regalo visible con su contenido cargado",
      auto: true,  status: "Pasa",
    },
    {
      id: "CP-05", module: "PQRS",
      desc:     "Verificar que el formulario PQRS esta disponible y tiene los campos esperados",
      pre:      "Usuario sin sesion activa. Sitio publico disponible.",
      steps:    "1. Navegar a /pqrs/\n2. Verificar presencia del formulario\n3. Verificar campos y boton CREAR PQRS",
      expected: "Formulario PQRS visible con campos para diligenciar y boton de envio activo",
      auto: true,  status: "Pasa",
    },
    {
      id: "CP-06", module: "Registro de usuario",
      desc:     "Registrar cuenta nueva con datos validos y verificar que el usuario queda autenticado",
      pre:      "Correo y documento unicos, no registrados previamente.",
      steps:    "1. Ir a Mi cuenta\n2. Completar formulario con datos dinamicos\n3. Aceptar politica de privacidad\n4. Enviar formulario\n5. Verificar sesion activa",
      expected: "Cuenta creada, usuario autenticado y dashboard de Mi cuenta visible",
      auto: true,  status: "Pasa",
    },
    {
      id: "CP-07", module: "Edicion de datos",
      desc:     "Editar nombre, apellido o correo desde Detalles de la cuenta",
      pre:      "Usuario registrado y con sesion activa en el sistema.",
      steps:    "1. Ir a Mi cuenta > Detalles de la cuenta\n2. Modificar un dato personal\n3. Guardar cambios\n4. Verificar confirmacion en pantalla",
      expected: "Sistema guarda los cambios y muestra confirmacion de actualizacion exitosa",
      auto: false, status: "Pendiente",
    },
  ];

  let alt = false;
  for (const c of casos) {
    const h = calcHeight([c.steps, c.expected, c.pre], 26);
    const r = ws.addRow([c.id, c.module, c.desc, c.pre, c.steps, c.expected, c.auto ? "Si" : "No", c.status]);
    styleData(r, alt, h);

    // Columnas de texto largo: wrap activado
    for (const colIdx of [3, 4, 5, 6]) {
      r.getCell(colIdx).alignment = { vertical: "top", wrapText: true };
    }
    // Columnas cortas: sin wrap, centradas
    r.getCell(1).alignment = { vertical: "middle", horizontal: "center", wrapText: false };
    r.getCell(2).alignment = { vertical: "middle", wrapText: false };

    badge(r.getCell(7), c.auto ? "Si" : "No", c.auto ? C.lightGreen : C.lightAmber, c.auto ? C.green : C.amber);
    badge(r.getCell(8), c.status, c.status === "Pasa" ? C.lightGreen : C.lightAmber, c.status === "Pasa" ? C.green : C.amber);
    alt = !alt;
  }
}

// ══════════════════════════════════════════════
// HOJA 6 · ESCENARIOS GHERKIN
// ══════════════════════════════════════════════
{
  const ws = wb.addWorksheet("Escenarios Gherkin");
  ws.columns = [
    { width: 8  },
    { width: 40 },
    { width: 14 },
    { width: 68 },
  ];
  printSetup(ws, true);

  titleBlock(ws, "Escenarios en lenguaje Gherkin", `${projectInfo.company} | Caso practico de automatizacion`, 4);

  const headerRow = ws.addRow(["ID", "Escenario", "Automatizado", "Pasos (Dado / Cuando / Entonces)"]);
  styleHeader(headerRow, C.darkBlue);
  freezeAndFilter(ws, headerRow.number, 4);

  let alt = false;
  for (const s of gherkinScenarios) {
    const stepsText = s.steps.join("\n");
    const h = calcHeight([stepsText], 26);
    const r = ws.addRow([s.id, s.title, s.automated ? "Si" : "No", stepsText]);
    styleData(r, alt, h);
    r.getCell(1).alignment = { vertical: "middle", horizontal: "center", wrapText: false };
    r.getCell(2).alignment = { vertical: "middle", wrapText: false };
    r.getCell(4).alignment = { vertical: "top", wrapText: true };
    badge(r.getCell(3), s.automated ? "Si" : "No", s.automated ? C.lightGreen : C.lightAmber, s.automated ? C.green : C.amber);
    alt = !alt;
  }
}

// ══════════════════════════════════════════════
// HOJA 7 · AUTOMATIZACION
// ══════════════════════════════════════════════
{
  const ws = wb.addWorksheet("Automatizacion");
  ws.columns = [
    { width: 8  },
    { width: 24 },
    { width: 60 },
    { width: 22 },
    { width: 14 },
  ];
  printSetup(ws, true);

  titleBlock(ws, "Modulos automatizados", `${projectInfo.company} | Caso practico de automatizacion`, 5);

  const headerRow = ws.addRow(["ID", "Modulo", "URL", "Tipo de validacion", "Automatizado"]);
  styleHeader(headerRow, C.darkBlue);
  freezeAndFilter(ws, headerRow.number, 5);

  let alt = false;
  for (const m of modulesUnderTest) {
    const r = ws.addRow([m.id, m.name, `${projectInfo.siteUrl}${m.path}`, m.validationType, m.automated ? "Si" : "No"]);
    styleData(r, alt, 22);
    for (let i = 1; i <= 4; i++) {
      r.getCell(i).alignment = { vertical: "middle", wrapText: false };
    }
    badge(r.getCell(5), m.automated ? "Si" : "No", m.automated ? C.lightGreen : C.lightAmber, m.automated ? C.green : C.amber);
    alt = !alt;
  }

  ws.addRow([]).height = 8;

  const cmdRow = ws.addRow(["", "Comando de ejecucion", "npm.cmd test", "", ""]);
  cmdRow.height = 22;
  const lbl = cmdRow.getCell(2);
  lbl.fill = fill(C.lightBlue);
  lbl.font = { bold: true, size: 10, name: "Calibri", color: { argb: C.darkBlue } };
  lbl.alignment = { vertical: "middle", indent: 1, wrapText: false };
  lbl.border = thin(C.medBlue);
  const cmd = cmdRow.getCell(3);
  cmd.fill = fill(C.lightGray);
  cmd.font = { size: 10, name: "Courier New", color: { argb: C.darkGray } };
  cmd.alignment = { vertical: "middle", indent: 1, wrapText: false };
  cmd.border = thin(C.midGray);
}

// ══════════════════════════════════════════════
// HOJA 8 · EVIDENCIAS
// ══════════════════════════════════════════════
{
  const ws = wb.addWorksheet("Evidencias");
  ws.columns = [{ width: 28 }, { width: 68 }];
  printSetup(ws, false);

  titleBlock(ws, "Evidencias y resultados", `${projectInfo.company} | Caso practico de automatizacion`, 2);

  const headerRow = ws.addRow(["TIPO DE EVIDENCIA", "UBICACION / DESCRIPCION"]);
  styleHeader(headerRow, C.medBlue);
  ws.views = [{ state: "frozen", xSplit: 0, ySplit: headerRow.number }];

  const rows = [
    ["Reporte HTML",           "playwright-report/index.html \u2013 abrir en navegador para ver resultado detallado por escenario"],
    ["Screenshots ante fallo", "test-results/ \u2013 capturas automaticas generadas cuando un paso de prueba falla"],
    ["Trace ante fallo",       "test-results/ \u2013 archivo .zip; abrir con: npx playwright show-trace <archivo>"],
    ["Resultado esperado",     "CP-01 a CP-06 deben ejecutar sin errores. CP-07 queda pendiente de automatizacion."],
    ["Ver reporte",            "Ejecutar: npm.cmd run report"],
  ];

  let alt = false;
  for (const [tipo, desc] of rows) {
    const h = calcHeight([desc], 22);
    const r = ws.addRow([tipo, desc]);
    styleData(r, alt, h);
    r.getCell(1).font = { bold: true, size: 10, name: "Calibri", color: { argb: C.darkBlue } };
    r.getCell(1).alignment = { vertical: "middle", wrapText: false };
    r.getCell(2).alignment = { vertical: "middle", wrapText: true };
    alt = !alt;
  }
}

// ══════════════════════════════════════════════
// HOJA 9 · REPOSITORIO
// ══════════════════════════════════════════════
{
  const ws = wb.addWorksheet("Repositorio");
  ws.columns = [{ width: 26 }, { width: 68 }];
  printSetup(ws, false);

  titleBlock(ws, "Repositorio del proyecto", `${projectInfo.company} | Caso practico de automatizacion`, 2);

  const headerRow = ws.addRow(["CAMPO", "VALOR"]);
  styleHeader(headerRow, C.medBlue);
  ws.views = [{ state: "frozen", xSplit: 0, ySplit: headerRow.number }];

  const rows = [
    ["URL del repositorio", projectInfo.repositoryUrl],
    ["Estructura principal", "tests/ \u2013 specs Playwright | scripts/ \u2013 generador de entregable | docs/ \u2013 plan y Gherkin"],
    ["Nota",                 "Si el repositorio aun no esta publicado, defina REPOSITORY_URL y regenere con: npm.cmd run deliverable"],
  ];

  let alt = false;
  for (const [campo, valor] of rows) {
    const h = calcHeight([valor], 22);
    const r = ws.addRow([campo, valor]);
    styleData(r, alt, h);
    r.getCell(1).font = { bold: true, size: 10, name: "Calibri", color: { argb: C.darkBlue } };
    r.getCell(1).alignment = { vertical: "middle", wrapText: false };
    r.getCell(2).alignment = { vertical: "middle", wrapText: true };
    alt = !alt;
  }
}

// ══════════════════════════════════════════════
// HOJA 10 · SOCIALIZACION
// ══════════════════════════════════════════════
{
  const ws = wb.addWorksheet("Socializacion");
  ws.columns = [{ width: 28 }, { width: 68 }];
  printSetup(ws, false);

  titleBlock(ws, "Guia de socializacion", `${projectInfo.company} | Caso practico de automatizacion`, 2);

  const headerRow = ws.addRow(["PUNTO CLAVE", "DETALLE PARA PRESENTAR"]);
  styleHeader(headerRow, C.medBlue);
  ws.views = [{ state: "frozen", xSplit: 0, ySplit: headerRow.number }];

  const rows = [
    ["Que se hizo",           "Se automatizaron los modulos de mayor visibilidad del e-commerce y el flujo critico de creacion de cuenta."],
    ["Herramienta elegida",   "Playwright con JavaScript. Elegido por su estabilidad ante carga asincrona, caracteristica de sitios WooCommerce."],
    ["Cobertura lograda",     "6 de 7 escenarios automatizados: catalogos (Zapatos, Bolsos, Outlet, Bonos), PQRS y registro de usuario."],
    ["CP-07 no automatizado", "Requiere sesion activa previa. Documentado en Gherkin; queda como deuda tecnica de la siguiente iteracion."],
    ["Datos de prueba",       "Usuario y correo generados dinamicamente para no acumular registros sucios en produccion."],
    ["Riesgo principal",      "Sitio productivo. Cambios de estructura o slugs pueden romper selectores. Mitigacion: validaciones de presencia."],
    ["Siguientes pasos",      "Automatizar CP-07, agregar prueba de carrito, configurar pipeline CI para ejecucion automatica en cada merge."],
  ];

  let alt = false;
  for (const [punto, detalle] of rows) {
    const h = calcHeight([detalle], 26);
    const r = ws.addRow([punto, detalle]);
    styleData(r, alt, h);
    r.getCell(1).font = { bold: true, size: 10, name: "Calibri", color: { argb: C.darkBlue } };
    r.getCell(1).alignment = { vertical: "middle", wrapText: false };
    r.getCell(2).alignment = { vertical: "middle", wrapText: true };
    alt = !alt;
  }
}

// ──────────────────────────────────────────────
// GUARDAR
// ──────────────────────────────────────────────
await wb.xlsx.writeFile(outputFile);
console.log(outputFile);
