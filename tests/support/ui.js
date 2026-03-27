export async function dismissOptionalUi(page) {
  const selectors = [
    "#cookiescript_accept",
    "button:has-text('Aceptar')",
    "button:has-text('Acepto')",
    "button:has-text('Aceptar todas')",
    "button:has-text('Aceptar todo')",
    "button[aria-label='Close']",
    ".pum-close",
    ".mfp-close"
  ];

  for (const selector of selectors) {
    const locator = page.locator(selector).first();

    try {
      if (await locator.isVisible({ timeout: 1_000 })) {
        await locator.click({ timeout: 1_000 });
        await page.waitForTimeout(250);
      }
    } catch {
      // Optional overlays vary by page and campaign.
    }
  }
}

export async function fillFirstAvailable(page, selectors, value) {
  for (const selector of selectors) {
    const locator = page.locator(selector).first();

    try {
      if (await locator.isVisible({ timeout: 2_000 })) {
        await locator.fill(String(value));
        return selector;
      }
    } catch {
      // Try the next selector.
    }
  }

  throw new Error(`No se encontro un campo visible para: ${selectors.join(", ")}`);
}

export async function clickFirstAvailable(page, selectors) {
  for (const selector of selectors) {
    const locator = page.locator(selector).first();

    try {
      if (await locator.isVisible({ timeout: 2_000 })) {
        await locator.click();
        return selector;
      }
    } catch {
      // Try the next selector.
    }
  }

  throw new Error(`No se encontro un boton o enlace visible para: ${selectors.join(", ")}`);
}

export async function isAnyVisible(page, selectors) {
  for (const selector of selectors) {
    const locator = page.locator(selector).first();

    try {
      if (await locator.isVisible({ timeout: 1_000 })) {
        return true;
      }
    } catch {
      // Keep looking.
    }
  }

  return false;
}
