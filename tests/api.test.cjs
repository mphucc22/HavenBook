// Integration tests use a separate temporary JSON database, never your working db.json.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "havenbook-test-"));
process.env.DB_FILE = path.join(temp, "db.json");
process.env.GOOGLE_CLIENT_ID = "";
process.env.PAYMENT_DEMO = "true";
const { randomBytes } = require("node:crypto");
const adminPassword = "Test1-" + randomBytes(16).toString("hex");
const readerPassword = "Test1-" + randomBytes(16).toString("hex");
const changedPassword = "Test1-" + randomBytes(16).toString("hex");
process.env.HAVENBOOK_DEMO_ADMIN_PASSWORD = adminPassword;
process.env.HAVENBOOK_DEMO_READER_PASSWORD = readerPassword;
const { app } = require("../server/index.cjs");
let server, base;
function client() {
  return {
    cookie: "",
    async call(url, method = "GET", body, headers = {}) {
      const r = await fetch(base + "/api" + url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "X-HavenBook-Client": "web",
          Cookie: this.cookie,
          ...headers,
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      });
      const cookies = r.headers.getSetCookie();
      for (const c of cookies)
        if (c.startsWith("hb_session=")) this.cookie = c.split(";")[0];
      return { status: r.status, body: await r.json() };
    },
  };
}
test("HavenBook API integration", async (t) => {
  server = app.listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  base = "http://127.0.0.1:" + server.address().port;
  const guest = client(),
    reader = client(),
    other = client(),
    admin = client();
  let bookId, couponId, order, stockBefore;
  const register = {
    name: "Bạn Đọc Kiểm Thử",
    email: "qa@example.test",
    password: readerPassword,
    agreed: true,
  };
  const shipping = {
    receiverName: "Bạn đọc kiểm thử",
    receiverPhone: "0900000001",
    shippingAddress: "Địa chỉ giả lập 123, Hà Nội",
    paymentMethod: "cod",
  };
  try {
    await t.test(
      "01 Catalog is public and contains the original 60 books",
      async () => {
        const r = await guest.call("/catalog");
        assert.equal(r.status, 200);
        assert.equal(r.body.books.length, 60);
        assert.equal(r.body.categories.length, 12);
      },
    );
    await t.test(
      "02 Anonymous requests cannot access account or admin",
      async () => {
        assert.equal((await guest.call("/auth/me")).status, 401);
        assert.equal((await guest.call("/admin/data")).status, 401);
        assert.equal((await guest.call("/cart")).status, 401);
      },
    );
    await t.test("03 Registration validates password and consent", async () => {
      assert.equal(
        (
          await guest.call("/auth/register", "POST", {
            ...register,
            password: "123",
          })
        ).status,
        400,
      );
      assert.equal(
        (
          await guest.call("/auth/register", "POST", {
            ...register,
            agreed: false,
          })
        ).status,
        400,
      );
      assert.equal(
        (
          await guest.call("/auth/register", "POST", {
            ...register,
            email: "not-email",
          })
        ).status,
        400,
      );
    });
    await t.test(
      "04 Registration stores a hash and exposes no password",
      async () => {
        const r = await reader.call("/auth/register", "POST", register);
        assert.equal(r.status, 201);
        assert.equal(r.body.passwordHash, undefined);
        assert.equal(r.body.role, "user");
        const stored = JSON.parse(fs.readFileSync(process.env.DB_FILE));
        assert.ok(
          stored.users
            .find((u) => u.email === register.email)
            .passwordHash.includes(":"),
        );
        assert.ok(
          !fs
            .readFileSync(process.env.DB_FILE, "utf8")
            .includes(readerPassword),
        );
      },
    );
    await t.test(
      "05 Duplicate email detection ignores casing and whitespace",
      async () => {
        assert.equal(
          (
            await guest.call("/auth/register", "POST", {
              ...register,
              email: " QA@EXAMPLE.TEST ",
            })
          ).status,
          409,
        );
      },
    );
    await t.test("06 Wrong password is rejected", async () => {
      assert.equal(
        (
          await guest.call("/auth/login", "POST", {
            email: register.email,
            password: "wrong123",
          })
        ).status,
        401,
      );
    });
    await t.test("07 A customer cannot access admin APIs", async () => {
      assert.equal((await reader.call("/admin/data")).status, 403);
      assert.equal((await reader.call("/admin/books", "POST", {})).status, 403);
    });
    await t.test(
      "08 Profile persists; phone validation and password change work",
      async () => {
        assert.equal(
          (
            await reader.call("/profile", "PATCH", {
              name: "Bạn đọc QA",
              phone: "abc",
              address: "",
            })
          ).status,
          400,
        );
        const p = await reader.call("/profile", "PATCH", {
          name: "Bạn đọc QA",
          phone: "0900000001",
          address: "123 Địa chỉ mẫu, Hà Nội",
        });
        assert.equal(p.body.name, "Bạn đọc QA");
        assert.equal(
          (
            await reader.call("/profile/password", "POST", {
              currentPassword: "wrong",
              newPassword: changedPassword,
              confirmPassword: changedPassword,
            })
          ).status,
          400,
        );
        const old = reader.cookie;
        assert.equal(
          (
            await reader.call("/profile/password", "POST", {
              currentPassword: readerPassword,
              newPassword: changedPassword,
              confirmPassword: changedPassword,
            })
          ).status,
          200,
        );
        const stale = client();
        stale.cookie = old;
        assert.equal((await stale.call("/auth/me")).status, 401);
        assert.equal(
          (
            await guest.call("/auth/login", "POST", {
              email: register.email,
              password: readerPassword,
            })
          ).status,
          401,
        );
        assert.equal(
          (
            await reader.call("/auth/login", "POST", {
              email: register.email,
              password: changedPassword,
            })
          ).status,
          200,
        );
      },
    );
    await t.test(
      "09 Admin creates a book and rejects invalid catalog data",
      async () => {
        assert.equal(
          (
            await admin.call("/auth/login", "POST", {
              email: "admin@havenbook.test",
              password: adminPassword,
            })
          ).status,
          200,
        );
        assert.equal(
          (
            await admin.call("/admin/books", "POST", {
              title: "QA",
              author: "QA",
              price: -5,
              stock: 2,
              categoryId: "1",
            })
          ).status,
          400,
        );
        const r = await admin.call("/admin/books", "POST", {
          title: "Sách kiểm thử",
          author: "Tác giả QA",
          price: 100000,
          stock: 2,
          categoryId: "1",
          image: "",
        });
        assert.equal(r.status, 201);
        bookId = r.body.id;
        stockBefore = 2;
      },
    );
    await t.test(
      "10 Cart rejects negative, fractional, excessive quantity and nonexistent book",
      async () => {
        for (const qty of [-1, 1.5, 3])
          assert.equal(
            (await reader.call("/cart", "POST", { bookId, quantity: qty }))
              .status,
            400,
          );
        assert.equal(
          (
            await reader.call("/cart", "POST", {
              bookId: "missing",
              quantity: 1,
            })
          ).status,
          404,
        );
      },
    );
    await t.test(
      "11 Adding and merging cart items respects stock",
      async () => {
        assert.equal(
          (await reader.call("/cart", "POST", { bookId, quantity: 1 })).status,
          200,
        );
        const r = await reader.call("/cart", "POST", { bookId, quantity: 1 });
        assert.equal(r.body[0].quantity, 2);
        assert.equal(
          (await reader.call("/cart", "POST", { bookId, quantity: 1 })).status,
          400,
        );
      },
    );
    await t.test(
      "12 Cart quantity edits and coupon calculate the same server total",
      async () => {
        await reader.call("/cart/" + bookId, "PATCH", { quantity: 1 });
        assert.equal(
          (
            await reader.call("/checkout/quote", "POST", {
              couponCode: "HAVEN10",
            })
          ).body.total,
          120000,
        );
        await reader.call("/cart/" + bookId, "PATCH", { quantity: 2 });
        const q = await reader.call("/checkout/quote", "POST", {
          couponCode: "haven10",
        });
        assert.equal(q.body.total, 210000);
        assert.equal(q.body.discount, 20000);
        assert.equal(q.body.shipping, 30000);
      },
    );
    await t.test("13 Invalid and expired coupons are rejected", async () => {
      assert.equal(
        (
          await reader.call("/checkout/quote", "POST", {
            couponCode: "BADCODE",
          })
        ).status,
        400,
      );
      const c = await admin.call("/admin/coupons", "POST", {
        code: "EXPIREDQA",
        label: "QA expired",
        type: "percent",
        value: 10,
        minOrder: 0,
        maxUses: 10,
        expiresAt: "2020-01-01T00:00:00Z",
        active: true,
      });
      assert.equal(c.status, 201);
      couponId = c.body.id;
      assert.equal(
        (
          await reader.call("/checkout/quote", "POST", {
            couponCode: "EXPIREDQA",
          })
        ).status,
        400,
      );
    });
    await t.test(
      "14 Checkout validates address and ignores client total",
      async () => {
        assert.equal(
          (
            await reader.call(
              "/orders",
              "POST",
              { ...shipping, receiverPhone: "bad" },
              { "Idempotency-Key": "qa-invalid-01" },
            )
          ).status,
          400,
        );
        const r = await reader.call(
          "/orders",
          "POST",
          { ...shipping, total: 1, couponCode: "HAVEN10" },
          { "Idempotency-Key": "qa-order-key-01" },
        );
        assert.equal(r.status, 201);
        assert.equal(r.body.total, 210000);
        assert.equal(r.body.status, "pending");
        order = r.body;
        assert.equal((await reader.call("/cart")).body.length, 0);
        const cat = (await guest.call("/catalog")).body;
        assert.equal(cat.books.find((b) => b.id === bookId).stock, 0);
      },
    );
    await t.test(
      "15 Retrying the same checkout does not create a second order",
      async () => {
        const r = await reader.call("/orders", "POST", shipping, {
          "Idempotency-Key": "qa-order-key-01",
        });
        assert.equal(r.status, 200);
        assert.equal(r.body.id, order.id);
        assert.equal((await reader.call("/orders")).body.length, 1);
      },
    );
    await t.test(
      "16 One customer cannot read or cancel another customer order",
      async () => {
        await other.call("/auth/register", "POST", {
          ...register,
          email: "other@example.test",
        });
        assert.equal((await other.call("/orders/" + order.id)).status, 403);
        assert.equal(
          (
            await other.call("/orders/" + order.id + "/cancel", "POST", {
              reason: "Thử truy cập trái quyền",
            })
          ).status,
          403,
        );
      },
    );
    await t.test(
      "17 Cancel restores stock and coupon usage exactly once",
      async () => {
        assert.equal(
          (
            await reader.call("/orders/" + order.id + "/cancel", "POST", {
              reason: "Đổi sách khác",
            })
          ).status,
          200,
        );
        assert.equal(
          (
            await reader.call("/orders/" + order.id + "/cancel", "POST", {
              reason: "Đổi sách khác",
            })
          ).status,
          409,
        );
        const c = (await guest.call("/catalog")).body;
        assert.equal(c.books.find((b) => b.id === bookId).stock, stockBefore);
        assert.equal(c.coupons.find((c) => c.code === "HAVEN10").usedCount, 0);
      },
    );
    await t.test(
      "18 Payment failure, cancellation, retry and success keep correct states",
      async () => {
        await reader.call("/cart", "POST", { bookId, quantity: 1 });
        const r = await reader.call(
          "/orders",
          "POST",
          { ...shipping, paymentMethod: "momo" },
          { "Idempotency-Key": "qa-payment-key" },
        );
        order = r.body;
        assert.equal(order.status, "awaiting_payment");
        assert.equal(
          (
            await reader.call("/orders/" + order.id + "/payment-demo", "POST", {
              result: "failed",
            })
          ).body.status,
          "awaiting_payment",
        );
        assert.equal(
          (
            await reader.call("/orders/" + order.id + "/payment-demo", "POST", {
              result: "cancelled",
            })
          ).body.paymentStatus,
          "cancelled",
        );
        const paid = await reader.call(
          "/orders/" + order.id + "/payment-demo",
          "POST",
          { result: "success" },
        );
        assert.equal(paid.body.status, "pending");
        assert.equal(paid.body.paymentStatus, "paid_demo");
        assert.equal(paid.body.paymentAttempts.length, 3);
        assert.equal(
          (
            await reader.call("/orders/" + order.id + "/payment-demo", "POST", {
              result: "success",
            })
          ).status,
          409,
        );
      },
    );
    await t.test(
      "19 Cancel paid demo order records simulated refund",
      async () => {
        const r = await reader.call("/orders/" + order.id + "/cancel", "POST", {
          reason: "Hủy đơn thử nghiệm",
        });
        assert.equal(r.body.paymentStatus, "refunded_demo");
        assert.equal(
          (await guest.call("/catalog")).body.books.find((b) => b.id === bookId)
            .stock,
          2,
        );
      },
    );
    await t.test(
      "20 Two simultaneous buyers cannot buy the same last copy",
      async () => {
        const b = (await guest.call("/catalog")).body.books.find(
          (b) => b.id === bookId,
        );
        await admin.call("/admin/books/" + bookId, "PUT", { ...b, stock: 1 });
        await reader.call("/cart", "POST", { bookId, quantity: 1 });
        await other.call("/cart", "POST", { bookId, quantity: 1 });
        const r = await Promise.all([
          reader.call("/orders", "POST", shipping, {
            "Idempotency-Key": "race-reader",
          }),
          other.call("/orders", "POST", shipping, {
            "Idempotency-Key": "race-other",
          }),
        ]);
        assert.deepEqual(r.map((x) => x.status).sort(), [201, 409]);
        const winner = r.find((x) => x.status === 201).body;
        await admin.call("/admin/orders/" + winner.id, "PATCH", {
          status: "cancelled",
          reason: "Kết thúc kiểm thử cạnh tranh",
        });
        await reader.call("/cart/" + bookId, "DELETE");
        await other.call("/cart/" + bookId, "DELETE");
      },
    );
    await t.test(
      "21 Order state machine rejects skipping and rewards only once",
      async () => {
        await reader.call("/cart", "POST", { bookId, quantity: 1 });
        order = (
          await reader.call("/orders", "POST", shipping, {
            "Idempotency-Key": "qa-delivery-key",
          })
        ).body;
        assert.equal(
          (
            await admin.call("/admin/orders/" + order.id, "PATCH", {
              status: "delivered",
            })
          ).status,
          409,
        );
        assert.equal(
          (
            await admin.call("/admin/orders/" + order.id, "PATCH", {
              status: "confirmed",
            })
          ).status,
          200,
        );
        assert.equal(
          (
            await reader.call("/orders/" + order.id + "/cancel", "POST", {
              reason: "Hủy muộn",
            })
          ).status,
          409,
        );
        await admin.call("/admin/orders/" + order.id, "PATCH", {
          status: "shipping",
        });
        const done = await admin.call("/admin/orders/" + order.id, "PATCH", {
          status: "delivered",
        });
        assert.equal(done.body.paymentStatus, "paid_cod");
        assert.equal((await reader.call("/auth/me")).body.loyaltyPoints, 13);
        assert.equal(
          (
            await admin.call("/admin/orders/" + order.id, "PATCH", {
              status: "delivered",
            })
          ).status,
          409,
        );
        assert.equal((await reader.call("/auth/me")).body.loyaltyPoints, 13);
      },
    );
    await t.test(
      "22 Category integrity and admin self-protection",
      async () => {
        assert.equal(
          (await admin.call("/admin/categories/1", "DELETE")).status,
          409,
        );
        assert.equal(
          (
            await admin.call("/admin/users/admin-demo", "PATCH", {
              role: "user",
              active: false,
            })
          ).status,
          400,
        );
      },
    );
    await t.test("23 Archived books cannot be bought", async () => {
      await admin.call("/admin/books/" + bookId, "DELETE");
      assert.equal(
        (await reader.call("/cart", "POST", { bookId, quantity: 1 })).status,
        404,
      );
    });
    await t.test("24 Logout invalidates server session", async () => {
      const old = reader.cookie;
      assert.equal((await reader.call("/auth/logout", "POST", {})).status, 200);
      const stale = client();
      stale.cookie = old;
      assert.equal((await stale.call("/auth/me")).status, 401);
    });
    await t.test(
      "25 Cross-origin mutations and missing request header are blocked",
      async () => {
        assert.equal(
          (await fetch(base + "/api/auth/logout", { method: "POST" })).status,
          403,
        );
        assert.equal(
          (
            await guest.call(
              "/auth/logout",
              "POST",
              {},
              { Origin: "https://wrong-origin.example" },
            )
          ).status,
          403,
        );
      },
    );
    await t.test(
      "26 Google is honest about missing configuration",
      async () => {
        assert.equal((await guest.call("/config")).body.googleClientId, "");
        assert.equal(
          (await guest.call("/auth/google", "POST", { credential: "fake" }))
            .status,
          503,
        );
      },
    );
    await t.test("27 ZaloPay and card support payment demo", async () => {
      await reader.call("/auth/login", "POST", {
        email: register.email,
        password: changedPassword,
      });
      for (const paymentMethod of ["zalopay", "card"]) {
        await reader.call("/cart", "POST", { bookId: "1", quantity: 1 });
        const r = await reader.call(
          "/orders",
          "POST",
          { ...shipping, paymentMethod },
          { "Idempotency-Key": "method-" + paymentMethod },
        );
        assert.equal(r.status, 201);
        assert.equal(
          (
            await reader.call(
              "/orders/" + r.body.id + "/payment-demo",
              "POST",
              { result: "success" },
            )
          ).body.paymentStatus,
          "paid_demo",
        );
      }
    });
    await t.test(
      "28 Customer role changes cannot be injected into registration/profile",
      async () => {
        const c = client();
        const r = await c.call("/auth/register", "POST", {
          ...register,
          email: "role@example.test",
          role: "admin",
        });
        assert.equal(r.body.role, "user");
        const p = await c.call("/profile", "PATCH", {
          name: "Role Test",
          phone: "",
          address: "",
          role: "admin",
        });
        assert.equal(p.body.role, "user");
      },
    );
    await t.test(
      "29 Disabled account cannot login or keep an existing session",
      async () => {
        const u = (await other.call("/auth/me")).body;
        await admin.call("/admin/users/" + u.id, "PATCH", {
          role: "user",
          active: false,
        });
        assert.equal((await other.call("/auth/me")).status, 401);
        assert.equal(
          (
            await other.call("/auth/login", "POST", {
              email: u.email,
              password: readerPassword,
            })
          ).status,
          401,
        );
      },
    );
    await t.test("30 Repeated incorrect login is rate limited", async () => {
      for (let i = 0; i < 10; i++)
        await guest.call("/auth/login", "POST", {
          email: "rate@example.test",
          password: "wrong123",
        });
      assert.equal(
        (
          await guest.call("/auth/login", "POST", {
            email: "rate@example.test",
            password: "wrong123",
          })
        ).status,
        429,
      );
    });
  } finally {
    await new Promise((r) => server.close(r));
    fs.rmSync(temp, { recursive: true, force: true });
  }
});
