# Plan de pruebas – Bon-bonite

## Objetivo

Construir una primera capa de automatizacion para el sitio de Bon-bonite enfocandome en los modulos mas visitados y en el flujo de creacion de cuenta. La idea es tener algo ejecutable y mantenible desde el principio, no solo una lista de pruebas manuales.

## Alcance

### Lo que entra

- Catalogos principales: Zapatos, Bolsos, Outlet y Bonos de regalo. Para cada uno verifico que la pagina cargue y muestre productos.
- Formulario PQRS: que exista y tenga los campos esperados.
- Registro de cuenta nueva: llenado del formulario con datos validos, envio y verificacion de sesion activa.
- Edicion de datos del usuario registrado: documentado en Gherkin; la automatizacion queda para la siguiente iteracion porque requiere encadenar login + edicion correctamente.

### Lo que NO entra

- Checkout ni pasarela de pagos. Bon-bonite usa pasarela externa y crear ordenes reales en produccion no es viable en automatizacion.
- Integraciones del backoffice de WooCommerce.
- Confirmacion de correos de salida (no hay acceso al servidor de correo).
- Pruebas de rendimiento, carga ni accesibilidad detallada.

## Estrategia

Prueba funcional end-to-end directamente sobre el sitio publico. Use caja negra porque lo que le interesa al negocio es que el flujo del usuario final funcione, no los detalles internos del CMS.

Herramienta: **Playwright** con JavaScript. Lo preferi sobre Selenium porque el manejo automatico de waits reduce la inestabilidad tipica de sitios con carga asincrona como WooCommerce.

Los datos de prueba (usuario, correo, documento) se generan en tiempo de ejecucion para no acumular registros sucios en produccion.

Las evidencias se generan automaticamente: reporte HTML de Playwright, capturas de pantalla y traces solo cuando hay fallo.

## Riesgos identificados

- **Popups y banners de marketing.** El sitio muestra overlays al entrar. Los controle con un helper que los cierra si aparecen sin interrumpir el flujo de la prueba.
- **Contenido variable en produccion.** Los catalogos pueden cambiar precio, stock o visibilidad. Por eso las validaciones son de presencia, no de datos especificos.
- **CP-07 en ejecucion manual controlada.** El challenge pide automatizar por lo menos cinco escenarios. Se automatizaron seis y `CP-07` queda definido dentro del alcance, pero reservado para ejecucion manual por la inestabilidad actual del flujo de edicion en produccion.

## Casos cubiertos

| ID    | Modulo                         | Automatizado |
|-------|--------------------------------|:------------:|
| CP-01 | Catalogo Zapatos               | Si           |
| CP-02 | Catalogo Bolsos                | Si           |
| CP-03 | Outlet                         | Si           |
| CP-04 | Bonos de regalo                | Si           |
| CP-05 | Formulario PQRS                | Si           |
| CP-06 | Registro de usuario            | Si           |
| CP-07 | Edicion de datos del usuario   | No (pendiente) |

## Resultado esperado

Al ejecutar `npm test`, los casos CP-01 a CP-06 deben pasar. `CP-07` queda documentado en Gherkin y en el Excel como caso cubierto funcionalmente, pero no automatizado en esta iteracion porque la entrega ya cumple el minimo exigido por el challenge.
