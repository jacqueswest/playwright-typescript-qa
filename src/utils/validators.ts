function validateUsername(username: string): boolean {
  return username.trim().length >= 3;
}

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePassword(password: string): boolean {
  return password.length >= 8;
}

function validateAge(age: number): boolean {
  return age >= 18;
}

export = { validateUsername, validateEmail, validatePassword, validateAge };
