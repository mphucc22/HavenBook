import React, { useState, useEffect, useCallback } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useOutletContext,
  useNavigate,
} from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  Tags,
  Package,
  Users,
  Ticket,
  ArrowUpRight,
  ArrowRight,
  Plus,
  Search,
  Pencil,
  Trash2,
  Download,
  RefreshCw,
  LogOut,
  ArrowLeft,
  TrendingUp,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";
import {
  useApp,
  api,
  Brand,
  Field,
  ErrorBox,
  Loading,
  Empty,
  Modal,
  Status,
  Cover,
  Totals,
  money,
  date,
  states,
  payments,
  paymentStates,
} from "./core";
const menu = [
  ["", "Tổng quan", LayoutDashboard],
  ["books", "Tủ sách", BookOpen],
  ["categories", "Danh mục", Tags],
  ["orders", "Đơn hàng", Package],
  ["users", "Tài khoản", Users],
  ["coupons", "Mã ưu đãi", Ticket],
];
const titles = {
  dashboard: "Tổng quan cửa hàng",
  books: "Quản lý tủ sách",
  categories: "Danh mục sách",
  orders: "Quản lý đơn hàng",
  users: "Tài khoản người dùng",
  coupons: "Mã ưu đãi",
};
export function AdminLayout() {
  const { user, signOut, notify } = useApp();
  const [data, setData] = useState(null),
    [error, setError] = useState(""),
    [mobile, setMobile] = useState(false);
  const nav = useNavigate();
  const refresh = useCallback(async () => {
    try {
      setData(await api("/admin/data"));
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }, []);
  useEffect(() => {
    refresh();
  }, []);
  return (
    <div className="admin-shell">
      <aside className={"admin-sidebar " + (mobile ? "open" : "")}>
        <Brand small />
        <span className="sidebar-caption">KHÔNG GIAN QUẢN TRỊ</span>
        <nav>
          {menu.map(([p, label, Icon]) => (
            <NavLink
              end={!p}
              to={"/admin" + (p ? "/" + p : "")}
              onClick={() => setMobile(false)}
              key={p}
            >
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <Link to="/">
            <ArrowUpRight size={18} /> Xem nhà sách
          </Link>
          <button
            onClick={async () => {
              try {
                await signOut();
                nav("/login");
              } catch (e) {
                notify(e.message, "error");
              }
            }}
          >
            <LogOut size={18} /> Đăng xuất
          </button>
          <div className="admin-user">
            <span className="avatar">{user.name[0]}</span>
            <span>
              <b>{user.name}</b>
              <small>Quản trị viên</small>
            </span>
          </div>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-top">
          <button
            className="icon-button mobile-menu"
            aria-label="Mở menu quản trị"
            onClick={() => setMobile(!mobile)}
          >
            {mobile ? <X /> : <Menu />}
          </button>
          <span>
            HavenBook <ChevronRight size={15} /> Quản trị
          </span>
          <div>
            <span className="status-dot" /> Dữ liệu trên máy chủ{" "}
            <button
              className="icon-button"
              aria-label="Làm mới dữ liệu"
              onClick={refresh}
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </header>
        <div className="admin-content">
          <ErrorBox error={error} />
          {data ? (
            <Outlet context={{ data, refresh }} />
          ) : (
            !error && <Loading />
          )}
        </div>
      </div>
    </div>
  );
}
function csvDownload(rows, name) {
  const escape = (v) =>
    '"' +
    String(v ?? "")
      .replace(/^[=+\-@]/, "'$&")
      .replace(/"/g, '""') +
    '"';
  const blob = new Blob(
    ["\ufeff" + rows.map((r) => r.map(escape).join(",")).join("\r\n")],
    { type: "text/csv;charset=utf-8" },
  );
  const u = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = u;
  a.download = name + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
}
export function AdminPage({ type }) {
  const { data, refresh } = useOutletContext();
  const { notify, refreshCatalog, user } = useApp();
  const [search, setSearch] = useState(""),
    [filter, setFilter] = useState(""),
    [editor, setEditor] = useState(null),
    [detail, setDetail] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [page, setPage] = useState(1);
  useEffect(() => {
    setSearch("");
    setFilter("");
    setPage(1);
    setError("");
    setEditor(null);
    setDetail(null);
  }, [type]);
  useEffect(() => setPage(1), [search, filter]);
  async function mutate(fn, message) {
    setBusy(true);
    setError("");
    try {
      await fn();
      await Promise.all([refresh(), refreshCatalog()]);
      notify(message);
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  const blank = () =>
    type === "books"
      ? {
          title: "",
          author: "",
          price: 79000,
          stock: 10,
          categoryId: String(data.categories[0]?.id || ""),
          image: "",
          description: "",
          publisher: "",
          pages: 0,
          active: true,
        }
      : type === "categories"
        ? { name: "", description: "" }
        : {
            code: "",
            label: "",
            type: "percent",
            value: 10,
            minOrder: 0,
            maxUses: 100,
            active: true,
            expiresAt: "2030-12-31T23:59:59.000Z",
          };
  async function save(e) {
    e.preventDefault();
    const { id, ...body } = editor;
    if (
      await mutate(
        () =>
          api(
            "/admin/" + type + (id ? "/" + id : ""),
            id ? "PUT" : "POST",
            body,
          ),
        "Đã lưu thay đổi.",
      )
    )
      setEditor(null);
  }
  async function remove(row) {
    if (
      !window.confirm(
        type === "categories"
          ? "Xóa danh mục này? Danh mục còn sách sẽ không thể xóa."
          : type === "books"
            ? "Ẩn sách này khỏi cửa hàng? Đơn hàng cũ vẫn được giữ."
            : "Tắt mã ưu đãi này?",
      )
    )
      return;
    await mutate(
      () => api("/admin/" + type + "/" + row.id, "DELETE"),
      "Đã cập nhật.",
    );
  }
  async function status(order, value) {
    let reason;
    if (value === "cancelled") {
      reason = window.prompt(
        "Lý do cửa hàng hủy đơn:",
        "Cửa hàng không thể đáp ứng đơn",
      );
      if (reason === null) return;
    }
    const ok = await mutate(
      () =>
        api("/admin/orders/" + order.id, "PATCH", { status: value, reason }),
      "Đã cập nhật đơn hàng.",
    );
    if (ok) setDetail(null);
  }
  const next = {
    awaiting_payment: ["cancelled"],
    pending: ["confirmed", "cancelled"],
    confirmed: ["shipping", "cancelled"],
    shipping: ["delivered"],
    delivered: [],
    cancelled: [],
  };
  function exportOrders() {
    csvDownload(
      [
        [
          "Mã đơn",
          "Ngày tạo",
          "Người nhận",
          "Tổng tiền",
          "Trạng thái",
          "Thanh toán",
        ],
        ...data.orders.map((o) => [
          o.id,
          date(o.createdAt),
          o.receiverName,
          o.total,
          states[o.status],
          paymentStates[o.paymentStatus],
        ]),
      ],
      "HavenBook_DonHang",
    );
  }
  if (type === "dashboard") {
    const delivered = data.orders.filter((o) => o.status === "delivered"),
      revenue = delivered.reduce((n, o) => n + o.total, 0);
    const daily = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - 6 + i);
      const key = d.toLocaleDateString("vi-VN");
      return {
        label: d.toLocaleDateString("vi-VN", {
          day: "2-digit",
          month: "2-digit",
        }),
        n: delivered
          .filter(
            (o) => new Date(o.updatedAt).toLocaleDateString("vi-VN") === key,
          )
          .reduce((n, o) => n + o.total, 0),
      };
    });
    const max = Math.max(...daily.map((d) => d.n), 1);
    return (
      <>
        <div className="admin-heading">
          <div>
            <div className="eyebrow">MỖI NGÀY, THÊM NHỮNG CÂU CHUYỆN</div>
            <h1>Chào bạn, quản trị viên.</h1>
            <p>Đây là những gì đang diễn ra tại HavenBook.</p>
          </div>
          <Link className="btn secondary" to="/">
            <ArrowUpRight size={18} /> Xem cửa hàng
          </Link>
        </div>
        <div className="stat-grid">
          {[
            [
              BookOpen,
              "Sách đang bán",
              data.books.filter((b) => b.active !== false).length,
              "books",
            ],
            [Package, "Tổng đơn hàng", data.orders.length, "orders"],
            [
              Users,
              "Bạn đọc",
              data.users.filter((u) => u.role === "user").length,
              "users",
            ],
            [TrendingUp, "Doanh thu đơn đã giao", money(revenue), "orders"],
          ].map(([Icon, label, value, p]) => (
            <Link to={"/admin/" + p} className="stat-card" key={label}>
              <div>
                <span>{label}</span>
                <Icon size={22} />
              </div>
              <strong>{value}</strong>
              <small>
                Xem chi tiết <ArrowUpRight size={14} />
              </small>
            </Link>
          ))}
        </div>
        <div className="dashboard-grid">
          <section className="panel chart-panel">
            <div className="section-heading">
              <div>
                <h2>Doanh thu 7 ngày</h2>
                <p>Ghi nhận theo thời điểm đơn được giao</p>
              </div>
              <span className="badge">VND</span>
            </div>
            <div className="bar-chart">
              {daily.map((d) => (
                <div key={d.label}>
                  <small>{d.n ? money(d.n) : "0"}</small>
                  <span style={{ height: Math.max(3, (d.n / max) * 145) }} />
                  <b>{d.label}</b>
                </div>
              ))}
            </div>
          </section>
          <section className="panel attention-panel">
            <h2>Cần bạn xử lý</h2>
            {[
              [
                "Đơn chờ xác nhận",
                data.orders.filter((o) => o.status === "pending").length,
                "orders",
              ],
              [
                "Đơn chờ thanh toán",
                data.orders.filter((o) => o.status === "awaiting_payment")
                  .length,
                "orders",
              ],
              [
                "Sách sắp hết (≤ 5)",
                data.books.filter((b) => b.active !== false && b.stock <= 5)
                  .length,
                "books",
              ],
            ].map(([label, n, p]) => (
              <Link key={label} to={"/admin/" + p}>
                <span>{label}</span>
                <b>{n}</b>
                <ChevronRight size={16} />
              </Link>
            ))}
            <p>
              Thanh toán ví và thẻ là giao dịch thử nghiệm. Doanh thu hiển thị
              phục vụ bài tập.
            </p>
          </section>
        </div>
        <section className="panel">
          <div className="section-heading">
            <h2>Đơn hàng gần đây</h2>
            <Link className="text-link" to="/admin/orders">
              Tất cả đơn <ArrowRight size={16} />
            </Link>
          </div>
          {!data.orders.length ? (
            <Empty
              title="Cửa hàng chưa có đơn hàng"
              text="Dùng tài khoản khách để đặt một đơn thử nghiệm."
              action="Mở nhà sách"
              to="/"
            />
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Mã đơn</th>
                    <th>Người nhận</th>
                    <th>Tổng tiền</th>
                    <th>Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {[...data.orders]
                    .reverse()
                    .slice(0, 5)
                    .map((o) => (
                      <tr key={o.id}>
                        <td>
                          <Link to="/admin/orders">{o.id}</Link>
                        </td>
                        <td>{o.receiverName}</td>
                        <td>{money(o.total)}</td>
                        <td>
                          <Status value={o.status} />
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </>
    );
  }
  let rows =
    type === "books"
      ? data.books
      : type === "categories"
        ? data.categories
        : type === "orders"
          ? [...data.orders].reverse()
          : type === "users"
            ? data.users
            : data.coupons;
  rows = rows.filter(
    (r) =>
      (!search ||
        [
          r.title,
          r.author,
          r.name,
          r.email,
          r.code,
          r.label,
          r.id,
          r.receiverName,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(search.toLowerCase())) &&
      (!filter ||
        (type === "orders"
          ? r.status === filter
          : filter === "active"
            ? r.active !== false
            : r.active === false)),
  );
  return (
    <>
      <div className="admin-heading">
        <div>
          <div className="eyebrow">HAVENBOOK / QUẢN LÝ</div>
          <h1>{titles[type]}</h1>
          <p>
            {type === "books"
              ? "Chăm chút từng cuốn sách trên kệ."
              : type === "orders"
                ? "Theo dõi đơn hàng và cập nhật đúng tiến độ."
                : "Quản lý dữ liệu cửa hàng tại một nơi."}
          </p>
        </div>
        {["books", "categories", "coupons"].includes(type) && (
          <button
            className="btn"
            onClick={() => {
              setError("");
              setEditor(blank());
            }}
          >
            <Plus size={18} />{" "}
            {type === "books"
              ? "Thêm sách"
              : type === "categories"
                ? "Thêm danh mục"
                : "Tạo mã ưu đãi"}
          </button>
        )}
        {type === "orders" && (
          <button className="btn secondary" onClick={exportOrders}>
            <Download size={17} /> Xuất CSV
          </button>
        )}
      </div>
      <ErrorBox error={!editor ? error : ""} />
      <section className="panel admin-table-panel">
        <div className="admin-toolbar">
          <div className="table-search">
            <Search size={18} />
            <input
              aria-label="Tìm trong bảng"
              placeholder="Tìm kiếm…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {type !== "categories" && (
            <select
              aria-label="Lọc trạng thái"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="">Tất cả trạng thái</option>
              {type === "orders" ? (
                Object.entries(states).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))
              ) : (
                <>
                  <option value="active">Đang hoạt động</option>
                  <option value="inactive">Đã tắt / ẩn</option>
                </>
              )}
            </select>
          )}
          <span>{rows.length} kết quả</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {(type === "books"
                  ? [
                      "Sách",
                      "Danh mục",
                      "Giá bán",
                      "Tồn kho",
                      "Trạng thái",
                      "Thao tác",
                    ]
                  : type === "categories"
                    ? ["Tên danh mục", "Mô tả", "Số sách", "Thao tác"]
                    : type === "orders"
                      ? [
                          "Mã đơn / Ngày",
                          "Người nhận",
                          "Tổng tiền",
                          "Thanh toán",
                          "Trạng thái",
                          "Thao tác",
                        ]
                      : type === "users"
                        ? [
                            "Tài khoản",
                            "Email",
                            "Vai trò",
                            "Trạng thái",
                            "Thao tác",
                          ]
                        : [
                            "Mã ưu đãi",
                            "Nội dung",
                            "Điều kiện",
                            "Lượt dùng",
                            "Hạn dùng",
                            "Thao tác",
                          ]
                ).map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.slice((page - 1) * 12, page * 12).map((r) => (
                <tr key={r.id}>
                  {type === "books" ? (
                    <>
                      <td>
                        <div className="table-book">
                          <Cover book={r} />
                          <span>
                            <b>{r.title}</b>
                            <small>{r.author}</small>
                          </span>
                        </div>
                      </td>
                      <td>
                        {
                          data.categories.find(
                            (c) => String(c.id) === r.categoryId,
                          )?.name
                        }
                      </td>
                      <td className="nowrap">{money(r.price)}</td>
                      <td>
                        <span className={r.stock <= 5 ? "danger" : ""}>
                          {r.stock}
                        </span>
                      </td>
                      <td>
                        <span
                          className={
                            "badge " +
                            (r.active !== false
                              ? "status-confirmed"
                              : "status-cancelled")
                          }
                        >
                          {r.active !== false ? "Đang bán" : "Đã ẩn"}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            className="icon-button"
                            aria-label={"Sửa " + r.title}
                            onClick={() => {
                              setError("");
                              setEditor({ ...r });
                            }}
                          >
                            <Pencil size={17} />
                          </button>
                          <button
                            disabled={busy || r.active === false}
                            className="icon-button danger"
                            aria-label={"Ẩn " + r.title}
                            onClick={() => remove(r)}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </>
                  ) : type === "categories" ? (
                    <>
                      <td>
                        <b>{r.name}</b>
                      </td>
                      <td>{r.description}</td>
                      <td>
                        {
                          data.books.filter(
                            (b) => b.categoryId === String(r.id),
                          ).length
                        }
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            className="icon-button"
                            aria-label={"Sửa " + r.name}
                            onClick={() => setEditor({ ...r })}
                          >
                            <Pencil size={17} />
                          </button>
                          <button
                            className="icon-button danger"
                            disabled={busy}
                            aria-label={"Xóa " + r.name}
                            onClick={() => remove(r)}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </>
                  ) : type === "orders" ? (
                    <>
                      <td>
                        <b>{r.id}</b>
                        <small>{date(r.createdAt)}</small>
                      </td>
                      <td>
                        {r.receiverName}
                        <small>{r.receiverPhone}</small>
                      </td>
                      <td className="nowrap">{money(r.total)}</td>
                      <td>
                        {payments[r.paymentMethod]}
                        <small>{paymentStates[r.paymentStatus]}</small>
                      </td>
                      <td>
                        <Status value={r.status} />
                      </td>
                      <td>
                        <button
                          className="btn secondary small-btn"
                          onClick={() => setDetail(r)}
                        >
                          Chi tiết
                        </button>
                      </td>
                    </>
                  ) : type === "users" ? (
                    <>
                      <td>
                        <b>{r.name}</b>
                        <small>{r.loyaltyPoints || 0} điểm</small>
                      </td>
                      <td>{r.email}</td>
                      <td>
                        {r.role === "admin" ? "Quản trị viên" : "Khách hàng"}
                      </td>
                      <td>
                        <span
                          className={
                            "badge " +
                            (r.active !== false
                              ? "status-confirmed"
                              : "status-cancelled")
                          }
                        >
                          {r.active !== false ? "Hoạt động" : "Đã khóa"}
                        </span>
                      </td>
                      <td>
                        {r.id === user.id ? (
                          <small>Bạn đang đăng nhập</small>
                        ) : (
                          <div className="user-actions">
                            <button
                              className="btn secondary small-btn"
                              disabled={busy}
                              onClick={() => {
                                if (
                                  window.confirm(
                                    r.active !== false
                                      ? "Khóa tài khoản này?"
                                      : "Mở khóa tài khoản này?",
                                  )
                                )
                                  mutate(
                                    () =>
                                      api("/admin/users/" + r.id, "PATCH", {
                                        role: r.role,
                                        active: r.active === false,
                                      }),
                                    "Đã cập nhật tài khoản.",
                                  );
                              }}
                            >
                              {r.active !== false ? "Khóa" : "Mở khóa"}
                            </button>
                            <button
                              className="text-link"
                              disabled={busy}
                              onClick={() => {
                                if (
                                  window.confirm(
                                    "Đổi vai trò của " + r.email + "?",
                                  )
                                )
                                  mutate(
                                    () =>
                                      api("/admin/users/" + r.id, "PATCH", {
                                        role:
                                          r.role === "user" ? "admin" : "user",
                                        active: r.active,
                                      }),
                                    "Đã đổi vai trò.",
                                  );
                              }}
                            >
                              Đổi quyền
                            </button>
                          </div>
                        )}
                      </td>
                    </>
                  ) : (
                    <>
                      <td>
                        <code>{r.code}</code>
                        <small>{r.active ? "Đang bật" : "Đã tắt"}</small>
                      </td>
                      <td>{r.label}</td>
                      <td>
                        {r.minOrder ? "Từ " + money(r.minOrder) : "Mọi đơn"}
                      </td>
                      <td>
                        {r.usedCount}/{r.maxUses || "∞"}
                      </td>
                      <td>
                        {new Date(r.expiresAt).toLocaleDateString("vi-VN")}
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            className="icon-button"
                            aria-label={"Sửa " + r.code}
                            onClick={() => setEditor({ ...r })}
                          >
                            <Pencil size={17} />
                          </button>
                          <button
                            className="icon-button danger"
                            disabled={busy || !r.active}
                            aria-label={"Tắt " + r.code}
                            onClick={() => remove(r)}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!rows.length && (
          <Empty
            title="Chưa có kết quả"
            text="Thử tìm kiếm khác hoặc thêm dữ liệu mới."
            action={null}
          />
        )}
        <div className="table-footer">
          <span>
            Hiển thị{" "}
            {rows.length ? Math.min((page - 1) * 12 + 1, rows.length) : 0}–
            {Math.min(page * 12, rows.length)} / {rows.length}
          </span>
          <div>
            <button
              className="btn secondary small-btn"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              Trước
            </button>
            <button
              className="btn secondary small-btn"
              disabled={page * 12 >= rows.length}
              onClick={() => setPage(page + 1)}
            >
              Sau
            </button>
          </div>
        </div>
      </section>
      {editor && (
        <Modal
          title={
            (editor.id ? "Chỉnh sửa " : "Thêm ") +
            (type === "books"
              ? "sách"
              : type === "categories"
                ? "danh mục"
                : "mã ưu đãi")
          }
          onClose={() => setEditor(null)}
        >
          <ErrorBox error={error} />
          <form onSubmit={save}>
            {type === "books" ? (
              <>
                <Field label="Tên sách">
                  <input
                    required
                    minLength={2}
                    maxLength={160}
                    value={editor.title}
                    onChange={(e) =>
                      setEditor({ ...editor, title: e.target.value })
                    }
                  />
                </Field>
                <div className="form-grid">
                  <Field label="Tác giả">
                    <input
                      required
                      minLength={2}
                      value={editor.author}
                      onChange={(e) =>
                        setEditor({ ...editor, author: e.target.value })
                      }
                    />
                  </Field>
                  <Field label="Danh mục">
                    <select
                      value={editor.categoryId}
                      onChange={(e) =>
                        setEditor({ ...editor, categoryId: e.target.value })
                      }
                    >
                      {data.categories.map((c) => (
                        <option value={c.id} key={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
                <div className="form-grid">
                  <Field label="Giá bán (VND)">
                    <input
                      type="number"
                      min={1000}
                      max={10000000}
                      step={1}
                      required
                      value={editor.price}
                      onChange={(e) =>
                        setEditor({ ...editor, price: Number(e.target.value) })
                      }
                    />
                  </Field>
                  <Field label="Tồn kho khả dụng">
                    <input
                      type="number"
                      min={0}
                      max={100000}
                      step={1}
                      required
                      value={editor.stock}
                      onChange={(e) =>
                        setEditor({ ...editor, stock: Number(e.target.value) })
                      }
                    />
                  </Field>
                </div>
                <Field
                  label="URL ảnh bìa"
                  hint="Để trống để dùng bìa chữ dự phòng."
                >
                  <input
                    type="url"
                    value={editor.image}
                    onChange={(e) =>
                      setEditor({ ...editor, image: e.target.value })
                    }
                  />
                </Field>
                <div className="form-grid">
                  <Field label="Nhà xuất bản">
                    <input
                      value={editor.publisher || ""}
                      onChange={(e) =>
                        setEditor({ ...editor, publisher: e.target.value })
                      }
                    />
                  </Field>
                  <Field label="Số trang">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={editor.pages || 0}
                      onChange={(e) =>
                        setEditor({ ...editor, pages: Number(e.target.value) })
                      }
                    />
                  </Field>
                </div>
                <Field label="Mô tả">
                  <textarea
                    maxLength={4000}
                    value={editor.description}
                    onChange={(e) =>
                      setEditor({ ...editor, description: e.target.value })
                    }
                  />
                </Field>
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={editor.active !== false}
                    onChange={(e) =>
                      setEditor({ ...editor, active: e.target.checked })
                    }
                  />{" "}
                  Hiển thị sách trên cửa hàng
                </label>
              </>
            ) : type === "categories" ? (
              <>
                <Field label="Tên danh mục">
                  <input
                    required
                    minLength={2}
                    value={editor.name}
                    onChange={(e) =>
                      setEditor({ ...editor, name: e.target.value })
                    }
                  />
                </Field>
                <Field label="Mô tả">
                  <textarea
                    value={editor.description}
                    onChange={(e) =>
                      setEditor({ ...editor, description: e.target.value })
                    }
                  />
                </Field>
              </>
            ) : (
              <>
                <div className="form-grid">
                  <Field label="Mã ưu đãi">
                    <input
                      required
                      value={editor.code}
                      onChange={(e) =>
                        setEditor({
                          ...editor,
                          code: e.target.value.toUpperCase(),
                        })
                      }
                    />
                  </Field>
                  <Field label="Loại ưu đãi">
                    <select
                      value={editor.type}
                      onChange={(e) =>
                        setEditor({ ...editor, type: e.target.value, value: 0 })
                      }
                    >
                      <option value="percent">Phần trăm</option>
                      <option value="fixed">Số tiền</option>
                      <option value="shipping">Miễn phí giao hàng</option>
                    </select>
                  </Field>
                </div>
                <Field label="Tên ưu đãi">
                  <input
                    required
                    value={editor.label}
                    onChange={(e) =>
                      setEditor({ ...editor, label: e.target.value })
                    }
                  />
                </Field>
                <div className="form-grid">
                  <Field
                    label={
                      editor.type === "percent" ? "Giảm (%)" : "Giá trị (VND)"
                    }
                  >
                    <input
                      type="number"
                      min={0}
                      max={editor.type === "percent" ? 100 : 10000000}
                      step={1}
                      disabled={editor.type === "shipping"}
                      required
                      value={editor.value}
                      onChange={(e) =>
                        setEditor({ ...editor, value: Number(e.target.value) })
                      }
                    />
                  </Field>
                  <Field label="Đơn tối thiểu (VND)">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      required
                      value={editor.minOrder}
                      onChange={(e) =>
                        setEditor({
                          ...editor,
                          minOrder: Number(e.target.value),
                        })
                      }
                    />
                  </Field>
                </div>
                <div className="form-grid">
                  <Field label="Giới hạn lượt (0 = không giới hạn)">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      required
                      value={editor.maxUses}
                      onChange={(e) =>
                        setEditor({
                          ...editor,
                          maxUses: Number(e.target.value),
                        })
                      }
                    />
                  </Field>
                  <Field label="Ngày hết hạn (23:59 UTC)">
                    <input
                      type="date"
                      required
                      value={editor.expiresAt.slice(0, 10)}
                      onChange={(e) =>
                        setEditor({
                          ...editor,
                          expiresAt: e.target.value + "T23:59:59.000Z",
                        })
                      }
                    />
                  </Field>
                </div>
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={editor.active}
                    onChange={(e) =>
                      setEditor({ ...editor, active: e.target.checked })
                    }
                  />{" "}
                  Bật mã ưu đãi
                </label>
              </>
            )}
            <div className="modal-actions">
              <button
                type="button"
                className="btn secondary"
                onClick={() => setEditor(null)}
              >
                Đóng
              </button>
              <button className="btn" disabled={busy}>
                {busy ? "Đang lưu…" : "Lưu thay đổi"}
              </button>
            </div>
          </form>
        </Modal>
      )}
      {detail && (
        <Modal title={"Đơn " + detail.id} onClose={() => setDetail(null)}>
          <ErrorBox error={error} />
          <div className="order-card-head">
            <Status value={detail.status} />
            <small>{date(detail.createdAt)}</small>
          </div>
          <p>
            <b>{detail.receiverName}</b> · {detail.receiverPhone}
            <br />
            {detail.shippingAddress}
          </p>
          <p>
            {payments[detail.paymentMethod]} ·{" "}
            {paymentStates[detail.paymentStatus]}
          </p>
          {detail.note && <p>Ghi chú: {detail.note}</p>}
          {detail.items.map((i) => (
            <div className="order-line" key={i.bookId}>
              <Cover book={i} />
              <span>
                <b>{i.title}</b>
                <small>
                  {i.quantity} × {money(i.price)}
                </small>
              </span>
            </div>
          ))}
          <Totals quote={detail} />
          <h3>Chuyển trạng thái</h3>
          <div className="modal-actions">
            {next[detail.status]?.length ? (
              next[detail.status].map((s) => (
                <button
                  disabled={busy}
                  key={s}
                  className={
                    "btn " + (s === "cancelled" ? "secondary danger" : "")
                  }
                  onClick={() => status(detail, s)}
                >
                  {states[s]}
                </button>
              ))
            ) : (
              <p>Đơn đã kết thúc, không thể đổi trạng thái.</p>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
