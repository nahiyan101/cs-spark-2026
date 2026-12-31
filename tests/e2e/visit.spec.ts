import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function loginAs(page: Page, email: string) {
  await page.goto("/login");
  await page.getByRole("button", { name: email }).click();
  await page.waitForURL(/\/(patient|doctor|admin)$/);
}

/** No serious accessibility problem, and nothing wider than the screen. */
async function checkPage(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((item) => `${item.id}: ${item.nodes[0].html}`)).toEqual([]);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
}

const tap = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).click();

test("patient and doctor complete a visit on one phone", async ({ page }, info) => {
  const shot = (name: string) => page.screenshot({ path: info.outputPath(`${name}.png`), fullPage: true });
  await loginAs(page, "patient@demo.test");
  await checkPage(page);
  await shot("1-patient");

  await page.getByRole("link", { name: "নতুন সমস্যা জানান" }).click();
  await expect(page.getByRole("heading", { name: "কোথায় সমস্যা?" })).toBeVisible();
  await expect(page.getByRole("button", { name: "পরে" })).toBeDisabled();
  await tap(page, "পেট");
  await checkPage(page);
  await shot("2-body");
  await page.getByRole("button", { name: "পরে" }).click();
  await tap(page, "জ্বর");
  await page.getByRole("button", { name: "পরে" }).click();
  await tap(page, "আজ থেকে");
  await page.getByRole("button", { name: "পরে" }).click();
  await tap(page, "বেশি");
  await page.getByRole("button", { name: "পরে" }).click();
  await tap(page, "এগুলোর কোনোটাই নেই");
  await tap(page, "ওষুধে অ্যালার্জি");
  await expect(page.getByRole("button", { name: "এগুলোর কোনোটাই নেই" })).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "পরে" }).click();
  await expect(page.getByText("বেশি (৪-এর মধ্যে ৩)")).toBeVisible();
  await page.getByRole("button", { name: "তৈরি" }).click();

  await expect(page.getByText("ফোনটা ডাক্তারকে দিন")).toBeVisible();
  await checkPage(page);
  await shot("3-visit");
  await page.getByRole("link", { name: "ডাক্তারের পর্দা খুলুন" }).click();

  await page.getByRole("button", { name: "রাতে ঘুম হয়?" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await shot("4-question");
  await page.getByRole("dialog").getByRole("button", { name: "না", exact: true }).click();
  await expect(page.getByRole("button", { name: /রাতে ঘুম হয়\?.*না/ })).toBeVisible();

  // The doctor's own question joins the list after approval, and the patient can answer it.
  await page.getByLabel("নিজের প্রশ্ন লিখুন").fill("সিঁড়ি দিয়ে উঠলে শ্বাসকষ্ট হয়?");
  await page.getByRole("button", { name: "সহজ করুন" }).first().click();
  await page.getByRole("button", { name: "প্রশ্নটা যোগ করুন" }).click({ timeout: 20_000 });
  await page.getByRole("button", { name: /সিঁড়ি/ }).first().click();
  await page.getByRole("dialog").getByRole("button", { name: "হ্যাঁ", exact: true }).click();
  await expect(page.getByRole("button", { name: /সিঁড়ি.*হ্যাঁ/ }).first()).toBeVisible();

  await page.getByLabel("ওষুধের নাম").fill("নমুনা ওষুধ");
  await page.getByRole("checkbox", { name: "সকাল" }).check();
  await page.getByRole("checkbox", { name: "রাত" }).check();
  await page.getByRole("button", { name: "ওষুধ যোগ করুন" }).click();
  await expect(page.getByText("এখনো যাচাই হয়নি")).toBeVisible();
  await page.getByRole("button", { name: "বিশ্রাম নিন" }).click();
  await expect(page.getByRole("button", { name: "বিশ্রাম নিন" })).toHaveAttribute("aria-pressed", "true");

  await tap(page, "৭ দিন পর");
  await expect(page.getByRole("button", { name: "৭ দিন পর" })).toHaveAttribute("aria-pressed", "true");

  // The patient sees the doctor's own advice only after the doctor approves it.
  await page.getByLabel("নিজের ভাষায় পরামর্শ লিখুন").fill("৩ দিন ভারী কিছু তুলবেন না");
  await page.getByRole("button", { name: "সহজ করুন" }).last().click();
  await expect(page.getByText("আপনার লেখার সাথে মিলিয়ে দেখুন")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText("রোগী এই পরামর্শ দেখছেন")).toBeHidden();
  await checkPage(page);
  await shot("5-draft");
  await page.getByRole("button", { name: "রোগীকে দেখান" }).click();
  await expect(page.getByText("রোগী এই পরামর্শ দেখছেন")).toBeVisible();
  await checkPage(page);
  await shot("5-doctor");

  // A wrong answer is shown to the doctor. A correct one clears it.
  await page.getByRole("link", { name: "রোগীকে দিয়ে যাচাই করান" }).click();
  await tap(page, "সকাল");
  await tap(page, "খাওয়ার পরে");
  await page.getByRole("button", { name: "দেখুন ঠিক হলো কিনা" }).click();
  await expect(page.getByText("ঠিক হয়নি")).toBeInViewport();
  await checkPage(page);
  await shot("6-wrong");
  await page.getByRole("link", { name: "ফিরে যান" }).click();
  await expect(page.getByText("❌ রোগী বোঝেননি, আবার বোঝান")).toBeVisible();
  await page.getByRole("link", { name: "রোগীকে দিয়ে যাচাই করান" }).click();
  await tap(page, "সকাল");
  await tap(page, "রাত");
  await tap(page, "খাওয়ার পরে");
  await page.getByRole("button", { name: "দেখুন ঠিক হলো কিনা" }).click();
  await expect(page.getByText("ঠিক বলেছেন!")).toBeVisible();
  await tap(page, "পরে ➡️");
  await page.getByRole("link", { name: "শেষ" }).click();
  await expect(page.getByText("✅ রোগী বুঝেছেন", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "ভিজিট শেষ করুন" }).click();
  await expect(page.getByRole("heading", { name: "ভিজিট শেষ" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "নমুনা ওষুধ" })).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: "ভারী" })).toBeVisible();
  await expect(page.getByText("আর ৭ দিন")).toBeVisible();
  await checkPage(page);
  await shot("7-done");

  await page.goto("/patient");
  await expect(page.getByText("আবার ডাক্তারের কাছে যাবেন")).toBeVisible();
  const dose = page.getByRole("button", { name: /নমুনা ওষুধ/ }).first();
  await dose.click();
  await expect(dose).toHaveAttribute("aria-pressed", "true");
  await checkPage(page);
  await shot("8-today");

  await page.getByRole("link", { name: "জরুরি কার্ড" }).click();
  await expect(page.getByRole("heading", { name: "আমি কানে শুনি না" })).toBeVisible();
  await expect(page.getByText("ওষুধে অ্যালার্জি")).toBeVisible();
  await expect(page.getByText("নমুনা ওষুধ").first()).toBeVisible();
  await tap(page, "O+");
  await expect(page.getByRole("definition").filter({ hasText: "O+" })).toBeVisible();
  await checkPage(page);
  await shot("9-card");
  await page.getByRole("button", { name: /অ্যাম্বুলেন্স ডাকুন/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await checkPage(page);
  await page.screenshot({ path: info.outputPath("10-phrase.png") });
});

