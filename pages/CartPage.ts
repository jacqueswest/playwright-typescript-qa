type Page = import("@playwright/test").Page;

class CartPage {
  constructor(private readonly page: Page) {}

  get backpack() {
    return this.page.getByText("Sauce Labs Backpack", {
      exact: true,
    });
  }

  async removeBackpack(): Promise<void> {
    await this.page
      .getByTestId("remove-sauce-labs-backpack")
      .click();
  }
}

export = { CartPage };