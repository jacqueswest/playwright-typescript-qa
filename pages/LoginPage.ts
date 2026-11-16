type Page = import("@playwright/test").Page;

class LoginPage {
  constructor(private readonly page: Page) {}

  // Navigate to login page
  async navigate(): Promise<void> {
    await this.page.goto("/");
  }

  // Login using supplied credentials
  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.page.getByTestId("login-button").click();
  }

  // Login page elements
  get usernameInput() {
    return this.page.getByTestId("username");
  }

  get passwordInput() {
    return this.page.getByTestId("password");
  }

  get errorMessage() {
    return this.page.getByTestId("error");
  }

  // Verify page URL through the Page Object
  get currentPage() {
    return this.page;
  }
}

export = LoginPage;