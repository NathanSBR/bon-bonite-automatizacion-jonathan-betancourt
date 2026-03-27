Caracteristica: Validaciones funcionales prioritarias del sitio Bon-bonite

  Escenario: Consultar el catalogo de zapatos
    Dado que una clienta ingresa al sitio web de Bon-bonite
    Cuando navega al modulo Zapatos
    Entonces debe visualizar el catalogo de zapatos con al menos un producto disponible

  Escenario: Consultar el catalogo de bolsos
    Dado que una clienta ingresa al sitio web de Bon-bonite
    Cuando navega al modulo Bolsos
    Entonces debe visualizar el catalogo de bolsos con al menos un producto disponible

  Escenario: Consultar productos del outlet
    Dado que una clienta ingresa al sitio web de Bon-bonite
    Cuando navega al modulo Outlet
    Entonces debe visualizar productos publicados en la seccion Outlet

  Escenario: Consultar bonos de regalo
    Dado que una clienta ingresa al sitio web de Bon-bonite
    Cuando navega al modulo Bonos de regalo
    Entonces debe visualizar el catalogo de bonos de regalo

  Escenario: Visualizar el formulario PQRS
    Dado que una clienta necesita registrar una solicitud
    Cuando navega al modulo PQRS
    Entonces debe visualizar el formulario con campos para diligenciar la solicitud

  Escenario: Registrar un nuevo usuario
    Dado que una clienta aun no tiene cuenta en el sitio
    Cuando diligencia el formulario de registro con datos validos
    Entonces su cuenta debe quedar creada y disponible para iniciar sesion

  Escenario: Actualizar los datos del usuario registrado
    Dado que existe una clienta registrada en el sitio
    Cuando ingresa a Mi cuenta y actualiza sus datos personales
    Entonces el sistema debe guardar la informacion modificada
