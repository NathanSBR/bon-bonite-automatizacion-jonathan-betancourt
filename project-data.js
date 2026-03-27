export const projectInfo = {
  company: "Bon-bonite",
  siteUrl: "https://www.bon-bonite.com",
  repositoryUrl:
    process.env.REPOSITORY_URL ??
    "https://github.com/NathanSBR/bon-bonite-automatizacion-jonathan-betancourt",
  testerFirstName: process.env.TESTER_FIRST_NAME ?? "Jonathan",
  testerLastName: process.env.TESTER_LAST_NAME ?? "Betancourt",
  testStartDate: process.env.TEST_START_DATE ?? "2026-03-26"
};

export const modulesUnderTest = [
  {
    id: "CP-01",
    name: "Zapatos",
    path: "/categoria-producto/zapatos-mujer/",
    heading: /Zapatos/i,
    automated: true,
    validationType: "catalog"
  },
  {
    id: "CP-02",
    name: "Bolsos",
    path: "/categoria-producto/bolsos-mujer/",
    heading: /Bolsos/i,
    automated: true,
    validationType: "catalog"
  },
  {
    id: "CP-03",
    name: "Outlet",
    path: "/categoria-producto/outlet/",
    heading: /Outlet/i,
    automated: true,
    validationType: "catalog"
  },
  {
    id: "CP-04",
    name: "Bonos de regalo",
    path: "/categoria-producto/bonos-de-regalo/",
    heading: /Bonos? de regalo/i,
    automated: true,
    validationType: "catalog"
  },
  {
    id: "CP-05",
    name: "PQRS",
    path: "/pqrs/",
    heading: /PQRS/i,
    automated: true,
    validationType: "form"
  },
  {
    id: "CP-06",
    name: "Registro de usuario",
    path: "/mi-cuenta/",
    heading: /Mi cuenta/i,
    automated: true,
    validationType: "account-register"
  },
  {
    id: "CP-07",
    name: "Edicion de datos del usuario",
    path: "/mi-cuenta/edit-account/",
    heading: /Mi cuenta|Detalles de la cuenta/i,
    automated: false,
    validationType: "account-edit"
  }
];

export const gherkinScenarios = [
  {
    id: "CP-01",
    title: "Consultar el catalogo de zapatos",
    automated: true,
    steps: [
      "Dado que una clienta ingresa al sitio web de Bon-bonite",
      "Cuando navega al modulo Zapatos",
      "Entonces debe visualizar el catalogo de zapatos con al menos un producto disponible"
    ]
  },
  {
    id: "CP-02",
    title: "Consultar el catalogo de bolsos",
    automated: true,
    steps: [
      "Dado que una clienta ingresa al sitio web de Bon-bonite",
      "Cuando navega al modulo Bolsos",
      "Entonces debe visualizar el catalogo de bolsos con al menos un producto disponible"
    ]
  },
  {
    id: "CP-03",
    title: "Consultar productos del outlet",
    automated: true,
    steps: [
      "Dado que una clienta ingresa al sitio web de Bon-bonite",
      "Cuando navega al modulo Outlet",
      "Entonces debe visualizar productos publicados en la seccion Outlet"
    ]
  },
  {
    id: "CP-04",
    title: "Consultar bonos de regalo",
    automated: true,
    steps: [
      "Dado que una clienta ingresa al sitio web de Bon-bonite",
      "Cuando navega al modulo Bonos de regalo",
      "Entonces debe visualizar el catalogo de bonos de regalo"
    ]
  },
  {
    id: "CP-05",
    title: "Visualizar el formulario PQRS",
    automated: true,
    steps: [
      "Dado que una clienta necesita registrar una solicitud",
      "Cuando navega al modulo PQRS",
      "Entonces debe visualizar el formulario con campos para diligenciar la solicitud"
    ]
  },
  {
    id: "CP-06",
    title: "Registrar un nuevo usuario",
    automated: true,
    steps: [
      "Dado que una clienta aun no tiene cuenta en el sitio",
      "Cuando diligencia el formulario de registro con datos validos",
      "Entonces su cuenta debe quedar creada y disponible para iniciar sesion"
    ]
  },
  {
    id: "CP-07",
    title: "Actualizar los datos del usuario registrado",
    automated: false,
    steps: [
      "Dado que existe una clienta registrada en el sitio",
      "Cuando ingresa a Mi cuenta y actualiza sus datos personales",
      "Entonces el sistema debe guardar la informacion modificada"
    ]
  }
];
