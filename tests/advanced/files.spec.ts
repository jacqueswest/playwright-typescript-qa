import fixtures = require("../../fixtures/test-fixtures");
import path = require("node:path");

const { test, expect } = fixtures;

test("should upload a file successfully", async ({ page }) => {
  await page.goto("https://the-internet.herokuapp.com/upload");

  const filePath = path.resolve(
    "test-data/upload-sample.txt"
  );

  await page.locator("#file-upload").setInputFiles(filePath);

  await page.getByRole("button", { name: "Upload" }).click();

  await expect(
    page.getByRole("heading", { name: "File Uploaded!" })
  ).toBeVisible();

  await expect(page.locator("#uploaded-files")).toHaveText(
    "upload-sample.txt"
  );
});

test("should download a file", async ({ page }, testInfo) => {
  await page.goto("https://the-internet.herokuapp.com/download");

  const downloadLink = page.getByRole("link", {
    name: "some-file.txt",
    exact: true,
  });

  await expect(downloadLink).toBeVisible();

  const downloadPromise = page.waitForEvent("download");

  await downloadLink.click();

  const download = await downloadPromise;

  expect(download.suggestedFilename()).toBe("some-file.txt");

  const downloadPath = testInfo.outputPath("some-file.txt");

  await download.saveAs(downloadPath);
});