const express = require("express");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { OAuth2Client } = require("google-auth-library");
try {
  process.loadEnvFile(path.join(__dirname, "../.env"));
} catch (e) {
  if (e.code !== "ENOENT") throw e;
}
const app = express();
app.disable("x-powered-by");
const root = path.join(__dirname, "..");
const databasePath = process.env.DB_FILE || path.join(root, "db.json");
const demoPayments = process.env.PAYMENT_DEMO !== "false";
const sessions = new Map();
const loginAttempts = new Map();
const challenges = new Map();
const googleClient = new OAuth2Client();
const uid = () => crypto.randomUUID();
const now = () => new Date().toISOString();
const hash = (password) => {
  const salt = crypto.randomBytes(16).toString("hex");
  return `${salt}:${crypto.scryptSync(password, salt, 64).toString("hex")}`;
};
const matches = (password, encoded) => {
  if (!encoded || typeof password !== "string") return false;
  const [salt, digest] = encoded.split(":");
  const expected = Buffer.from(digest, "hex");
  const actual = crypto.scryptSync(password, salt, 64);
  return (
    expected.length === actual.length &&
    crypto.timingSafeEqual(expected, actual)
  );
};
function save(data) {
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  fs.writeFileSync(databasePath + ".tmp", JSON.stringify(data, null, 2));
  fs.renameSync(databasePath + ".tmp", databasePath);
}
let db;
if (fs.existsSync(databasePath))
  db = JSON.parse(fs.readFileSync(databasePath, "utf8"));
