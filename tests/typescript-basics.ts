import users = require("../src/data/users");

const { validUser, invalidUser } = users;

import validators = require("../src/utils/validators");

const { validateUsername, validateEmail, validatePassword, validateAge } = validators;

async function runChecks(): Promise<void> {

  console.log("Checking valid user...");

  console.log("Username:", validateUsername(validUser.username));
  console.log("Email:", validateEmail(validUser.email));
  console.log("Password:", validatePassword(validUser.password));

  console.log("\nChecking invalid user...");

  console.log("Username:", validateUsername(invalidUser.username));
  console.log("Email:", validateEmail(invalidUser.email));
  console.log("Password:", validatePassword(invalidUser.password));

  console.log("\nChecking age...");

  console.log("Age 25:", validateAge(25));
  console.log("Age 16:", validateAge(16));
}

runChecks();