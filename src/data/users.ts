interface User {
  id: number;
  username: string;
  email: string;
  password: string;
  active: boolean;
}

const validUser: User = {
  id: 1,
  username: "qauser",
  email: "qauser@example.com",
  password: "Password123!",
  active: true
};

const invalidUser: User = {
  id: 2,
  username: "ab",
  email: "invalid-email",
  password: "123",
  active: false
};

export = { validUser, invalidUser };