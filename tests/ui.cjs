// Run after npm run build. This test creates an isolated database and starts its own server.
const { chromium } = require("playwright");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const assert = require("node:assert/strict");
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "havenbook-ui-"));
process.env.DB_FILE = path.join(temp, "db.json");
process.env.GOOGLE_CLIENT_ID = "";
process.env.PAYMENT_DEMO = "true";
const { randomBytes } = require("node:crypto");
const adminPassword = "Test1-" + randomBytes(16).toString("hex");
const readerPassword = "Test1-" + randomBytes(16).toString("hex");
const changedPassword = "Test1-" + randomBytes(16).toString("hex");
process.env.HAVENBOOK_DEMO_ADMIN_PASSWORD = adminPassword;
const { app } = require("../server/index.cjs");
(async () => {
  const server = app.listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  const base = "http://127.0.0.1:" + server.address().port;
  let browser;
  const errors = [];
  const checks = [];
  try {
    browser = await chromium.launch({
      headless: true,
      ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
        ? {
            executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
            args: [
              "--no-sandbox",
              "--disable-gpu",
              "--disable-dev-shm-usage",
              "--use-gl=angle",
              "--use-angle=swiftshader",
              "--enable-unsafe-swiftshader",
            ],
          }
        : {}),
    });
    const page = await browser.newPage({
      viewport: { width: 1440, height: 1000 },
    });
    page.setDefaultTimeout(10000);
    page.on("pageerror", (e) => {
      errors.push(e.message);
      console.error("BROWSER ERROR:", e.message);
    });
    // No third-party services are contacted. This also tests fallback covers.
    await page.route("https://**/*", (r) => r.abort());
    const results = path.join(__dirname, "../test-results");
    fs.mkdirSync(results, { recursive: true });
    async function check(name, fn) {
      await fn();
      checks.push(name);
      console.log("PASS", name);
    }
    await check("01 Desktop home and offline cover fallback", async () => {
      await page.goto(base);
      await page.getByRole("heading", { name: /Một trang sách/ }).waitFor();
      await page.locator(".book-card").first().waitFor();
      await page.screenshot({
        path: path.join(results, "home-desktop.png"),
        fullPage: true,
      });
    });
    await check("02 Search and category filtering", async () => {
      await page
        .getByRole("textbox", { name: "Tìm sách", exact: true })
        .fill("Clean Code");
      await page.getByRole("button", { name: "Tìm kiếm", exact: true }).click();
      await page
        .getByRole("link", { name: "Clean Code", exact: true })
        .waitFor();
      assert.equal(await page.locator(".book-card").count(), 1);
      await page.goto(base + "/books?category=1");
      await page.locator(".book-card").first().waitFor();
    });
    await check("03 Customer registration", async () => {
      await page.goto(base + "/register");
      await page.getByLabel("Họ và tên", { exact: true }).fill("Người Đọc UI");
      await page.getByLabel("Email", { exact: true }).fill("ui@example.test");
      await page.getByLabel("Mật khẩu", { exact: true }).fill(readerPassword);
      await page
        .getByLabel("Nhập lại mật khẩu", { exact: true })
        .fill(readerPassword);
      await page.getByRole("checkbox").check();
      await page
        .getByRole("button", { name: "Tạo tài khoản", exact: true })
        .click();
      await page.waitForURL(base + "/");
    });
    await check("04 Profile save and password change", async () => {
      await page.goto(base + "/account");
      await page
        .getByLabel("Số điện thoại", { exact: true })
        .fill("0900000002");
      await page
        .getByLabel("Địa chỉ giao hàng", { exact: true })
        .fill("123 Địa chỉ kiểm thử, Hà Nội");
      await page
        .getByRole("button", { name: "Lưu thay đổi", exact: true })
        .click();
      await page
        .getByRole("status")
        .filter({ hasText: "Đã lưu thông tin" })
        .waitFor();
      await page
        .getByLabel("Mật khẩu hiện tại", { exact: true })
        .fill(readerPassword);
      await page
        .getByLabel("Mật khẩu mới", { exact: true })
        .fill(changedPassword);
      await page
        .getByLabel("Xác nhận mật khẩu mới", { exact: true })
        .fill(changedPassword);
      await page.getByRole("button", { name: "Cập nhật mật khẩu" }).click();
      await page
        .getByRole("status")
        .filter({ hasText: "Đã đổi mật khẩu" })
        .waitFor();
    });
    await check("05 Add, update quantity and apply coupon", async () => {
      await page.goto(base + "/books/1");
      await page
        .getByRole("button", { name: "Thêm vào giỏ", exact: true })
        .click();
      await page
        .getByRole("status")
        .filter({ hasText: "Đã thêm sách" })
        .waitFor();
      await page.goto(base + "/cart");
      await page.getByRole("button", { name: "Tăng số lượng" }).click();
      await page.locator(".quantity span").filter({ hasText: "2" }).waitFor();
      await page.getByLabel("Bạn có mã ưu đãi?").fill("HAVEN10");
      await page.getByRole("button", { name: "Áp dụng", exact: true }).click();
      await page
        .locator(".totals .green")
        .filter({ hasText: "HAVEN10" })
        .waitFor();
      await page.screenshot({
        path: path.join(results, "cart-desktop.png"),
        fullPage: true,
      });
    });
    await check("06 Checkout preserves discount and COD success", async () => {
      const total = await page.locator(".totals .total strong").textContent();
      await page.getByRole("link", { name: "Tiến hành đặt hàng" }).click();
      await page.locator(".totals .total strong").waitFor();
      assert.equal(
        await page.locator(".totals .total strong").textContent(),
        total,
      );
      await page.getByRole("button", { name: "Xác nhận đặt hàng" }).click();
      await page
        .getByRole("heading", { name: "Đặt hàng thành công!", exact: true })
        .waitFor();
      await page.screenshot({
        path: path.join(results, "order-desktop.png"),
        fullPage: true,
      });
    });
    await check("07 Customer cancellation dialog", async () => {
      await page
        .getByRole("button", { name: "Hủy đơn hàng", exact: true })
        .click();
      await page.getByLabel("Lý do hủy").fill("Tôi muốn đổi sách");
      await page
        .getByRole("button", { name: "Xác nhận hủy", exact: true })
        .click();
      await page
        .locator(".order-title .badge")
        .filter({ hasText: "Đã hủy" })
        .waitFor();
    });
    await check(
      "08 Card simulation failure then successful retry",
      async () => {
        await page.goto(base + "/books/2");
        await page
          .getByRole("button", { name: "Thêm vào giỏ", exact: true })
          .click();
        await page
          .getByRole("status")
          .filter({ hasText: "Đã thêm sách" })
          .waitFor();
        await page.goto(base + "/checkout");
        await page.getByRole("radio", { name: /Thẻ tín dụng/ }).check();
        await page
          .getByRole("button", { name: "Đặt hàng & thanh toán thử" })
          .click();
        await page.getByRole("button", { name: "Mô phỏng thất bại" }).click();
        await page
          .getByRole("alert")
          .filter({ hasText: "Giao dịch thử nghiệm thất bại" })
          .waitFor();
        await page.getByRole("button", { name: "Mô phỏng thành công" }).click();
        await page
          .getByText("Đã thanh toán thử nghiệm", { exact: true })
          .waitFor();
      },
    );
    await check(
      "09 Order list and responsive customer pages at 390px",
      async () => {
        await page.setViewportSize({ width: 390, height: 844 });
        for (const url of [
          "/",
          "/books",
          "/books/1",
          "/categories",
          "/offers",
          "/account",
          "/orders",
        ]) {
          await page.goto(base + url);
          await page.locator("h1").first().waitFor();
          await page.waitForTimeout(150);
          assert.ok(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth + 1,
            ),
            "Overflow on " + url,
          );
        }
        await page.goto(base);
        await page.getByRole("heading", { name: /Một trang sách/ }).waitFor();
        await page.waitForTimeout(300);
        await page.screenshot({
          path: path.join(results, "home-mobile.png"),
          fullPage: true,
        });
      },
    );
    await check("10 Mobile logout and admin login", async () => {
      await page.getByRole("button", { name: "Mở menu", exact: true }).click();
      await page
        .getByRole("button", { name: "Đăng xuất", exact: true })
        .click();
      await page.goto(base + "/login");
      await page
        .getByLabel("Email", { exact: true })
        .fill("admin@havenbook.test");
      await page.getByLabel("Mật khẩu", { exact: true }).fill(adminPassword);
      await page
        .getByRole("button", { name: "Đăng nhập", exact: true })
        .click();
      await page.waitForURL(base + "/admin");
      await page
        .getByRole("heading", { name: "Chào bạn, quản trị viên." })
        .waitFor();
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      );
    });
    await check("11 Admin dashboard and catalog page", async () => {
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.screenshot({
        path: path.join(results, "admin-desktop.png"),
        fullPage: true,
      });
      await page.goto(base + "/admin/books");
      await page
        .getByRole("button", { name: "Thêm sách", exact: true })
        .waitFor();
    });
    await check("12 Admin book create and edit", async () => {
      await page
        .getByRole("button", { name: "Thêm sách", exact: true })
        .click();
      await page
        .getByLabel("Tên sách", { exact: true })
        .fill("Sách UI thử nghiệm");
      await page.getByLabel("Tác giả", { exact: true }).fill("Tác giả UI");
      await page
        .getByRole("button", { name: "Lưu thay đổi", exact: true })
        .click();
      await page
        .getByRole("status")
        .filter({ hasText: "Đã lưu thay đổi" })
        .waitFor();
      await page
        .getByRole("textbox", { name: "Tìm trong bảng" })
        .fill("Sách UI thử nghiệm");
      await page
        .getByRole("button", { name: "Sửa Sách UI thử nghiệm", exact: true })
        .click();
      await page.getByLabel("Giá bán (VND)").fill("99000");
      await page
        .getByRole("button", { name: "Lưu thay đổi", exact: true })
        .click();
      await page
        .getByRole("status")
        .filter({ hasText: "Đã lưu thay đổi" })
        .waitFor();
      await page.locator("td").filter({ hasText: "99.000" }).waitFor();
    });
    await check("13 Admin order confirmation", async () => {
      await page.goto(base + "/admin/orders");
      const row = page
        .locator("tr")
        .filter({ hasText: "Chờ xác nhận" })
        .first();
      await row.getByRole("button", { name: "Chi tiết" }).click();
      await page
        .getByRole("button", { name: "Đã xác nhận", exact: true })
        .click();
      await page
        .getByRole("status")
        .filter({ hasText: "Đã cập nhật đơn hàng" })
        .waitFor();
    });
    await check("14 Admin pages and mobile overflow check", async () => {
      await page.setViewportSize({ width: 390, height: 844 });
      for (const url of [
        "/admin/books",
        "/admin/categories",
        "/admin/orders",
        "/admin/users",
        "/admin/coupons",
      ]) {
        await page.goto(base + url);
        await page.locator("h1").waitFor();
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          "Admin overflow on " + url,
        );
      }
    });
    assert.deepEqual(errors, [], "Browser runtime exceptions");
    fs.writeFileSync(
      path.join(results, "ui-results.json"),
      JSON.stringify(
        {
          passed: checks.length,
          failed: 0,
          checks,
          browserErrors: errors,
          google: "Not executed: missing Client ID",
          payment: "Local simulation only",
        },
        null,
        2,
      ),
    );
    console.log(`${checks.length} UI scenarios passed; no browser exceptions.`);
  } finally {
    if (browser) await browser.close();
    await new Promise((r) => server.close(r));
    fs.rmSync(temp, { recursive: true, force: true });
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
