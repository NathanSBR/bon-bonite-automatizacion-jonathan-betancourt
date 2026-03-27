export function createAccountData() {
  const seed = Date.now().toString();
  const documentNumber = seed.slice(-10);

  return {
    documentNumber,
    firstName: "Jonathan",
    lastName: "Betancourt",
    updatedFirstName: "Jonathan QA",
    updatedLastName: `Betancourt ${seed.slice(-3)}`,
    email: `qa.bonbonite.${seed}@mailinator.com`,
    password: "PruebaSegura!2026",
    updatedPassword: "PruebaSegura!2027"
  };
}
