# Bon-bonite - Caso practico de automatizacion

Proyecto base de automatizacion para el sitio [Bon-bonite](https://www.bon-bonite.com), construido con Playwright y enfocado en los modulos priorizados del caso practico.

## Contenido

- `docs/plan-pruebas.md`: alcance y estrategia.
- `docs/escenarios-bon-bonite.feature`: 7 escenarios en lenguaje Gherkin.
- `tests/bonbonite.spec.js`: automatizacion de los escenarios priorizados.
- `scripts/generate-deliverable.js`: genera el archivo `.xlsx` solicitado.

## Requisitos

- Node.js instalado.
- Acceso a internet para ejecutar las pruebas contra el sitio real.

## Instalacion

```bash
npm.cmd install
npx playwright install chromium
```

## Ejecucion

```bash
npm.cmd test
```

## Generacion del entregable

```bash
npm.cmd run deliverable
```

El archivo se crea en `deliverables/` con la estructura `PTP_<nombre>_<apellido>_<fecha>.xlsx`.

## Repositorio remoto

Repositorio publicado:

```bash
[https://github.com/NathanSBR/bon-bonite-automatizacion-jonathan-betancourt](https://github.com/NathanSBR/bon-bonite-automatizacion-jonathan-betancourt)
```

Si en el futuro cambias el remoto, puedes sobrescribir la URL antes de regenerar el entregable:

```bash
set REPOSITORY_URL=https://github.com/usuario/repositorio
npm.cmd run deliverable
```
