# Puntos clave para socializar el proyecto

## Que hice y por que

Me enfoque en los modulos que recorre una clienta tipica antes de comprar: navegar los catalogos, revisar el outlet, ver bonos de regalo, contactar por PQRS y crear su cuenta. Son los flujos mas visibles y los que primero detectan problemas reales en produccion.

Elegi Playwright porque el sitio carga contenido de forma dinamica (es WooCommerce) y Playwright maneja mejor los waits en este tipo de CMS que alternativas como Selenium.

## Que automatice

- **CP-01 a CP-05**: validaciones de catalogo y formularios, todos pasan en la ejecucion.
- **CP-06**: registro completo con datos generados dinamicamente, funciona y deja el usuario autenticado.
- **CP-07**: esta documentado en Gherkin y considerado dentro del alcance, pero no automatizado en esta iteracion. La decision fue intencional: el challenge exige automatizar al menos cinco escenarios y ya quedan seis en verde sobre produccion.

## Lo que le diria al lider tecnico

1. **El sitio es productivo.** Si alguien cambia el slug de una categoria o la estructura del catalogo, la prueba falla. No es un bug del test, es un cambio de contrato. Hay que actualizar el selector o la ruta.
2. **Los popups son inestables.** Ya los controle, pero si el equipo de marketing agrega nuevos overlays hay que actualizar el helper de cierre.
3. **No hay ambiente de QA.** Todo corre contra produccion real, lo cual es un riesgo a mediano plazo que vale la pena revisar.
4. **CP-07 no esta fallando.** No se ejecuta en la suite automatica; queda como escenario definido y sustentado manualmente.

## Que sigue

- Automatizar CP-07 encadenando login + edicion de datos en un ambiente no productivo o controlado.
- Agregar prueba del carrito: agregar producto y verificar que el total es correcto.
- Integrar en un pipeline CI para que las pruebas corran automaticamente en cada merge.
