import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  ShoppingBag,
  ArrowRight,
  Star,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Minus,
  Plus,
} from "lucide-react";
export const money = (n) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
    n || 0,
  );
export const date = (s) =>
  new Date(s).toLocaleString("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  });
export const states = {
  awaiting_payment: "Chờ thanh toán",
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  shipping: "Đang giao",
  delivered: "Đã giao",
  cancelled: "Đã hủy",
};
export const payments = {
  cod: "Tiền mặt khi nhận hàng",
  momo: "Ví MoMo",
  zalopay: "Ví ZaloPay",
  card: "Thẻ tín dụng",
};
export const paymentStates = {
  unpaid: "Thanh toán khi nhận",
  pending: "Chờ thanh toán",
  paid_demo: "Đã thanh toán thử nghiệm",
  paid_cod: "Đã thu tiền mặt",
  failed: "Thanh toán thất bại",
  cancelled: "Đã hủy thanh toán",
  refunded_demo: "Đã hoàn tiền thử nghiệm",
};
export async function api(url, method = "GET", body, extra = {}) {
  let r;
  try {
    r = await fetch("/api" + url, {
      method,
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        "X-HavenBook-Client": "web",
        ...extra,
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new Error(
      "Không kết nối được máy chủ. Vui lòng kiểm tra kết nối và thử lại.",
    );
  }
  const d = await r
    .json()
    .catch(() => ({ message: "Phản hồi máy chủ không hợp lệ." }));
  if (!r.ok) {
    const e = new Error(d.message || "Không thực hiện được yêu cầu.");
    e.status = r.status;
    throw e;
  }
  return d;
}
const Context = createContext(null);
export const useApp = () => useContext(Context);
export function Provider({ children }) {
  const [user, setUser] = useState(null),
    [ready, setReady] = useState(false),
    [catalog, setCatalog] = useState({
      books: [],
      categories: [],
      coupons: [],
    }),
    [cart, setCart] = useState([]),
    [config, setConfig] = useState({}),
    [toast, setToast] = useState(null),
    [catalogError, setCatalogError] = useState("");
  const timer = useRef();
  const notify = useCallback((message, type = "success") => {
    clearTimeout(timer.current);
    setToast({ message, type });
    timer.current = setTimeout(() => setToast(null), 4500);
  }, []);
  const refreshCatalog = useCallback(async () => {
    try {
      const d = await api("/catalog");
      setCatalog(d);
      setCatalogError("");
    } catch (e) {
      setCatalogError(e.message);
    }
  }, []);
  const refreshCart = useCallback(async () => {
    try {
      setCart(await api("/cart"));
    } catch (e) {
      if (e.status === 401) {
        setCart([]);
        setUser(null);
      } else throw e;
    }
  }, []);
  useEffect(() => {
    Promise.all([
      api("/auth/me")
        .then(setUser)
        .catch(() => {}),
      api("/config")
        .then(setConfig)
        .catch(() => {}),
      refreshCatalog(),
    ]).finally(() => setReady(true));
    return () => clearTimeout(timer.current);
  }, []);
  useEffect(() => {
    if (user) refreshCart().catch((e) => notify(e.message, "error"));
    else setCart([]);
  }, [user?.id]);
  async function signOut() {
    await api("/auth/logout", "POST", {});
    setUser(null);
    setCart([]);
    sessionStorage.removeItem("hb_coupon");
    notify("Bạn đã đăng xuất.");
  }
  async function add(book, quantity = 1) {
    if (!user) throw new Error("Vui lòng đăng nhập để thêm sách vào giỏ.");
    const d = await api("/cart", "POST", { bookId: book.id, quantity });
    setCart(d);
    notify("Đã thêm sách vào giỏ hàng.");
  }
  return (
    <Context.Provider
      value={{
        user,
        setUser,
        ready,
        catalog,
        refreshCatalog,
        catalogError,
        cart,
        setCart,
        refreshCart,
        config,
        notify,
        signOut,
        add,
      }}
    >
      {children}
      {toast && (
        <div
          className={"toast " + toast.type}
          role={toast.type === "error" ? "alert" : "status"}
        >
          {toast.type === "error" ? (
            <AlertCircle size={20} />
          ) : (
            <CheckCircle2 size={20} />
          )}
          <span>{toast.message}</span>
          <button
            className="icon-button"
            aria-label="Đóng thông báo"
            onClick={() => setToast(null)}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </Context.Provider>
  );
}
export function Brand({ small = false }) {
  return (
    <Link
      className={"brand " + (small ? "small" : "")}
      to="/"
      aria-label="HavenBook — Trang chủ"
    >
      <span className="brand-icon">
        <BookOpen size={small ? 23 : 29} />
      </span>
      <span>
        haven<span className="brand-light">book</span>
        <small>MỘT TRANG SÁCH, MỘT THẾ GIỚI</small>
      </span>
    </Link>
  );
}
export function Cover({ book, className = "" }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [book?.image]);
  const colors = [
    "#35665b",
    "#d57750",
    "#c3a263",
    "#656694",
    "#4b7389",
    "#a94f5e",
  ];
  return (
    <div
      className={"cover " + className}
      style={{
        "--cover":
          colors[
            Number(String(book?.id).replace(/\D/g, "")) % colors.length || 0
          ],
      }}
    >
      {book?.image && !failed ? (
        <img
          src={book.image}
          onError={() => setFailed(true)}
          alt={"Bìa sách " + book.title}
          loading="lazy"
        />
      ) : (
        <div className="cover-fallback">
          <span>HAVENBOOK LIBRARY</span>
          <BookOpen size={36} />
          <strong>{book?.title}</strong>
          <i>{book?.author}</i>
          <span>BÌA MINH HỌA</span>
        </div>
      )}
    </div>
  );
}
export function BookCard({ book }) {
  const { add, user, notify } = useApp();
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  return (
    <article className="book-card">
      <Link to={"/books/" + book.id} className="book-art">
        <Cover book={book} />
        {book.stock < 1 && (
          <span className="badge stock-badge">Tạm hết hàng</span>
        )}
      </Link>
      <div className="book-info">
        <p className="book-author">{book.author}</p>
        <Link className="book-title" to={"/books/" + book.id}>
          {book.title}
        </Link>
        <div className="book-rating">
          <Star size={12} fill="currentColor" />
          {book.rating || "Mới"}
          <span>{book.rating ? "Đánh giá tham khảo" : "Vừa lên kệ"}</span>
        </div>
        <div className="book-bottom">
          <strong>{money(book.price)}</strong>
          <button
            className="add-book"
            disabled={busy || book.stock < 1}
            aria-label={"Thêm " + book.title + " vào giỏ"}
            onClick={async () => {
              if (!user)
                return nav("/login", { state: { from: "/books/" + book.id } });
              setBusy(true);
              try {
                await add(book);
              } catch (e) {
                notify(e.message, "error");
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? <Loader2 size={17} className="spin" /> : <Plus size={20} />}
          </button>
        </div>
      </div>
    </article>
  );
}
export function Empty({
  title = "Chưa có dữ liệu",
  text: description,
  action = "Khám phá sách",
  to = "/books",
  icon: Icon = BookOpen,
}) {
  return (
    <div className="empty">
      <div className="empty-icon">
        <Icon size={36} />
      </div>
      <h2>{title}</h2>
      <p>{description}</p>
      {action && (
        <Link className="btn" to={to}>
          {action}
          <ArrowRight size={17} />
        </Link>
      )}
    </div>
  );
}
export function Loading() {
  return (
    <div className="loading">
      <Loader2 className="spin" /> Đang tải…
    </div>
  );
}
export function Status({ value }) {
  return (
    <span className={"badge status-" + value}>{states[value] || value}</span>
  );
}
export function Field({ label, children, hint }) {
  const id = React.useId();
  function connect(element) {
    if (!React.isValidElement(element)) return element;
    if (["input", "textarea", "select"].includes(element.type)) {
      return React.cloneElement(element, {
        id,
        "aria-describedby": hint ? id + "-hint" : undefined,
      });
    }
    return element.props.children
      ? React.cloneElement(
          element,
          {},
          React.Children.map(element.props.children, connect),
        )
      : element;
  }
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {React.Children.map(children, connect)}
      {hint && <small id={id + "-hint"}>{hint}</small>}
    </div>
  );
}
export function ErrorBox({ error }) {
  return error ? (
    <div role="alert" className="error-box">
      <AlertCircle size={18} />
      {error}
    </div>
  ) : null;
}
export function Quantity({ value, max = 99, onChange, disabled = false }) {
  return (
    <div className="quantity">
      <button
        type="button"
        aria-label="Giảm số lượng"
        disabled={disabled || value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <Minus size={14} />
      </button>
      <span aria-label="Số lượng">{value}</span>
      <button
        type="button"
        aria-label="Tăng số lượng"
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
export function Modal({ title, children, onClose }) {
  const ref = useRef();
  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    function key(e) {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const els = [
          ...ref.current.querySelectorAll(
            'button,a,input,textarea,select,[tabindex="0"]',
          ),
        ].filter((e) => !e.disabled);
        const first = els[0],
          last = els.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    }
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", key);
      previous?.focus();
    };
  }, []);
  return (
    <div
      className="modal-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        ref={ref}
        tabIndex={-1}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="modal-title">
          <h2>{title}</h2>
          <button className="icon-button" aria-label="Đóng" onClick={onClose}>
            <X />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}
export function Totals({ quote }) {
  return (
    <div className="totals">
      <div>
        <span>Tiền sách</span>
        <b>{money(quote.subtotal)}</b>
      </div>
      <div>
        <span>Phí vận chuyển</span>
        <b>{quote.shipping === 0 ? "Miễn phí" : money(quote.shipping)}</b>
      </div>
      {quote.discount > 0 && (
        <div className="green">
          <span>Ưu đãi {quote.couponCode}</span>
          <b>−{money(quote.discount)}</b>
        </div>
      )}
      {quote.shippingDiscount > 0 && (
        <div className="green">
          <span>Giảm phí vận chuyển</span>
          <b>−{money(quote.shippingDiscount)}</b>
        </div>
      )}
      <div className="total">
        <span>Tổng thanh toán</span>
        <strong>{money(quote.total)}</strong>
      </div>
    </div>
  );
}
