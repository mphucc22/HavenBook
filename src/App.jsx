import React, { useState, useEffect } from "react";
import {
  Routes,
  Route,
  Link,
  NavLink,
  Outlet,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  Search,
  ShoppingBag,
  UserRound,
  Menu,
  X,
  ArrowUpRight,
  ArrowRight,
  Truck,
  BookOpen,
  ShieldCheck,
  LogOut,
  LayoutDashboard,
  ChevronDown,
} from "lucide-react";
import { Brand, useApp, Loading, Empty } from "./core";
import { Home, Catalog, BookDetail, Support } from "./catalog";
import {
  Auth,
  Profile,
  Cart,
  Checkout,
  Orders,
  OrderDetail,
  Payment,
} from "./shopping";
import { AdminLayout, AdminPage } from "./admin";
function Guard({ admin = false }) {
  const { user, ready } = useApp();
  const location = useLocation();
  if (!ready) return <Loading />;
  if (!user)
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (admin && user.role !== "admin") return <Navigate to="/" replace />;
  return <Outlet />;
}
function Layout() {
  const { user, cart, signOut, notify } = useApp();
  const [search, setSearch] = useState(""),
    [menu, setMenu] = useState(false);
  const navigate = useNavigate(),
    location = useLocation();
  useEffect(() => setMenu(false), [location.pathname, location.search]);
  const count = cart.reduce((n, i) => n + i.quantity, 0);
  return (
    <>
      <a className="skip" href="#main">
        Chuyển đến nội dung
      </a>
      <div className="announcement">
        <span>Mở một trang sách. Mở thêm một thế giới.</span>
        <span>
          <Truck size={14} /> Miễn phí giao hàng từ 299.000đ
        </span>
      </div>
      <header className="header">
        <div className="container header-main">
          <Brand />
          <form
            className="search-bar"
            onSubmit={(e) => {
              e.preventDefault();
              navigate("/books?q=" + encodeURIComponent(search));
            }}
          >
            <Search size={19} />
            <input
              aria-label="Tìm sách"
              placeholder="Tìm tên sách, tác giả bạn yêu thích…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button aria-label="Tìm kiếm" type="submit">
              <ArrowRight size={18} />
            </button>
          </form>
          <div className="header-tools">
            {user ? (
              <Link className="account-link" to="/account">
                <UserRound size={22} />
                <span>
                  Xin chào,<b>{user.name.split(" ").at(-1)}</b>
                </span>
              </Link>
            ) : (
              <Link className="account-link" to="/login">
                <UserRound size={22} />
                <span>
                  Tài khoản<b>Đăng nhập</b>
                </span>
              </Link>
            )}
            <Link
              className="cart-link"
              to="/cart"
              aria-label={"Giỏ hàng, " + count + " sản phẩm"}
            >
              <ShoppingBag size={23} />
              {count > 0 && <span>{count}</span>}
            </Link>
            <button
              className="icon-button mobile-menu"
              aria-label="Mở menu"
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        <div className={"nav-row " + (menu ? "open" : "")}>
          <nav className="container nav">
            <div>
              <NavLink to="/" end>
                Trang chủ
              </NavLink>
              <NavLink to="/books">Khám phá sách</NavLink>
              <NavLink to="/categories">
                Danh mục <ChevronDown size={13} />
              </NavLink>
              <NavLink to="/offers">
                Ưu đãi hôm nay <span className="nav-dot" />
              </NavLink>
              <NavLink to="/support/about">Về HavenBook</NavLink>
            </div>
            <div>
              {user?.role === "admin" && (
                <Link to="/admin">
                  <LayoutDashboard size={15} /> Quản trị
                </Link>
              )}
              {user && (
                <button
                  onClick={async () => {
                    try {
                      await signOut();
                      navigate("/");
                    } catch (e) {
                      notify(e.message, "error");
                    }
                  }}
                >
                  <LogOut size={15} /> Đăng xuất
                </button>
              )}
              <Link to="/orders">
                Đơn hàng của tôi <ArrowUpRight size={15} />
              </Link>
            </div>
          </nav>
        </div>
      </header>
      <main id="main">
        <Outlet />
      </main>
      <footer className="footer">
        <div className="container footer-grid">
          <div>
            <Brand />
            <p>
              Một góc nhỏ cho những tâm hồn lớn.
              <br />
              Cùng bạn tìm thấy cuốn sách tiếp theo.
            </p>
            <span className="footer-caption">
              ĐỌC CHẬM LẠI, HIỂU NHIỀU HƠN.
            </span>
          </div>
          <div>
            <h4>Khám phá</h4>
            <Link to="/books">Tất cả sách</Link>
            <Link to="/categories">Danh mục sách</Link>
            <Link to="/offers">Ưu đãi dành cho bạn</Link>
          </div>
          <div>
            <h4>Hỗ trợ bạn đọc</h4>
            <Link to="/support/shipping">Giao hàng & đổi trả</Link>
            <Link to="/support/payment">Hướng dẫn thanh toán</Link>
            <Link to="/support/terms">Điều khoản & bảo mật</Link>
          </div>
          <div>
            <h4>Góc của bạn</h4>
            <Link to="/account">Thông tin tài khoản</Link>
            <Link to="/orders">Theo dõi đơn hàng</Link>
            <Link to="/support/about">Về HavenBook</Link>
            <p className="demo-note">
              Dự án học tập · Dữ liệu mẫu
              <br />
              Thanh toán trực tuyến ở chế độ thử nghiệm.
            </p>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} HavenBook. Đọc để khám phá.</span>
          <span>
            Được làm với tình yêu dành cho sách <BookOpen size={14} />
          </span>
        </div>
      </footer>
    </>
  );
}
class ErrorBoundary extends React.Component {
  constructor(p) {
    super(p);
    this.state = { error: false };
  }
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    if (this.state.error)
      return (
        <div className="empty">
          <h2>Trang gặp sự cố</h2>
          <p>Vui lòng tải lại để tiếp tục.</p>
          <button className="btn" onClick={() => window.location.reload()}>
            Tải lại
          </button>
        </div>
      );
    return this.props.children;
  }
}
export default function App() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);
  return (
    <ErrorBoundary>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="books" element={<Catalog />} />
          <Route path="categories" element={<Catalog categoriesOnly />} />
          <Route path="offers" element={<Support offers />} />
          <Route path="books/:id" element={<BookDetail />} />
          <Route path="login" element={<Auth />} />
          <Route path="register" element={<Auth register />} />
          <Route path="support/:slug" element={<Support />} />
          <Route element={<Guard />}>
            <Route path="account" element={<Profile />} />
            <Route path="cart" element={<Cart />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="orders" element={<Orders />} />
            <Route path="orders/:id" element={<OrderDetail />} />
            <Route path="payment/:id" element={<Payment />} />
          </Route>
          <Route
            path="*"
            element={
              <Empty
                title="Trang này chưa có trên kệ"
                text="Có thể đường dẫn đã thay đổi. Hãy tiếp tục khám phá sách nhé."
              />
            }
          />
        </Route>
        <Route element={<Guard admin />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminPage type="dashboard" />} />
            {["books", "categories", "orders", "users", "coupons"].map((p) => (
              <Route key={p} path={p} element={<AdminPage type={p} />} />
            ))}
          </Route>
        </Route>
      </Routes>
    </ErrorBoundary>
  );
}
