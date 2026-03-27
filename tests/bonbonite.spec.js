import { expect, test } from "@playwright/test";

import { modulesUnderTest } from "../project-data.js";
import { createAccountData } from "./support/account-data.js";
import {
  clickFirstAvailable,
  dismissOptionalUi,
  fillFirstAvailable,
  isAnyVisible
} from "./support/ui.js";

const catalogModules = modulesUnderTest.filter(
  (module) => module.validationType === "catalog"
);

for (const module of catalogModules) {
  test(`${module.id} - ${module.name} muestra productos publicados`, async ({ page }) => {
    await page.goto(module.path, { waitUntil: "domcontentloaded" });
    await dismissOptionalUi(page);

    await expect(page).toHaveURL(new RegExp(module.path.replaceAll("/", "\\/")));
    await expect(page.getByText(/Resultados|resultado/i).first()).toBeVisible();
    await expect(page.getByRole("heading", { level: 4 }).first()).toBeVisible();
  });
}

test("CP-05 - PQRS muestra el formulario de contacto", async ({ page }) => {
  await page.goto("/pqrs/", { waitUntil: "domcontentloaded" });
  await dismissOptionalUi(page);

  await expect(page).toHaveURL(/\/pqrs\/?$/);
  await expect(page.getByRole("heading", { name: /Solicitud de PQRS/i })).toBeVisible();
  await expect(page.getByRole("textbox", { name: /Nombre completo del cliente/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /CREAR PQRS/i })).toBeVisible();
});

test.describe("Mi cuenta", () => {
  test.describe.configure({ mode: "serial" });

  const account = createAccountData();

  test("CP-06 - registro exitoso de usuario", async ({ page }) => {
    await page.goto("/mi-cuenta/", { waitUntil: "domcontentloaded" });
    await dismissOptionalUi(page);
    await openRegistrationForm(page);

    await fillFirstAvailable(page, ["#reg_username", "input[name='username']"], account.documentNumber);
    await fillFirstAvailable(page, ["#first_name", "input[name='first_name']"], account.firstName);
    await fillFirstAvailable(page, ["#last_name", "input[name='last_name']"], account.lastName);
    await fillFirstAvailable(page, ["#reg_email", "input[name='email']"], account.email);
    await fillFirstAvailable(page, ["#reg_password"], account.password);
    await fillFirstAvailable(page, ["#reg_password2", "input[name='password2']"], account.password);
    await page.locator("#privacy_policy_reg").check();

    await Promise.all([
      page.waitForLoadState("networkidle").catch(() => {}),
      clickFirstAvailable(page, [
        "button[name='register']",
        "input[name='register']",
        "button:has-text('Registrarse')",
        "button:has-text('Crear cuenta')"
      ])
    ]);

    await dismissOptionalUi(page);
    await page.waitForLoadState("networkidle").catch(() => {});

    await expect
      .poll(async () => isAuthenticated(page), {
        message: "El usuario debio quedar autenticado luego de registrarse."
      })
      .toBe(true);
  });
});

async function openRegistrationForm(page) {
  if (await isAnyVisible(page, ["#reg_username", "#reg_email", "#reg_password"])) {
    return;
  }

  await clickFirstAvailable(page, [
    "#show_register",
    "button:has-text('Registrarse')",
    "button:has-text('Crear cuenta')"
  ]);

  await expect(
    page.locator("#reg_username, #reg_email, #reg_password").first()
  ).toBeVisible();
}

async function ensureLoggedIn(page, account) {
  if (await isAuthenticated(page)) {
    return;
  }

  await page.goto("/mi-cuenta/", { waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle").catch(() => {});
  await dismissOptionalUi(page);

  if (await isAuthenticated(page)) {
    return;
  }

  await fillFirstAvailable(page, ["#username", "input[name='username']"], account.documentNumber);
  await fillFirstAvailable(page, ["#password", "input[name='password']"], account.password);

  await Promise.all([
    page.waitForLoadState("networkidle").catch(() => {}),
    clickFirstAvailable(page, [
      "button[name='login']",
      "input[name='login']",
      "button:has-text('Iniciar')",
      "button:has-text('Ingresar')"
    ])
  ]);

  await dismissOptionalUi(page);

  await expect
    .poll(async () => isAuthenticated(page), {
      message: "El usuario debio quedar autenticado luego del registro o inicio de sesion."
    })
    .toBe(true);
}

async function isAuthenticated(page) {
  if (
    await isAnyVisible(page, [
      ".woocommerce-MyAccount-navigation",
      "a[href*='customer-logout']",
      "a[href*='/mi-cuenta/edit-account/']",
      "a[href*='/mi-cuenta/orders/']"
    ])
  ) {
    return true;
  }

  try {
    return await page.getByRole("heading", { name: /Hola,/i }).first().isVisible({
      timeout: 1_000
    });
  } catch {
    return false;
  }
}