else {
  db = JSON.parse(fs.readFileSync(path.join(__dirname, "seed.json"), "utf8"));
  db.users = [
    {
      id: "admin-demo",
      name: "Quản trị HavenBook",
      email: "admin@havenbook.test",
      password: process.env.HAVENBOOK_DEMO_ADMIN_PASSWORD,
      role: "admin",
      active: true,
      phone: "",
      address: "",
      loyaltyPoints: 0,
      createdAt: now(),
    },
    {
      id: "reader-demo",
      name: "Bạn đọc HavenBook",
      email: "reader@havenbook.test",
      password: process.env.HAVENBOOK_DEMO_READER_PASSWORD,
      role: "user",
      active: true,
      phone: "0900000001",
      address: "Địa chỉ mẫu để kiểm thử, Hà Nội",
      loyaltyPoints: 0,
      createdAt: now(),
    },
  ]
    .filter(({ password }) => password)
    .map(({ password: demoPassword, ...user }) => ({
      ...user,
      passwordHash: hash(password(demoPassword)),
    }));
  db.books.forEach((b) => {
    b.id = String(b.id);
    b.categoryId = String(b.categoryId);
    b.active = true;
  });
  save(db);
}
// A single-process synchronous transaction: validate first, then write one complete snapshot.
// Failed writes leave the previous in-memory state intact; never run multiple server instances on this file.
function transaction(fn) {
  const draft = structuredClone(db);
  const result = fn(draft);
  save(draft);
  db = draft;
  return result;
}
function fail(message, status = 400) {
  const e = new Error(message);
  e.status = status;
  throw e;
}
function text(value, label, min = 1, max = 200) {
  if (
    typeof value !== "string" ||
    value.trim().length < min ||
    value.trim().length > max
  )
    fail(`${label} phải có từ ${min} đến ${max} ký tự.`);
  return value.trim();
}
function integer(value, label, min = 0, max = 1000000000) {
  if (!Number.isSafeInteger(value) || value < min || value > max)
    fail(`${label} phải là số nguyên từ ${min} đến ${max}.`);
  return value;
}
function email(value) {
  const v = text(value, "Email", 3, 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) fail("Email không hợp lệ.");
  return v;
}
function password(value) {
  if (
    typeof value !== "string" ||
    value.length < 8 ||
    value.length > 128 ||
    !/[A-Za-z]/.test(value) ||
    !/[0-9]/.test(value)
  )
    fail("Mật khẩu cần 8–128 ký tự, có chữ và số.");
  return value;
}
function phone(value) {
  const v = text(value, "Số điện thoại", 10, 10);
  if (!/^0\d{9}$/.test(v))
    fail("Số điện thoại phải có 10 chữ số, bắt đầu bằng 0.");
  return v;
}
function publicUser(u) {
  const { passwordHash, googleSub, ...safe } = u;
  return { ...safe, hasPassword: !!passwordHash, hasGoogle: !!googleSub };
}
function cookie(req, name) {
  return (req.headers.cookie || "")
    .split(";")
    .map((s) => s.trim())
    .find((s) => s.startsWith(name + "="))
    ?.slice(name.length + 1);
}
function setSession(res, user) {
  const token = crypto.randomBytes(32).toString("hex");
  sessions.set(token, { userId: user.id, expires: Date.now() + 8 * 3600000 });
  res.cookie("hb_session", token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.COOKIE_SECURE === "true",
    maxAge: 8 * 3600000,
    path: "/",
  });
}
function clearSession(req, res) {
  sessions.delete(cookie(req, "hb_session"));
  res.clearCookie("hb_session", { path: "/" });
}
function auth(req, res, next) {
  const token = cookie(req, "hb_session");
  const session = sessions.get(token);
  if (!session || session.expires < Date.now()) {
    sessions.delete(token);
    return next(
      Object.assign(new Error("Vui lòng đăng nhập để tiếp tục."), {
        status: 401,
      }),
    );
  }
  const u = db.users.find((x) => x.id === session.userId && x.active !== false);
  if (!u)
    return next(
      Object.assign(new Error("Tài khoản không còn hoạt động."), {
        status: 401,
      }),
    );
  req.user = u;
  next();
}
function admin(req, res, next) {
  if (req.user.role !== "admin")
    return next(
      Object.assign(new Error("Bạn không có quyền thực hiện thao tác này."), {
        status: 403,
      }),
    );
  next();
}
function wrap(fn) {
  return (req, res, next) =>
    Promise.resolve()
      .then(() => fn(req, res))
      .catch(next);
}
app.use(express.json({ limit: "200kb" }));
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "same-origin");
  res.setHeader("X-Frame-Options", "DENY");
  next();
});
app.use("/api", (req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  if (
    !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
    req.headers["x-havenbook-client"] !== "web"
  )
    return res.status(403).json({ message: "Yêu cầu không hợp lệ." });
  const origin = req.headers.origin;
  if (origin) {
    try {
      if (new URL(origin).host !== req.headers.host)
        return res
          .status(403)
          .json({ message: "Nguồn yêu cầu không được chấp nhận." });
    } catch {
      return res.status(403).json({ message: "Nguồn yêu cầu không hợp lệ." });
    }
  }
  next();
});
app.get("/api/config", (req, res) =>
  res.json({
    googleClientId: process.env.GOOGLE_CLIENT_ID || "",
    paymentDemo: demoPayments,
  }),
);
app.get("/api/catalog", (req, res) =>
  res.json({
    books: db.books.filter((b) => b.active !== false),
    categories: db.categories,
    coupons: db.coupons.filter(
      (c) =>
        c.active &&
        Date.parse(c.expiresAt) > Date.now() &&
        (!c.maxUses || c.usedCount < c.maxUses),
    ),
  }),
);
app.post(
  "/api/auth/register",
  wrap((req, res) => {
    const data = req.body;
    const em = email(data.email);
    const name = text(data.name, "Họ tên", 2, 80);
    const pw = password(data.password);
    if (data.agreed !== true) fail("Bạn cần đồng ý với điều khoản sử dụng.");
    if (db.users.some((u) => u.email === em))
      fail("Email đã được sử dụng.", 409);
    const u = {
      id: uid(),
      email: em,
      name,
      passwordHash: hash(pw),
      role: "user",
      active: true,
      phone: "",
      address: "",
      loyaltyPoints: 0,
      createdAt: now(),
    };
    transaction((d) => d.users.push(u));
    clearSession(req, res);
    setSession(res, u);
    res.status(201).json(publicUser(u));
  }),
);
app.post(
  "/api/auth/login",
  wrap((req, res) => {
    const em = email(req.body.email);
    const pw = text(req.body.password, "Mật khẩu", 1, 128);
    const key = `${req.ip}:${em}`;
    const attempt = loginAttempts.get(key);
    if (attempt && attempt.until > Date.now() && attempt.count >= 10)
      fail("Bạn đã thử quá nhiều lần. Vui lòng chờ 10 phút.", 429);
    const u = db.users.find((x) => x.email === em);
    if (!u || !matches(pw, u.passwordHash) || u.active === false) {
      const a =
        attempt && attempt.until > Date.now()
          ? attempt
          : { count: 0, until: Date.now() + 600000 };
      a.count++;
      loginAttempts.set(key, a);
      fail("Email hoặc mật khẩu không đúng, hoặc tài khoản đã bị khóa.", 401);
    }
    loginAttempts.delete(key);
    clearSession(req, res);
    setSession(res, u);
    res.json(publicUser(u));
  }),
);
app.get("/api/auth/google-challenge", (req, res) => {
  if (!process.env.GOOGLE_CLIENT_ID)
    return res
      .status(503)
      .json({ message: "Đăng nhập Google chưa được cấu hình." });
  const state = uid(),
    nonce = uid();
  challenges.set(state, { nonce, expires: Date.now() + 300000 });
  res.cookie("hb_google", state, {
    httpOnly: true,
    sameSite: "strict",
    maxAge: 300000,
    path: "/",
  });
  res.json({ nonce });
});
app.post(
  "/api/auth/google",
  wrap(async (req, res) => {
    if (!process.env.GOOGLE_CLIENT_ID)
      fail("Đăng nhập Google chưa được cấu hình.", 503);
    const state = cookie(req, "hb_google"),
      challenge = challenges.get(state);
    challenges.delete(state);
    res.clearCookie("hb_google", { path: "/" });
    if (!challenge || challenge.expires < Date.now())
      fail("Phiên đăng nhập Google đã hết hạn. Vui lòng thử lại.");
    let p;
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: text(req.body.credential, "Google credential", 1, 10000),
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      p = ticket.getPayload();
    } catch {
      fail("Không thể xác minh tài khoản Google.", 401);
    }
    if (p.nonce !== challenge.nonce || !p.email_verified)
      fail("Thông tin Google không hợp lệ.", 401);
    let u = db.users.find((x) => x.googleSub === p.sub);
    if (!u) {
      if (db.users.some((x) => x.email === p.email.toLowerCase()))
        fail(
          "Email đã có tài khoản mật khẩu. Hãy đăng nhập bằng mật khẩu.",
          409,
        );
      u = {
        id: uid(),
        email: p.email.toLowerCase(),
        name: p.name || "Bạn đọc",
        googleSub: p.sub,
        role: "user",
        active: true,
        phone: "",
        address: "",
        loyaltyPoints: 0,
        createdAt: now(),
      };
      transaction((d) => d.users.push(u));
    }
    if (u.active === false) fail("Tài khoản đã bị khóa.", 403);
    clearSession(req, res);
    setSession(res, u);
    res.json(publicUser(u));
  }),
);
app.post("/api/auth/logout", (req, res) => {
  clearSession(req, res);
  res.json({ ok: true });
});
app.get("/api/auth/me", auth, (req, res) => res.json(publicUser(req.user)));
app.patch(
  "/api/profile",
  auth,
  wrap((req, res) => {
    const name = text(req.body.name, "Họ tên", 2, 80);
    const address = text(req.body.address || "", "Địa chỉ", 0, 300);
    const ph = req.body.phone ? phone(req.body.phone) : "";
    const u = transaction((d) => {
      const u = d.users.find((x) => x.id === req.user.id);
      Object.assign(u, { name, phone: ph, address });
      return publicUser(u);
    });
    res.json(u);
  }),
);
app.post(
  "/api/profile/password",
  auth,
  wrap((req, res) => {
    if (
      req.user.passwordHash &&
      !matches(req.body.currentPassword, req.user.passwordHash)
    )
      fail("Mật khẩu hiện tại không đúng.");
    const pw = password(req.body.newPassword);
    if (pw !== req.body.confirmPassword) fail("Xác nhận mật khẩu không khớp.");
    if (matches(pw, req.user.passwordHash))
      fail("Mật khẩu mới phải khác mật khẩu hiện tại.");
    transaction((d) => {
      d.users.find((u) => u.id === req.user.id).passwordHash = hash(pw);
    });
    for (const [key, s] of sessions)
      if (s.userId === req.user.id) sessions.delete(key);
    setSession(res, req.user);
    res.json({ ok: true });
  }),
);
function userCart(d, userId) {
  let c = d.carts.find((x) => x.userId === userId);
  if (!c) {
    c = { id: uid(), userId, items: [] };
    d.carts.push(c);
  }
  return c;
}
function cartView(d, userId) {
  const c = d.carts.find((x) => x.userId === userId) || { items: [] };
  return c.items
    .map((i) => {
      const b = d.books.find((b) => b.id === i.bookId);
      return b
        ? {
            ...i,
            book: b,
            available: b.active !== false && b.stock >= i.quantity,
          }
        : null;
    })
    .filter(Boolean);
}
app.get("/api/cart", auth, (req, res) => res.json(cartView(db, req.user.id)));
app.post(
  "/api/cart",
  auth,
  wrap((req, res) => {
    const id = String(req.body.bookId);
    const quantity = integer(req.body.quantity, "Số lượng", 1, 99);
    transaction((d) => {
      const b = d.books.find((b) => b.id === id && b.active !== false);
      if (!b) fail("Sách không còn được bán.", 404);
      const c = userCart(d, req.user.id);
      const item = c.items.find((i) => i.bookId === id);
      const qty = (item?.quantity || 0) + quantity;
      if (qty > b.stock || qty > 99)
        fail("Số lượng vượt quá tồn kho hoặc giới hạn 99 cuốn.");
      if (item) item.quantity = qty;
      else c.items.push({ bookId: id, quantity: qty });
    });
    res.json(cartView(db, req.user.id));
  }),
);
app.patch(
  "/api/cart/:id",
  auth,
  wrap((req, res) => {
    const qty = integer(req.body.quantity, "Số lượng", 1, 99);
    transaction((d) => {
      const b = d.books.find(
          (x) => x.id === req.params.id && x.active !== false,
        ),
        i = userCart(d, req.user.id).items.find(
          (x) => x.bookId === req.params.id,
        );
      if (!b || !i) fail("Không tìm thấy sách trong giỏ.", 404);
      if (qty > b.stock) fail("Số lượng vượt quá tồn kho.");
      i.quantity = qty;
    });
    res.json(cartView(db, req.user.id));
  }),
);
app.delete(
  "/api/cart/:id",
  auth,
  wrap((req, res) => {
    transaction((d) => {
      const c = userCart(d, req.user.id);
      c.items = c.items.filter((i) => i.bookId !== req.params.id);
    });
    res.json(cartView(db, req.user.id));
  }),
);
function quote(d, userId, code = "") {
  const items = cartView(d, userId);
  if (!items.length) fail("Giỏ hàng đang trống.");
  if (items.some((i) => !i.available))
    fail("Một số sách không còn đủ hàng. Vui lòng cập nhật giỏ hàng.", 409);
  const subtotal = items.reduce((n, i) => n + i.book.price * i.quantity, 0);
  const shipping = subtotal >= 299000 ? 0 : 30000;
  let discount = 0,
    shippingDiscount = 0,
    coupon = null;
  if (code) {
    code = text(code, "Mã ưu đãi", 1, 30).toUpperCase();
    coupon = d.coupons.find((c) => c.code === code);
    if (
      !coupon ||
      !coupon.active ||
      Date.parse(coupon.expiresAt) <= Date.now() ||
      (coupon.maxUses && coupon.usedCount >= coupon.maxUses)
    )
      fail("Mã ưu đãi không hợp lệ, đã hết hạn hoặc hết lượt.");
    if (subtotal < coupon.minOrder)
      fail(
        `Đơn hàng cần từ ${coupon.minOrder.toLocaleString("vi-VN")}đ để dùng mã này.`,
      );
    if (coupon.type === "percent")
      discount = Math.round((subtotal * coupon.value) / 100);
    if (coupon.type === "fixed") discount = Math.min(subtotal, coupon.value);
    if (coupon.type === "shipping") shippingDiscount = shipping;
  }
  return {
    items: items.map((i) => ({
      bookId: i.bookId,
      title: i.book.title,
      author: i.book.author,
      image: i.book.image,
      price: i.book.price,
      quantity: i.quantity,
    })),
    subtotal,
    shipping,
    discount,
    shippingDiscount,
    total: subtotal + shipping - discount - shippingDiscount,
    couponCode: coupon?.code || "",
  };
}
app.post(
  "/api/checkout/quote",
  auth,
  wrap((req, res) => res.json(quote(db, req.user.id, req.body.couponCode))),
);
app.post(
  "/api/orders",
  auth,
  wrap((req, res) => {
    const b = req.body;
    const key = text(req.headers["idempotency-key"], "Mã yêu cầu", 8, 100);
    const existing = db.orders.find(
      (o) => o.userId === req.user.id && o.requestKey === key,
    );
    if (existing) return res.json(existing);
    const name = text(b.receiverName, "Tên người nhận", 2, 80),
      ph = phone(b.receiverPhone),
      address = text(b.shippingAddress, "Địa chỉ", 10, 300),
      note = text(b.note || "", "Ghi chú", 0, 500);
    if (!["cod", "momo", "zalopay", "card"].includes(b.paymentMethod))
      fail("Phương thức thanh toán không hợp lệ.");
    if (b.paymentMethod !== "cod" && !demoPayments)
      fail("Thanh toán trực tuyến chưa được bật.", 503);
    const order = transaction((d) => {
      const q = quote(d, req.user.id, b.couponCode);
      q.items.forEach((i) => {
        d.books.find((b) => b.id === i.bookId).stock -= i.quantity;
      });
      if (q.couponCode)
        d.coupons.find((c) => c.code === q.couponCode).usedCount++;
      const o = {
        ...q,
        id: "HB-" + crypto.randomBytes(5).toString("hex").toUpperCase(),
        userId: req.user.id,
        requestKey: key,
        receiverName: name,
        receiverPhone: ph,
        shippingAddress: address,
        note,
        paymentMethod: b.paymentMethod,
        paymentStatus: b.paymentMethod === "cod" ? "unpaid" : "pending",
        status: b.paymentMethod === "cod" ? "pending" : "awaiting_payment",
        inventoryHeld: true,
        paymentAttempts: [],
        createdAt: now(),
        updatedAt: now(),
        history: [
          {
            status: b.paymentMethod === "cod" ? "pending" : "awaiting_payment",
            at: now(),
            note: "Khách hàng tạo đơn",
          },
        ],
      };
      d.orders.push(o);
      userCart(d, req.user.id).items = [];
      return o;
    });
    res.status(201).json(order);
  }),
);
app.get("/api/orders", auth, (req, res) =>
  res.json(
    db.orders
      .filter((o) => o.userId === req.user.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  ),
);
function ownOrder(d, id, u) {
  const o = d.orders.find((x) => x.id === id);
  if (!o) fail("Không tìm thấy đơn hàng.", 404);
  if (o.userId !== u.id && u.role !== "admin")
    fail("Bạn không có quyền xem đơn này.", 403);
  return o;
}
app.get(
  "/api/orders/:id",
  auth,
  wrap((req, res) => res.json(ownOrder(db, req.params.id, req.user))),
);
function cancelOrder(d, o, reason) {
  if (!["pending", "awaiting_payment", "confirmed"].includes(o.status))
    fail("Đơn này không thể hủy ở trạng thái hiện tại.", 409);
  if (o.inventoryHeld) {
    o.items.forEach((i) => {
      const b = d.books.find((b) => b.id === i.bookId);
      if (b) b.stock += i.quantity;
    });
    o.inventoryHeld = false;
  }
  if (o.couponCode) {
    const c = d.coupons.find((c) => c.code === o.couponCode);
    if (c) c.usedCount = Math.max(0, c.usedCount - 1);
  }
  if (o.paymentStatus === "paid_demo") o.paymentStatus = "refunded_demo";
  else o.paymentStatus = "cancelled";
  o.status = "cancelled";
  o.cancelReason = reason;
  o.updatedAt = now();
  o.history.push({ status: "cancelled", at: now(), note: reason });
}
app.post(
  "/api/orders/:id/cancel",
  auth,
  wrap((req, res) => {
    const reason = text(req.body.reason, "Lý do hủy", 3, 300);
    const o = transaction((d) => {
      const o = ownOrder(d, req.params.id, req.user);
      if (req.user.role !== "admin" && o.status === "confirmed")
        fail("Đơn đã được xác nhận. Vui lòng liên hệ cửa hàng.", 409);
      cancelOrder(d, o, reason);
      return o;
    });
    res.json(o);
  }),
);
app.post(
  "/api/orders/:id/payment-demo",
  auth,
  wrap((req, res) => {
    if (!demoPayments) fail("Chế độ thanh toán thử nghiệm đang tắt.", 403);
    const result = req.body.result;
    if (!["success", "failed", "cancelled"].includes(result))
      fail("Kết quả thử nghiệm không hợp lệ.");
    const o = transaction((d) => {
      const o = ownOrder(d, req.params.id, req.user);
      if (o.status !== "awaiting_payment" || o.paymentMethod === "cod")
        fail("Đơn không đang chờ thanh toán.", 409);
      o.paymentAttempts.push({ id: uid(), result, at: now(), simulated: true });
      o.paymentStatus = result === "success" ? "paid_demo" : result;
      if (result === "success") {
        o.status = "pending";
        o.history.push({
          status: "pending",
          at: now(),
          note: "Thanh toán thử nghiệm thành công",
        });
      }
      o.updatedAt = now();
      return o;
    });
    res.json(o);
  }),
);
app.use("/api/admin", auth, admin);
app.get("/api/admin/data", (req, res) =>
  res.json({ ...db, users: db.users.map(publicUser), carts: undefined }),
);
app.patch(
  "/api/admin/orders/:id",
  wrap((req, res) => {
    const target = req.body.status;
    const next = {
      pending: ["confirmed", "cancelled"],
      confirmed: ["shipping", "cancelled"],
      shipping: ["delivered"],
      awaiting_payment: ["cancelled"],
      delivered: [],
      cancelled: [],
    };
    const o = transaction((d) => {
      const o = ownOrder(d, req.params.id, req.user);
      if (!next[o.status]?.includes(target))
        fail("Không thể chuyển sang trạng thái này.", 409);
      if (target === "cancelled")
        cancelOrder(
          d,
          o,
          text(req.body.reason || "Cửa hàng hủy đơn", "Lý do", 3, 300),
        );
      else {
        o.status = target;
        o.updatedAt = now();
        o.history.push({
          status: target,
          at: now(),
          note: "Cửa hàng cập nhật",
        });
        if (target === "delivered") {
          if (o.paymentMethod === "cod") o.paymentStatus = "paid_cod";
          const u = d.users.find((u) => u.id === o.userId);
          if (u)
            u.loyaltyPoints =
              (u.loyaltyPoints || 0) + Math.floor(o.total / 10000);
        }
      }
      return o;
    });
    res.json(o);
  }),
);
function bookData(b, d) {
  const title = text(b.title, "Tên sách", 2, 160),
    author = text(b.author, "Tác giả", 2, 100);
  const price = integer(b.price, "Giá bán", 1000, 10000000),
    stock = integer(b.stock, "Tồn kho", 0, 100000);
  const categoryId = String(b.categoryId);
  if (!d.categories.some((c) => String(c.id) === categoryId))
    fail("Danh mục không tồn tại.");
  const image = text(b.image || "", "URL ảnh", 0, 1500);
  if (image && !/^https?:\/\//i.test(image))
    fail("URL ảnh phải bắt đầu bằng http:// hoặc https://.");
  return {
    title,
    author,
    price,
    stock,
    categoryId,
    image,
    description: text(b.description || "", "Mô tả", 0, 4000),
    publisher: text(b.publisher || "", "Nhà xuất bản", 0, 100),
    pages: integer(b.pages || 0, "Số trang", 0, 10000),
    active: b.active !== false,
  };
}
app.post(
  "/api/admin/books",
  wrap((req, res) => {
    const book = transaction((d) => {
      const b = {
        ...bookData(req.body, d),
        id: uid(),
        rating: 0,
        reviewCount: 0,
        sold: 0,
        createdAt: now(),
      };
      d.books.push(b);
      return b;
    });
    res.status(201).json(book);
  }),
);
app.put(
  "/api/admin/books/:id",
  wrap((req, res) => {
    const book = transaction((d) => {
      const b = d.books.find((b) => b.id === req.params.id);
      if (!b) fail("Không tìm thấy sách.", 404);
      Object.assign(b, bookData(req.body, d));
      return b;
    });
    res.json(book);
  }),
);
app.delete(
  "/api/admin/books/:id",
  wrap((req, res) => {
    transaction((d) => {
      const b = d.books.find((b) => b.id === req.params.id);
      if (!b) fail("Không tìm thấy sách.", 404);
      b.active = false;
    });
    res.json({ ok: true });
  }),
);
app.post(
  "/api/admin/categories",
  wrap((req, res) => {
    const c = transaction((d) => {
      const name = text(req.body.name, "Tên danh mục", 2, 80);
      if (d.categories.some((c) => c.name.toLowerCase() === name.toLowerCase()))
        fail("Danh mục đã tồn tại.", 409);
      const c = {
        id: uid(),
        name,
        description: text(req.body.description || "", "Mô tả", 0, 300),
      };
      d.categories.push(c);
      return c;
    });
    res.status(201).json(c);
  }),
);
app.put(
  "/api/admin/categories/:id",
  wrap((req, res) => {
    const c = transaction((d) => {
      const c = d.categories.find((c) => String(c.id) === req.params.id);
      if (!c) fail("Không tìm thấy danh mục.", 404);
      const name = text(req.body.name, "Tên danh mục", 2, 80);
      if (
        d.categories.some(
          (x) => x.id !== c.id && x.name.toLowerCase() === name.toLowerCase(),
        )
      )
        fail("Danh mục đã tồn tại.", 409);
      Object.assign(c, {
        name,
        description: text(req.body.description || "", "Mô tả", 0, 300),
      });
      return c;
    });
    res.json(c);
  }),
);
app.delete(
  "/api/admin/categories/:id",
  wrap((req, res) => {
    transaction((d) => {
      if (d.books.some((b) => b.categoryId === req.params.id))
        fail(
          "Danh mục còn sách, hãy chuyển sách sang danh mục khác trước.",
          409,
        );
      d.categories = d.categories.filter((c) => String(c.id) !== req.params.id);
    });
    res.json({ ok: true });
  }),
);
function couponData(c) {
  const code = text(c.code, "Mã ưu đãi", 3, 30).toUpperCase();
  if (!/^[A-Z0-9_-]+$/.test(code))
    fail("Mã chỉ gồm chữ không dấu, số, _ và -.");
  if (!["percent", "fixed", "shipping"].includes(c.type))
    fail("Loại ưu đãi không hợp lệ.");
  const value = integer(
    c.value,
    "Giá trị",
    0,
    c.type === "percent" ? 100 : 10000000,
  );
  if (!Number.isFinite(Date.parse(c.expiresAt)))
    fail("Ngày hết hạn không hợp lệ.");
  return {
    code,
    type: c.type,
    value,
    label: text(c.label, "Tên ưu đãi", 2, 150),
    minOrder: integer(c.minOrder, "Đơn tối thiểu"),
    maxUses: integer(c.maxUses, "Giới hạn lượt", 0, 100000),
    expiresAt: new Date(c.expiresAt).toISOString(),
    active: c.active !== false,
  };
}
app.post(
  "/api/admin/coupons",
  wrap((req, res) => {
    const c = transaction((d) => {
      const data = couponData(req.body);
      if (d.coupons.some((c) => c.code === data.code))
        fail("Mã đã tồn tại.", 409);
      const c = { ...data, id: uid(), usedCount: 0, createdAt: now() };
      d.coupons.push(c);
      return c;
    });
    res.status(201).json(c);
  }),
);
app.put(
  "/api/admin/coupons/:id",
  wrap((req, res) => {
    const c = transaction((d) => {
      const c = d.coupons.find((c) => c.id === req.params.id);
      if (!c) fail("Không tìm thấy mã.", 404);
      const data = couponData(req.body);
      if (c.usedCount && data.code !== c.code)
        fail("Mã đã được dùng; hãy tạo mã mới thay vì đổi tên.");
      if (d.coupons.some((x) => x.id !== c.id && x.code === data.code))
        fail("Mã đã tồn tại.", 409);
      Object.assign(c, data);
      return c;
    });
    res.json(c);
  }),
);
app.delete(
  "/api/admin/coupons/:id",
  wrap((req, res) => {
    transaction((d) => {
      const c = d.coupons.find((c) => c.id === req.params.id);
      if (!c) fail("Không tìm thấy mã.", 404);
      c.active = false;
    });
    res.json({ ok: true });
  }),
);
app.patch(
  "/api/admin/users/:id",
  wrap((req, res) => {
    const u = transaction((d) => {
      const u = d.users.find((u) => u.id === req.params.id);
      if (!u) fail("Không tìm thấy người dùng.", 404);
      if (u.id === req.user.id)
        fail("Không thể tự thay đổi quyền hoặc khóa tài khoản đang dùng.");
      if (!["admin", "user"].includes(req.body.role))
        fail("Vai trò không hợp lệ.");
      Object.assign(u, {
        role: req.body.role,
        active: req.body.active !== false,
      });
      return publicUser(u);
    });
    for (const [k, s] of sessions) if (s.userId === u.id) sessions.delete(k);
    res.json(u);
  }),
);
app.use("/api", (req, res) =>
  res.status(404).json({ message: "API không tồn tại." }),
);
app.use(express.static(path.join(root, "dist")));
app.get("*", (req, res) => {
  const file = path.join(root, "dist/index.html");
  if (fs.existsSync(file)) res.sendFile(file);
  else
    res
      .type("text")
      .send(
        "HavenBook API đang chạy. Chạy npm run dev rồi mở http://localhost:3000, hoặc npm run build rồi npm start.",
      );
});
app.use((err, req, res, next) => {
  if (err.status && err.status < 500)
    return res.status(err.status).json({ message: err.message });
  console.error(err.message);
  res
    .status(err.status || 500)
    .json({ message: "Máy chủ chưa xử lý được yêu cầu. Vui lòng thử lại." });
});
setInterval(() => {
  for (const [k, s] of sessions) if (s.expires < Date.now()) sessions.delete(k);
  for (const [k, c] of challenges)
    if (c.expires < Date.now()) challenges.delete(k);
  for (const [k, a] of loginAttempts)
    if (a.until < Date.now()) loginAttempts.delete(k);
}, 60000).unref();
if (require.main === module) {
  const port = Number(process.env.PORT || 3001);
  app.listen(port, process.env.HOST || "127.0.0.1", () =>
    console.log(`HavenBook: http://localhost:${port}`),
  );
}
module.exports = { app };
