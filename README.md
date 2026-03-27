<div align="center">
  <h1>Bon-bonite | Caso practico de automatizacion</h1>
  <p>
    Suite E2E construida con Playwright para validar la primera version del sitio
    <a href="https://www.bon-bonite.com">Bon-bonite</a> y generar el entregable solicitado en el challenge.
  </p>
  <p>
    <a href="https://playwright.dev/">
      <img src="https://img.shields.io/badge/Playwright-E2E-2EAD33?logo=playwright&logoColor=white" alt="Playwright">
    </a>
    <a href="https://nodejs.org/">
      <img src="https://img.shields.io/badge/Node.js-Ready-339933?logo=node.js&logoColor=white" alt="Node.js">
    </a>
    <a href="https://github.com/NathanSBR/bon-bonite-automatizacion-jonathan-betancourt">
      <img src="https://img.shields.io/badge/Repositorio-GitHub-181717?logo=github&logoColor=white" alt="Repositorio GitHub">
    </a>
    <img src="https://img.shields.io/badge/Estado-6%20tests%20OK-1f6feb" alt="6 tests OK">
  </p>
</div>

## Vista rapida

> Proyecto base de automatizacion funcional sobre el sitio real de Bon-bonite, con documentacion del proceso de pruebas, escenarios Gherkin, suite automatizada y generacion del archivo `.xlsx` solicitado.

| Indicador | Valor |
|-----------|-------|
| Escenarios definidos | 7 |
| Escenarios automatizados | 6 |
| Escenario diferido a siguiente iteracion | 1 (`CP-07`) |
| Framework | Playwright |
| Entregable automatico | Excel `.xlsx` |

## Navegacion

- [Alcance del proyecto](#alcance-del-proyecto)
- [Cobertura funcional](#cobertura-funcional)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Artefactos principales](#artefactos-principales)
- [Puesta en marcha](#puesta-en-marcha)
- [Criterio de cobertura](#criterio-de-cobertura)

## Alcance del proyecto

Este repositorio cubre los entregables principales solicitados en la prueba practica:

- Alcance de pruebas y estrategia de ejecucion.
- Escenarios funcionales redactados en lenguaje Gherkin.
- Automatizacion de al menos cinco escenarios del sitio web.
- Generacion del archivo Excel requerido para la entrega.
- Material de apoyo para la sustentacion con el lider tecnico.

Recursos clave:

- Repositorio: [NathanSBR/bon-bonite-automatizacion-jonathan-betancourt](https://github.com/NathanSBR/bon-bonite-automatizacion-jonathan-betancourt)
- Sitio bajo prueba: [www.bon-bonite.com](https://www.bon-bonite.com)

## Cobertura funcional

| ID | Escenario | Estado | Evidencia |
|----|-----------|--------|-----------|
| CP-01 | Catalogo Zapatos | Automatizado | Suite Playwright |
| CP-02 | Catalogo Bolsos | Automatizado | Suite Playwright |
| CP-03 | Outlet | Automatizado | Suite Playwright |
| CP-04 | Bonos de regalo | Automatizado | Suite Playwright |
| CP-05 | Formulario PQRS | Automatizado | Suite Playwright |
| CP-06 | Registro de usuario | Automatizado | Suite Playwright |
| CP-07 | Edicion de datos del usuario | Documentado / siguiente iteracion | Plan de pruebas y sustentacion |

## Estructura del proyecto

```text
.
|-- docs/
|   |-- escenarios-bon-bonite.feature
|   |-- plan-pruebas.md
|   `-- socializacion.md
|-- scripts/
|   `-- generate-deliverable.js
|-- tests/
|   |-- bonbonite.spec.js
|   `-- support/
|-- deliverables/
|-- package.json
|-- playwright.config.js
`-- project-data.js
```

## Artefactos principales

| Artefacto | Descripcion |
|-----------|-------------|
| [docs/plan-pruebas.md](./docs/plan-pruebas.md) | Alcance, estrategia, riesgos y cobertura funcional |
| [docs/escenarios-bon-bonite.feature](./docs/escenarios-bon-bonite.feature) | 7 escenarios de negocio en formato Gherkin |
| [docs/socializacion.md](./docs/socializacion.md) | Guion de apoyo para la sustentacion |
| [tests/bonbonite.spec.js](./tests/bonbonite.spec.js) | Suite E2E automatizada |
| `playwright-report/index.html` | Reporte HTML generado despues de la ejecucion |
| `deliverables/PTP_Jonathan_Betancourt_26032026.xlsx` | Archivo Excel listo para entrega |

## Requisitos

- Node.js instalado
- Acceso a internet para ejecutar las pruebas contra el sitio real
- Chromium disponible para Playwright

## Puesta en marcha

### 1. Instalar dependencias

```bash
npm.cmd install
npx.cmd playwright install chromium
```

### 2. Ejecutar la suite en modo headless

```bash
npm.cmd test
```

### 3. Ejecutar la suite mostrando el navegador

```bash
npm.cmd run test:headed
```

### 4. Abrir el reporte HTML

```bash
npx.cmd playwright show-report
```

### 5. Generar el entregable Excel

```bash
npm.cmd run deliverable
```

## Criterio de cobertura

La automatizacion se priorizo sobre flujos con alto valor funcional y comportamiento estable sobre el entorno productivo. Con ese criterio, la suite cubre seis recorridos E2E operativos y deja `CP-07` especificado funcionalmente, con trazabilidad en Gherkin y en el plan de pruebas, para una siguiente iteracion de automatizacion.

Este enfoque permite presentar una base de pruebas confiable, demostrable y alineada con el minimo solicitado en la prueba tecnica.

- Cobertura funcional documentada para los siete escenarios definidos.
- Seis automatizaciones E2E ejecutables y verificadas.
- Un flujo identificado para ampliacion posterior de cobertura automatizada.

## Personalizacion de la URL del repo

Si cambias el remoto y quieres regenerar el Excel con otra URL:

```bash
set REPOSITORY_URL=https://github.com/usuario/repositorio
npm.cmd run deliverable
```
