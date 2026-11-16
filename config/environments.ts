const environments = {
  dev: "https://www.saucedemo.com",
  qa: "https://www.saucedemo.com",
  uat: "https://www.saucedemo.com",
};

function getBaseUrl(): string {
  const env = process.env.TEST_ENV || "qa";

  if (!(env in environments)) {
    throw new Error(`Unknown environment: ${env}`);
  }

  return environments[env as keyof typeof environments];
}

export = { getBaseUrl };