test("patient shows ready and own messages in large text", async ({ page }, info) => {
  await loginAs(page, "patient@demo.test");
  await page.getByRole("link", { name: "ডাক্তারকে বলুন" }).click();
  await tap(page, "কত খরচ হবে?");
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "কত খরচ হবে?" })).toBeVisible();
  await dialog.getByRole("button", { name: "ফোন বলে দিক" }).click();
  await expect(dialog.getByRole("status")).not.toBeEmpty();
  await checkPage(page);
  await dialog.getByRole("button", { name: "বন্ধ করুন" }).click();
  await checkPage(page);
  await page.screenshot({ path: info.outputPath("11-talk.png"), fullPage: true });
  await page.getByLabel("নিজে লিখুন").fill("আমার রাতে খুব মাথা ঘোরে, আর সকালে উঠতে পারি না। এটা কি ওষুধের জন্য হচ্ছে?");
  await page.getByRole("button", { name: "বড় করে দেখান" }).click();
  await expect(dialog.getByRole("heading")).toContainText("মাথা ঘোরে");
  await checkPage(page);
  await page.screenshot({ path: info.outputPath("12-own.png") });
});

test("doctor opens a visit with the demo code", async ({ page }) => {
  await loginAs(page, "doctor@demo.test");
  await page.getByLabel(/৬ অক্ষরের কোড/).fill("wrong1");
  await page.getByRole("button", { name: "ভিজিট খুলুন" }).click();
  await expect(page.getByText("কোনো খোলা ভিজিট নেই")).toBeVisible();
  await page.getByLabel(/৬ অক্ষরের কোড/).fill("demo24");
  await page.getByRole("button", { name: "ভিজিট খুলুন" }).click();
  await expect(page.getByText("ওষুধে অ্যালার্জি")).toBeVisible();
  await expect(page.getByText("৪ বারের মধ্যে ৩ বার খেয়েছেন")).toBeVisible();
});

test("admin hides and shows a picture, but cannot open visits", async ({ page }) => {
  await loginAs(page, "admin@demo.test");
  await expect(page.getByText("মোট ভিজিট")).toBeVisible();
  await checkPage(page);
  await page.getByRole("button", { name: "জ্বর: লুকান" }).click();
  await expect(page.getByText("জ্বর (লুকানো)")).toBeVisible();
  await page.getByRole("button", { name: "জ্বর: দেখান" }).click();
  await expect(page.getByRole("button", { name: "জ্বর: লুকান" })).toBeVisible();
  await page.goto("/visits/demo-visit-done");
  await expect(page.getByText("এই পাতাটা নেই")).toBeVisible();
});

test("private pages need a login, and roles stay separate", async ({ page }) => {
  for (const path of ["/patient", "/patient/card", "/patient/talk", "/doctor", "/admin", "/visits/demo-visit-done"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/login$/);
  }
  await loginAs(page, "patient@demo.test");
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/patient$/);
});

test("a new patient can register", async ({ page }, info) => {
  await page.goto("/register");
  await page.getByLabel("নাম").fill("কাল্পনিক রোগী");
  await page.getByLabel("ইমেইল").fill(`new-${info.project.name}@demo.test`);
  await page.getByLabel(/পাসওয়ার্ড/).fill("password1");
  await page.getByRole("button", { name: "অ্যাকাউন্ট খুলুন" }).click();
  await expect(page.getByText("এখনো কোনো ভিজিট নেই।")).toBeVisible();
});

test("public pages are accessible", async ({ page }) => {
  for (const path of ["/", "/login", "/register", "/docs"]) {
    await page.goto(path);
    await checkPage(page);
  }
});
