type Page = import("@playwright/test").Page;

class InventoryPage {
  constructor(private readonly page: Page) {}

  get products() {
    return this.page.locator(".inventory_item");
  }

  get cartBadge() {
    return this.page.getByTestId("shopping-cart-badge");
  }

  get addToCartButton() {
    return this.page.getByTestId("add-to-cart-sauce-labs-backpack");
  }

  async addBackpackToCart(): Promise<void> {
    await this.addToCartButton.click();
  }

  async openCart(): Promise<void> {
    await this.page.locator(".shopping_cart_link").click();
  }

  get inventoryContainer() {
    return this.page.getByTestId("inventory-container");
  }

  async sortProducts({ direction }: { direction: string }): Promise<void> {
    await this.page.getByTestId("product-sort-container").selectOption(direction);
  }

  async getProductPrices(): Promise<number[]> {
    const prices = await this.page.locator(".inventory_item_price").allTextContents();
    return prices.map(price => Number(price.replace("$", "")));
  }

  async logout(): Promise<void> {
    await this.page.locator("#react-burger-menu-btn").click();
    await this.page.getByTestId("logout-sidebar-link").click();
  }
}

export = { InventoryPage };