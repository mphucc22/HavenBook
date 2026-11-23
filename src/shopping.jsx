import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation, useParams } from "react-router-dom";
import {
  ArrowRight,
  ArrowLeft,
  UserRound,
  LockKeyhole,
  Mail,
  Eye,
  EyeOff,
  BookOpen,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Ticket,
  Truck,
  CheckCircle2,
  XCircle,
  CreditCard,
  Wallet,
  Package,
  Download,
  RotateCcw,
  Clock,
  LogOut,
} from "lucide-react";
import {
  useApp,
  api,
  Field,
  ErrorBox,
  Empty,
  Loading,
  Cover,
  Quantity,
  Totals,
  Modal,
  Status,
  money,
  date,
  payments,
  paymentStates,
  states,
} from "./core";
function GoogleLogin({ onLogin }) {
  const { config } = useApp();
  const box = useRef();
  const [error, setError] = useState("");
  useEffect(() => {
    if (!config.googleClientId) return;
    let live = true;
    let script;
    async function mount() {
      try {
        const challenge = await api("/auth/google-challenge");
        if (!live) return;
        window.google.accounts.id.initialize({
          client_id: config.googleClientId,
          nonce: challenge.nonce,
          callback: async ({ credential }) => {
            try {
              onLogin(await api("/auth/google", "POST", { credential }));
            } catch (e) {
              setError(e.message);
            }
          },
        });
        box.current.innerHTML = "";
        window.google.accounts.id.renderButton(box.current, {
          theme: "outline",
          size: "large",
          width: 300,
          text: "continue_with",
          locale: "vi",
        });
      } catch (e) {
        if (live) setError(e.message);
      }
    }
    if (window.google?.accounts) mount();
    else {
      script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.onload = mount;
      script.onerror = () =>
        setError("Không tải được Google. Vui lòng kiểm tra kết nối.");
      document.head.appendChild(script);
    }
    return () => {
      live = false;
    };
  }, [config.googleClientId]);
  return (
    <div className="google-login">
      {config.googleClientId ? (
        <div ref={box} />
      ) : (
        <>
          <button className="btn google" type="button" disabled>
            <b>G</b> Tiếp tục với Google
          </button>
          <small>
            Chủ dự án chưa cấu hình đăng nhập Google.
            <br />
            Bạn có thể dùng email và mật khẩu.
          </small>
        </>
      )}
      <ErrorBox error={error} />
    </div>
  );
}
export function Auth({ register = false }) {
  const { user, setUser, notify } = useApp();
  const location = useLocation(),
    navigate = useNavigate();
  const [form, setForm] = useState({
      name: "",
      email: "",
      password: "",
      confirm: "",
      agreed: false,
    }),
    [show, setShow] = useState(false),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    setError("");
    setForm({ name: "", email: "", password: "", confirm: "", agreed: false });
  }, [register]);
  const destination = location.state?.from || "/";
  if (user)
    return (
      <NavigateAfter
        to={
          user.role === "admin" && destination === "/" ? "/admin" : destination
        }
      />
    );
  function field(k, v) {
    setForm((f) => ({ ...f, [k]: v }));
  }
  function success(u) {
    setUser(u);
    notify(
      register
        ? "Tài khoản đã sẵn sàng. Chào mừng bạn!"
        : "Chào mừng bạn trở lại!",
    );
  }
  async function submit(e) {
    e.preventDefault();
    setError("");
    if (register && form.password !== form.confirm)
      return setError("Mật khẩu xác nhận không khớp.");
    setBusy(true);
    try {
      success(
        await api("/auth/" + (register ? "register" : "login"), "POST", form),
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="container auth-page">
      <div className="auth-story">
        <div className="eyebrow">HAVENBOOK / YOUR READING SPACE</div>
        <BookOpen size={70} strokeWidth={1} />
        <h1>
          {register ? "Bắt đầu một" : "Thật vui khi"}
          <br />
          <em>{register ? "chương mới." : "gặp lại bạn."}</em>
        </h1>
        <p>
          Một tủ sách nhỏ. Những ý tưởng lớn.
          <br />
          Và những câu chuyện dành riêng cho bạn.
        </p>
        <div className="auth-lines">
          <span />
          <span />
          <span />
        </div>
        <small>ĐỌC ĐỂ KHÁM PHÁ. ĐỌC ĐỂ LỚN LÊN.</small>
      </div>
      <div className="auth-form">
        <div className="eyebrow">GÓC CỦA BẠN</div>
        <h2>{register ? "Tạo tài khoản" : "Chào mừng trở lại"}</h2>
        <p>
          {register
            ? "Điền thông tin để cùng HavenBook khám phá."
            : "Đăng nhập để tiếp tục hành trình đọc sách."}
        </p>
        <GoogleLogin onLogin={success} />
        <div className="divider">
          <span>hoặc dùng email</span>
        </div>
        <ErrorBox error={error} />
        <form onSubmit={submit}>
          {register && (
            <Field label="Họ và tên">
              <input
                autoComplete="name"
                required
                minLength={2}
                maxLength={80}
                value={form.name}
                onChange={(e) => field("name", e.target.value)}
                placeholder="Tên của bạn"
              />
            </Field>
          )}
          <Field label="Email">
            <input
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={form.email}
              onChange={(e) => field("email", e.target.value)}
              placeholder="ban@example.com"
            />
          </Field>
          <Field
            label="Mật khẩu"
            hint={register ? "Từ 8 ký tự, có chữ và số." : null}
          >
            <div className="password-input">
              <input
                type={show ? "text" : "password"}
                autoComplete={register ? "new-password" : "current-password"}
                required
                maxLength={128}
                minLength={register ? 8 : 1}
                value={form.password}
                onChange={(e) => field("password", e.target.value)}
                placeholder="Nhập mật khẩu"
              />
              <button
                type="button"
                aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                onClick={() => setShow(!show)}
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </Field>
          {register && (
            <>
              <Field label="Nhập lại mật khẩu">
                <input
                  type="password"
                  autoComplete="new-password"
                  required
                  value={form.confirm}
                  onChange={(e) => field("confirm", e.target.value)}
                />
              </Field>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  required
                  checked={form.agreed}
                  onChange={(e) => field("agreed", e.target.checked)}
                />
                <span>
                  Tôi đồng ý với{" "}
                  <Link to="/support/terms">
                    điều khoản và chính sách bảo mật
                  </Link>
                  .
                </span>
              </label>
            </>
          )}
          <button className="btn full" disabled={busy}>
            {busy ? "Đang xử lý…" : register ? "Tạo tài khoản" : "Đăng nhập"}
            <ArrowRight size={18} />
          </button>
        </form>
        <p className="auth-switch">
          {register ? "Đã có tài khoản?" : "Bạn mới đến HavenBook?"}{" "}
          <Link to={register ? "/login" : "/register"} state={location.state}>
            {register ? "Đăng nhập" : "Đăng ký ngay"}
          </Link>
        </p>
      </div>
    </div>
  );
}
function NavigateAfter({ to }) {
  const navigate = useNavigate();
  useEffect(() => navigate(to, { replace: true }), [to]);
  return <Loading />;
}
export function Profile() {
  const { user, setUser, notify, signOut } = useApp();
  const [form, setForm] = useState({
      name: user.name,
      phone: user.phone || "",
      address: user.address || "",
    }),
    [pw, setPw] = useState({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    }),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  async function save(e, passwordChange = false) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (passwordChange) {
        await api("/profile/password", "POST", pw);
        setPw({ currentPassword: "", newPassword: "", confirmPassword: "" });
        setUser({ ...user, hasPassword: true });
        notify("Đã đổi mật khẩu. Các phiên đăng nhập khác đã kết thúc.");
      } else {
        setUser(await api("/profile", "PATCH", form));
        notify("Đã lưu thông tin tài khoản.");
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="container page">
      <div className="page-heading">
        <div className="eyebrow">GÓC CỦA BẠN</div>
        <h1>Thông tin tài khoản</h1>
        <p>Để mỗi cuốn sách tìm đến đúng nơi bạn ở.</p>
      </div>
      <ErrorBox error={error} />
      <div className="profile-layout">
        <aside className="profile-card">
          <div className="avatar">{user.name[0]}</div>
          <h2>{user.name}</h2>
          <p>{user.email}</p>
          <span className="badge status-confirmed">
            {user.role === "admin" ? "Quản trị viên" : "Bạn đọc HavenBook"}
          </span>
          <div className="points">
            <b>{user.loyaltyPoints || 0}</b>
            <span>điểm tích lũy</span>
            <small>Cộng khi đơn đã giao · 10.000đ = 1 điểm</small>
          </div>
          <Link className="btn secondary full" to="/orders">
            <Package size={18} /> Đơn hàng của tôi
          </Link>
          <button
            className="text-link danger"
            onClick={async () => {
              try {
                await signOut();
                navigate("/");
              } catch (e) {
                setError(e.message);
              }
            }}
          >
            <LogOut size={16} /> Đăng xuất
          </button>
        </aside>
        <div>
          <section className="panel">
            <h2>Thông tin cá nhân</h2>
            <form onSubmit={(e) => save(e)}>
              <Field label="Họ và tên">
                <input
                  required
                  minLength={2}
                  maxLength={80}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </Field>
              <div className="form-grid">
                <Field label="Email">
                  <input disabled value={user.email} />
                </Field>
                <Field label="Số điện thoại">
                  <input
                    type="tel"
                    pattern="0[0-9]{9}"
                    title="10 chữ số, bắt đầu bằng 0"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                  />
                </Field>
              </div>
              <Field label="Địa chỉ giao hàng">
                <textarea
                  maxLength={300}
                  value={form.address}
                  onChange={(e) =>
                    setForm({ ...form, address: e.target.value })
                  }
                />
              </Field>
              <button className="btn" disabled={busy}>
                Lưu thay đổi <CheckCircle2 size={17} />
              </button>
            </form>
          </section>
          <section className="panel">
            <h2>{user.hasPassword ? "Đổi mật khẩu" : "Tạo mật khẩu"}</h2>
            <form onSubmit={(e) => save(e, true)}>
              {user.hasPassword && (
                <Field label="Mật khẩu hiện tại">
                  <input
                    required
                    type="password"
                    autoComplete="current-password"
                    value={pw.currentPassword}
                    onChange={(e) =>
                      setPw({ ...pw, currentPassword: e.target.value })
                    }
                  />
                </Field>
              )}
              <div className="form-grid">
                <Field label="Mật khẩu mới" hint="Từ 8 ký tự, có chữ và số.">
                  <input
                    required
                    type="password"
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    value={pw.newPassword}
                    onChange={(e) =>
                      setPw({ ...pw, newPassword: e.target.value })
                    }
                  />
                </Field>
                <Field label="Xác nhận mật khẩu mới">
                  <input
                    required
                    type="password"
                    autoComplete="new-password"
                    value={pw.confirmPassword}
                    onChange={(e) =>
                      setPw({ ...pw, confirmPassword: e.target.value })
                    }
                  />
                </Field>
              </div>
              <button className="btn secondary" disabled={busy}>
                <LockKeyhole size={17} /> Cập nhật mật khẩu
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
export function Cart() {
  const { cart, setCart, notify } = useApp();
  const [code, setCode] = useState(
      () => sessionStorage.getItem("hb_coupon") || "",
    ),
    [applied, setApplied] = useState(
      () => sessionStorage.getItem("hb_coupon") || "",
    ),
    [quote, setQuote] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [loading, setLoading] = useState(true);
  useEffect(() => {
    let live = true;
    setQuote(null);
    setLoading(true);
    setError("");
    if (!cart.length) {
      setLoading(false);
      return;
    }
    api("/checkout/quote", "POST", { couponCode: applied })
      .then((q) => {
        if (live) setQuote(q);
      })
      .catch((e) => {
        if (live) setError(e.message);
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [cart, applied]);
  async function change(id, quantity) {
    setBusy(true);
    try {
      setCart(
        await api(
          "/cart/" + id,
          quantity ? "PATCH" : "DELETE",
          quantity ? { quantity } : undefined,
        ),
      );
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setBusy(false);
    }
  }
  function apply(e) {
    e.preventDefault();
    const c = code.trim().toUpperCase();
    sessionStorage.setItem("hb_coupon", c);
    setApplied(c);
    if (c === applied && cart.length)
      api("/checkout/quote", "POST", { couponCode: c })
        .then((q) => {
          setQuote(q);
          setError("");
        })
        .catch((e) => {
          setQuote(null);
          setError(e.message);
        });
  }
  if (!cart.length)
    return (
      <div className="container page">
        <Empty
          title="Giỏ hàng đang chờ một câu chuyện"
          text="Thêm cuốn sách bạn yêu thích để bắt đầu."
          icon={ShoppingBag}
        />
      </div>
    );
  return (
    <div className="container page">
      <div className="breadcrumb">
        <Link to="/books">Tủ sách</Link>
        <span>/</span>Giỏ hàng
      </div>
      <div className="page-heading">
        <h1>
          Giỏ sách của bạn{" "}
          <span className="muted">
            ({cart.reduce((n, i) => n + i.quantity, 0)})
          </span>
        </h1>
        <p>Những cuốn sách sắp đồng hành cùng bạn.</p>
      </div>
      <div className="checkout-layout">
        <div>
          <div className="cart-table">
            {cart.map((i) => (
              <article className="cart-item" key={i.bookId}>
                <Link to={"/books/" + i.bookId}>
                  <Cover book={i.book} />
                </Link>
                <div className="cart-item-name">
                  <small>{i.book.author}</small>
                  <Link to={"/books/" + i.bookId}>
                    <h3>{i.book.title}</h3>
                  </Link>
                  <b>{money(i.book.price)}</b>
                  {!i.available && (
                    <p className="danger">
                      Sách không đủ tồn kho hoặc đã ngừng bán.
                    </p>
                  )}
                </div>
                <Quantity
                  value={i.quantity}
                  max={Math.min(99, i.book.stock)}
                  onChange={(q) => change(i.bookId, q)}
                  disabled={busy}
                />
                <strong className="item-total">
                  {money(i.quantity * i.book.price)}
                </strong>
                <button
                  className="icon-button danger"
                  disabled={busy}
                  aria-label={"Xóa " + i.book.title}
                  onClick={() => change(i.bookId, 0)}
                >
                  <Trash2 size={18} />
                </button>
              </article>
            ))}
          </div>
          <Link className="text-link back-shopping" to="/books">
            <ArrowLeft size={17} /> Tiếp tục chọn sách
          </Link>
          <div className="info-box">
            <Truck size={21} />
            <span>
              Miễn phí giao hàng khi tiền sách từ <b>299.000đ</b>, trước khi áp
              dụng ưu đãi.
            </span>
          </div>
        </div>
        <aside className="summary panel">
          <h2>Tóm tắt giỏ hàng</h2>
          <form className="coupon-form" onSubmit={apply}>
            <label htmlFor="coupon">Bạn có mã ưu đãi?</label>
            <div>
              <input
                id="coupon"
                placeholder="Ví dụ: HAVEN10"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
              />
              <button className="btn secondary" disabled={busy || loading}>
                Áp dụng
              </button>
            </div>
          </form>
          {applied && (
            <div className="applied-coupon">
              <Ticket size={16} />
              {applied}
              <button
                onClick={() => {
                  setApplied("");
                  setCode("");
                  sessionStorage.removeItem("hb_coupon");
                }}
              >
                Bỏ mã
              </button>
            </div>
          )}
          <ErrorBox error={error} />
          {loading ? <Loading /> : quote && <Totals quote={quote} />}
          <Link
            className={
              "btn full " + (!quote || busy || loading ? "disabled" : "")
            }
            aria-disabled={!quote || busy || loading}
            onClick={(e) => {
              if (!quote || busy || loading) e.preventDefault();
            }}
            to="/checkout"
          >
            Tiến hành đặt hàng <ArrowRight size={18} />
          </Link>
          <p className="summary-note">
            <ShieldCheck size={15} /> Tổng tiền được kiểm tra lại trước khi tạo
            đơn.
          </p>
        </aside>
      </div>
    </div>
  );
}
export function Checkout() {
  const { user, cart, refreshCart, refreshCatalog, config } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({
      receiverName: user.name,
      receiverPhone: user.phone || "",
      shippingAddress: user.address || "",
      note: "",
      paymentMethod: "cod",
    }),
    [quote, setQuote] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const requestKey = useRef(crypto.randomUUID());
  const code = sessionStorage.getItem("hb_coupon") || "";
  useEffect(() => {
    api("/checkout/quote", "POST", { couponCode: code })
      .then(setQuote)
      .catch((e) => setError(e.message));
  }, []);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const order = await api(
        "/orders",
        "POST",
        { ...form, couponCode: code },
        { "Idempotency-Key": requestKey.current },
      );
      sessionStorage.removeItem("hb_coupon");
      await Promise.all([refreshCart(), refreshCatalog()]);
      navigate(
        (form.paymentMethod === "cod" ? "/orders/" : "/payment/") + order.id,
        { state: { created: true } },
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="container page">
      <div className="breadcrumb">
        <Link to="/cart">Giỏ hàng</Link>
        <span>/</span>Đặt hàng
      </div>
      <div className="page-heading">
        <div className="eyebrow">SẮP ĐẾN TAY BẠN</div>
        <h1>Hoàn tất đơn hàng</h1>
        <p>Kiểm tra thông tin để sách được giao đúng nơi.</p>
      </div>
      <ErrorBox error={error} />
      {!quote ? (
        error ? (
          <Link className="btn" to="/cart">
            Quay lại giỏ hàng
          </Link>
        ) : (
          <Loading />
        )
      ) : (
        <form onSubmit={submit} className="checkout-layout">
          <div>
            <section className="panel">
              <h2>
                <span className="step-number">1</span> Thông tin nhận hàng
              </h2>
              <div className="form-grid">
                <Field label="Họ tên người nhận">
                  <input
                    autoComplete="name"
                    required
                    minLength={2}
                    maxLength={80}
                    value={form.receiverName}
                    onChange={(e) =>
                      setForm({ ...form, receiverName: e.target.value })
                    }
                  />
                </Field>
                <Field label="Số điện thoại">
                  <input
                    autoComplete="tel"
                    type="tel"
                    required
                    pattern="0[0-9]{9}"
                    title="Nhập 10 chữ số bắt đầu bằng 0"
                    value={form.receiverPhone}
                    onChange={(e) =>
                      setForm({ ...form, receiverPhone: e.target.value })
                    }
                  />
                </Field>
              </div>
              <Field
                label="Địa chỉ giao hàng"
                hint="Gồm số nhà, đường, phường/xã và tỉnh/thành phố."
              >
                <textarea
                  required
                  minLength={10}
                  maxLength={300}
                  autoComplete="street-address"
                  value={form.shippingAddress}
                  onChange={(e) =>
                    setForm({ ...form, shippingAddress: e.target.value })
                  }
                />
              </Field>
              <Field label="Ghi chú (không bắt buộc)">
                <textarea
                  maxLength={500}
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                />
              </Field>
            </section>
            <section className="panel">
              <h2>
                <span className="step-number">2</span> Phương thức thanh toán
              </h2>
              {Object.entries(payments).map(([key, label]) => (
                <label
                  className={
                    "payment-option " +
                    (form.paymentMethod === key ? "selected" : "")
                  }
                  key={key}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={key}
                    checked={form.paymentMethod === key}
                    disabled={key !== "cod" && !config.paymentDemo}
                    onChange={() => setForm({ ...form, paymentMethod: key })}
                  />
                  {key === "cod" ? (
                    <Truck size={23} />
                  ) : key === "card" ? (
                    <CreditCard size={23} />
                  ) : (
                    <Wallet size={23} />
                  )}
                  <span>
                    <b>{label}</b>
                    <small>
                      {key === "cod"
                        ? "Thanh toán khi bạn nhận được sách"
                        : "Mô phỏng cho bài kiểm thử · Không thu tiền"}
                    </small>
                  </span>
                </label>
              ))}
              {!config.paymentDemo && (
                <p className="muted">Thanh toán trực tuyến đang tắt.</p>
              )}
            </section>
          </div>
          <aside className="panel summary">
            <h2>
              <span className="step-number">3</span> Kiểm tra đơn hàng
            </h2>
            <div className="mini-items">
              {quote.items.map((i) => (
                <div key={i.bookId}>
                  <Cover book={i} />
                  <span>
                    <b>{i.title}</b>
                    <small>Số lượng: {i.quantity}</small>
                  </span>
                  <strong>{money(i.quantity * i.price)}</strong>
                </div>
              ))}
            </div>
            <Totals quote={quote} />
            <button className="btn full" disabled={busy}>
              {busy
                ? "Đang tạo đơn…"
                : form.paymentMethod === "cod"
                  ? "Xác nhận đặt hàng"
                  : "Đặt hàng & thanh toán thử"}
              <ArrowRight size={17} />
            </button>
            <p className="summary-note">
              Bằng việc đặt hàng, bạn đồng ý với{" "}
              <Link to="/support/terms">điều khoản sử dụng</Link>.
            </p>
          </aside>
        </form>
      )}
    </div>
  );
}
export function Orders() {
  const [orders, setOrders] = useState(null),
    [error, setError] = useState(""),
    [filter, setFilter] = useState("");
  useEffect(() => {
    api("/orders")
      .then(setOrders)
      .catch((e) => setError(e.message));
  }, []);
  return (
    <div className="container page">
      <div className="page-heading">
        <div className="eyebrow">HÀNH TRÌNH CỦA NHỮNG CUỐN SÁCH</div>
        <h1>Đơn hàng của tôi</h1>
        <p>Theo dõi, xem lại và quản lý những cuốn sách bạn đã chọn.</p>
      </div>
      <ErrorBox error={error} />
      {!orders ? (
        !error && <Loading />
      ) : !orders.length ? (
        <Empty
          title="Chưa có đơn hàng nào"
          text="Hãy tìm một cuốn sách để bắt đầu hành trình nhé."
        />
      ) : (
        <>
          <div className="tabs">
            {[["", "Tất cả"], ...Object.entries(states)].map(([key, label]) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={filter === key ? "active" : ""}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="order-list">
            {orders
              .filter((o) => !filter || o.status === filter)
              .map((o) => (
                <article className="panel order-card" key={o.id}>
                  <div className="order-card-head">
                    <div>
                      <strong>#{o.id}</strong>
                      <small>{date(o.createdAt)}</small>
                    </div>
                    <Status value={o.status} />
                  </div>
                  <div className="order-card-body">
                    <Cover book={o.items[0]} />
                    <div>
                      <h3>{o.items[0]?.title}</h3>
                      <p>
                        {o.items.length > 1
                          ? `và ${o.items.length - 1} đầu sách khác · `
                          : ""}
                        {o.items.reduce((n, i) => n + i.quantity, 0)} cuốn
                      </p>
                      <span className="muted">{payments[o.paymentMethod]}</span>
                    </div>
                    <div className="order-card-total">
                      <strong>{money(o.total)}</strong>
                      <Link
                        className="btn secondary small-btn"
                        to={"/orders/" + o.id}
                      >
                        Xem chi tiết <ArrowRight size={15} />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
          </div>
          {!orders.some((o) => !filter || o.status === filter) && (
            <Empty title="Chưa có đơn ở trạng thái này" action={null} />
          )}
        </>
      )}
    </div>
  );
}
export function OrderDetail() {
  const { id } = useParams();
  const location = useLocation();
  const { refreshCatalog, notify } = useApp();
  const [order, setOrder] = useState(null),
    [error, setError] = useState(""),
    [cancel, setCancel] = useState(false),
    [reason, setReason] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    api("/orders/" + id)
      .then(setOrder)
      .catch((e) => setError(e.message));
  }, [id]);
  async function cancelOrder(e) {
    e.preventDefault();
    setBusy(true);
    try {
      setOrder(await api("/orders/" + id + "/cancel", "POST", { reason }));
      setCancel(false);
      await refreshCatalog();
      notify("Đơn đã được hủy. Tồn kho được cập nhật.");
    } catch (e) {
      setError(e.message);
      setCancel(false);
    } finally {
      setBusy(false);
    }
  }
  function download() {
    const o = order;
    const content = `HAVENBOOK — TÓM TẮT ĐƠN HÀNG THỬ NGHIỆM\nKhông phải hóa đơn thuế\n\nMã đơn: ${o.id}\nNgày: ${date(o.createdAt)}\nNgười nhận: ${o.receiverName}\nSĐT: ${o.receiverPhone}\nĐịa chỉ: ${o.shippingAddress}\n\n${o.items.map((i) => `${i.title} × ${i.quantity}: ${money(i.price * i.quantity)}`).join("\n")}\n\nTiền sách: ${money(o.subtotal)}\nPhí giao hàng: ${money(o.shipping)}\nGiảm giá: ${money(o.discount + o.shippingDiscount)}\nTổng: ${money(o.total)}\nTrạng thái: ${states[o.status]}\nThanh toán: ${paymentStates[o.paymentStatus]}\n`;
    const u = URL.createObjectURL(
      new Blob([content], { type: "text/plain;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = u;
    a.download = o.id + ".txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  }
  if (!order)
    return (
      <div className="container page">
        <ErrorBox error={error} />
        {!error && <Loading />}
      </div>
    );
  return (
    <div className="container page">
      <Link className="text-link" to="/orders">
        <ArrowLeft size={16} /> Tất cả đơn hàng
      </Link>
      {location.state?.created && (
        <div className="success-banner">
          <CheckCircle2 size={34} />
          <div>
            <h2>Đặt hàng thành công!</h2>
            <p>
              HavenBook đã ghi nhận đơn của bạn. Theo dõi tiến độ ngay bên dưới.
            </p>
          </div>
        </div>
      )}
      <div className="page-heading order-title">
        <div>
          <div className="eyebrow">CHI TIẾT ĐƠN HÀNG</div>
          <h1>#{order.id}</h1>
          <p>Đặt lúc {date(order.createdAt)}</p>
        </div>
        <Status value={order.status} />
      </div>
      <ErrorBox error={error} />
      <div className="checkout-layout">
        <div>
          <section className="panel">
            <h2>Những cuốn sách bạn đã chọn</h2>
            {order.items.map((i) => (
              <div className="order-line" key={i.bookId}>
                <Cover book={i} />
                <div>
                  <h3>{i.title}</h3>
                  <p>
                    {i.quantity} × {money(i.price)}
                  </p>
                </div>
                <b>{money(i.quantity * i.price)}</b>
              </div>
            ))}
          </section>
          <section className="panel">
            <h2>Lịch sử xử lý</h2>
            <ol className="timeline">
              {order.history.map((h, i) => (
                <li key={i}>
                  <span className="timeline-dot" />
                  <div>
                    <strong>{states[h.status]}</strong>
                    <small>{date(h.at)}</small>
                    <p>{h.note}</p>
                  </div>
                </li>
              ))}
            </ol>
            {order.paymentAttempts.length > 0 && (
              <>
                <h3>Lịch sử thanh toán thử nghiệm</h3>
                {order.paymentAttempts.map((a) => (
                  <p key={a.id} className="muted">
                    {date(a.at)} ·{" "}
                    {a.result === "success"
                      ? "Thành công"
                      : a.result === "failed"
                        ? "Thất bại"
                        : "Đã hủy"}
                  </p>
                ))}
              </>
            )}
          </section>
        </div>
        <aside>
          <section className="panel">
            <h2>Địa chỉ nhận sách</h2>
            <strong>{order.receiverName}</strong>
            <p>
              {order.receiverPhone}
              <br />
              {order.shippingAddress}
            </p>
            {order.note && <p className="muted">Ghi chú: {order.note}</p>}
          </section>
          <section className="panel">
            <h2>Thông tin thanh toán</h2>
            <p>
              {payments[order.paymentMethod]}
              <br />
              <b>{paymentStates[order.paymentStatus]}</b>
            </p>
            <Totals quote={order} />
            {order.status === "awaiting_payment" && (
              <Link to={"/payment/" + id} className="btn full">
                <CreditCard size={17} /> Thanh toán thử nghiệm
              </Link>
            )}
            <button className="btn secondary full" onClick={download}>
              <Download size={17} /> Tải tóm tắt đơn
            </button>
            {["pending", "awaiting_payment"].includes(order.status) && (
              <button
                className="btn ghost danger full"
                onClick={() => setCancel(true)}
              >
                Hủy đơn hàng
              </button>
            )}
          </section>
        </aside>
      </div>
      {cancel && (
        <Modal title="Hủy đơn hàng" onClose={() => setCancel(false)}>
          <p>
            Sách sẽ được hoàn lại kho. Nếu đã thanh toán thử nghiệm, hệ thống sẽ
            ghi nhận hoàn tiền thử nghiệm.
          </p>
          <form onSubmit={cancelOrder}>
            <Field label="Lý do hủy">
              <textarea
                required
                minLength={3}
                maxLength={300}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Ví dụ: Tôi muốn đổi sách khác"
              />
            </Field>
            <div className="modal-actions">
              <button
                type="button"
                className="btn secondary"
                onClick={() => setCancel(false)}
              >
                Giữ đơn hàng
              </button>
              <button className="btn danger-bg" disabled={busy}>
                {busy ? "Đang xử lý…" : "Xác nhận hủy"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
export function Payment() {
  const { id } = useParams();
  const [order, setOrder] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const nav = useNavigate();
  useEffect(() => {
    api("/orders/" + id)
      .then(setOrder)
      .catch((e) => setError(e.message));
  }, [id]);
  async function resolve(result) {
    setBusy(true);
    setError("");
    try {
      const o = await api("/orders/" + id + "/payment-demo", "POST", {
        result,
      });
      setOrder(o);
      if (result === "success")
        nav("/orders/" + id, { state: { created: true }, replace: true });
      else
        setError(
          result === "failed"
            ? "Giao dịch thử nghiệm thất bại. Đơn vẫn chờ thanh toán; bạn có thể thử lại hoặc hủy đơn."
            : "Bạn đã hủy lượt thanh toán thử nghiệm. Chưa phát sinh thanh toán.",
        );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="container page payment-page">
      <div className="panel">
        <span className="badge demo-badge">MÔI TRƯỜNG THỬ NGHIỆM</span>
        <div className="payment-icon">
          <CreditCard size={37} />
        </div>
        <h1>
          {order ? payments[order.paymentMethod] : "Thanh toán thử nghiệm"}
        </h1>
        <p>
          Mô phỏng kết quả thanh toán để thực hành kiểm thử.
          <br />
          <b>Không thu tiền và không nhập thông tin thẻ thật.</b>
        </p>
        <ErrorBox error={error} />
        {!order ? (
          !error && <Loading />
        ) : (
          <>
            <div className="payment-amount">
              <span>Đơn #{order.id}</span>
              <strong>{money(order.total)}</strong>
            </div>
            {order.status === "awaiting_payment" ? (
              <div className="payment-actions">
                <button
                  className="btn full"
                  disabled={busy}
                  onClick={() => resolve("success")}
                >
                  <CheckCircle2 size={18} /> Mô phỏng thành công
                </button>
                <button
                  className="btn secondary full"
                  disabled={busy}
                  onClick={() => resolve("failed")}
                >
                  <XCircle size={18} /> Mô phỏng thất bại
                </button>
                <button
                  className="btn ghost full"
                  disabled={busy}
                  onClick={() => resolve("cancelled")}
                >
                  Hủy lượt thanh toán
                </button>
              </div>
            ) : (
              <p>
                Đơn hiện tại: <Status value={order.status} />
              </p>
            )}
            <Link className="text-link" to={"/orders/" + id}>
              <ArrowLeft size={16} /> Quay lại đơn hàng
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
