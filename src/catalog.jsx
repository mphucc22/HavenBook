import React, { useState, useMemo, useEffect } from "react";
import {
  Link,
  useSearchParams,
  useParams,
  useNavigate,
} from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Truck,
  ShieldCheck,
  Headphones,
  Search,
  SlidersHorizontal,
  Star,
  Leaf,
  Sparkles,
  ShoppingBag,
  Check,
  ArrowLeft,
} from "lucide-react";
import {
  useApp,
  BookCard,
  Cover,
  Empty,
  Loading,
  Quantity,
  money,
  ErrorBox,
} from "./core";
export function Home() {
  const { catalog, ready, catalogError, refreshCatalog } = useApp();
  const featured = catalog.books.slice(0, 3);
  const popular = [...catalog.books]
    .sort((a, b) => (b.sold || 0) - (a.sold || 0))
    .slice(0, 5);
  return (
    <>
      <section className="hero container">
        <div className="hero-copy">
          <div className="eyebrow">
            <span /> GÓC NHỎ CHO NGƯỜI YÊU SÁCH
          </div>
          <h1>
            Một trang sách,
            <br />
            một <em>thế giới mới.</em>
          </h1>
          <p>
            Tìm một câu chuyện để đắm chìm, một ý tưởng để bắt đầu.
            <br className="desktop" /> Cuốn sách dành cho bạn đang ở đây.
          </p>
          <div className="hero-actions">
            <Link className="btn" to="/books">
              Khám phá tủ sách <ArrowUpRight size={19} />
            </Link>
            <Link className="text-link" to="/books?sort=bestseller">
              Sách được yêu thích <ArrowRight size={16} />
            </Link>
          </div>
          <div className="hero-bottom">
            <span className="tiny-avatars">
              <i>P</i>
              <i>M</i>
              <i>L</i>
            </span>
            <span>
              <b>Đọc theo cách của bạn</b>
              <small>60 đầu sách · 12 thế giới để khám phá</small>
            </span>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-orbit" />
          <span className="visual-label">
            YOUR NEXT CHAPTER
            <br />
            STARTS HERE.
          </span>
          <div className="hero-books">
            {featured.map((b, i) => (
              <Link
                key={b.id}
                to={"/books/" + b.id}
                className={"hero-book hb-" + i}
              >
                <Cover book={b} />
              </Link>
            ))}
          </div>
          <div className="hero-stamp">
            <BookOpen size={22} />
            <span>
              CHỌN MỘT CUỐN
              <br />
              <b>mở ngàn điều hay</b>
            </span>
          </div>
          <span className="hero-spark">✧</span>
          <span className="visual-bottom">THE HAVENBOOK SELECTION / 01</span>
        </div>
      </section>
      <section className="perks container">
        {[
          [Truck, "Giao hàng tận nơi", "Miễn phí từ 299.000đ"],
          [BookOpen, "Chọn sách dễ dàng", "Tìm theo tác giả, thể loại"],
          [ShieldCheck, "Mua sắm rõ ràng", "Theo dõi từng đơn hàng"],
          [Leaf, "Nuôi dưỡng thói quen", "Mỗi ngày một trang sách"],
        ].map(([Icon, title, sub]) => (
          <div key={title}>
            <Icon size={25} />
            <span>
              <b>{title}</b>
              <small>{sub}</small>
            </span>
          </div>
        ))}
      </section>
      <section className="container section">
        <div className="section-heading">
          <div>
            <div className="eyebrow">THEO DÒNG TÒ MÒ CỦA BẠN</div>
            <h2>Hôm nay, bạn muốn đọc gì?</h2>
          </div>
          <Link className="text-link" to="/categories">
            Tất cả danh mục <ArrowRight size={17} />
          </Link>
        </div>
        <div className="category-strip">
          {catalog.categories.slice(0, 6).map((c, i) => (
            <Link key={c.id} to={"/books?category=" + c.id}>
              <span className={"category-illustration tone-" + i}>
                {["Aa", "↗", "♡", "IV", "{}", "✦"][i]}
              </span>
              <b>{c.name}</b>
              <small>
                {
                  catalog.books.filter((b) => b.categoryId === String(c.id))
                    .length
                }{" "}
                đầu sách <ArrowUpRight size={13} />
              </small>
            </Link>
          ))}
        </div>
      </section>
      <section className="container section">
        <div className="section-heading">
          <div>
            <div className="eyebrow">NHỮNG CUỐN SÁCH ĐÁNG ĐỌC</div>
            <h2>Trên kệ được yêu thích</h2>
          </div>
          <Link className="text-link" to="/books?sort=bestseller">
            Xem tất cả <ArrowRight size={17} />
          </Link>
        </div>
        <ErrorBox error={catalogError} />
        {catalogError && (
          <button className="btn secondary" onClick={refreshCatalog}>
            Tải lại danh sách sách
          </button>
        )}
        {!ready ? (
          <Loading />
        ) : (
          <div className="book-grid">
            {popular.map((b) => (
              <BookCard key={b.id} book={b} />
            ))}
          </div>
        )}
      </section>
      <section className="container reading-banner">
        <div>
          <div className="eyebrow">DÀNH MỘT KHOẢNG LẶNG CHO MÌNH</div>
          <h2>
            Đặt điện thoại xuống.
            <br />
            Mở một cuốn sách lên.
          </h2>
          <p>Một chút bình yên, từ những điều rất nhỏ.</p>
          <Link className="btn light" to="/books?category=3">
            Tìm cảm hứng mới <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="reading-quote">
          <span>“</span>
          <p>
            Mỗi cuốn sách
            <br />
            là một cuộc hẹn
            <br />
            <em>với chính mình.</em>
          </p>
          <BookOpen size={58} />
        </div>
      </section>
      <section className="container section">
        <div className="section-heading">
          <div>
            <div className="eyebrow">THÊM MỘT CHƯƠNG MỚI</div>
            <h2>Tiếp tục khám phá</h2>
          </div>
          <Link className="text-link" to="/books?sort=newest">
            Toàn bộ tủ sách <ArrowRight size={17} />
          </Link>
        </div>
        <div className="book-grid">
          {catalog.books.slice(10, 15).map((b) => (
            <BookCard key={b.id} book={b} />
          ))}
        </div>
      </section>
    </>
  );
}
export function Catalog({ categoriesOnly = false }) {
  const { catalog, ready, catalogError, refreshCatalog } = useApp();
  const [params, setParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const q = params.get("q") || "",
    category = params.get("category") || "",
    sort = params.get("sort") || "featured",
    price = params.get("price") || "";
  useEffect(() => setPage(1), [q, category, sort, price]);
  function set(key, value) {
    const p = new URLSearchParams(params);
    value ? p.set(key, value) : p.delete(key);
    setParams(p);
  }
  const list = useMemo(() => {
    const normalize = (s) =>
      s
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/đ/g, "d");
    let books = catalog.books.filter(
      (b) =>
        (!q || normalize(b.title + " " + b.author).includes(normalize(q))) &&
        (!category || b.categoryId === category) &&
        (!price ||
          (price === "low"
            ? b.price < 100000
            : price === "mid"
              ? b.price >= 100000 && b.price <= 200000
              : b.price > 200000)),
    );
    if (sort === "price-asc") books.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") books.sort((a, b) => b.price - a.price);
    if (sort === "bestseller")
      books.sort((a, b) => (b.sold || 0) - (a.sold || 0));
    if (sort === "newest")
      books.sort((a, b) =>
        (b.createdAt || "").localeCompare(a.createdAt || ""),
      );
    return books;
  }, [catalog, q, category, sort, price]);
  if (categoriesOnly)
    return (
      <div className="container page">
        <div className="page-heading">
          <div className="eyebrow">MỖI DANH MỤC, MỘT THẾ GIỚI</div>
          <h1>Tủ sách của bạn</h1>
          <p>Đi theo sở thích, hoặc thử một điều hoàn toàn mới.</p>
        </div>
        <div className="categories-grid">
          {catalog.categories.map((c, i) => (
            <Link
              to={"/books?category=" + c.id}
              key={c.id}
              className={"category-tile tone-" + (i % 6)}
            >
              <span className="tile-number">
                {String(i + 1).padStart(2, "0")}
              </span>
              <BookOpen size={32} />
              <h2>{c.name}</h2>
              <p>{c.description}</p>
              <span>
                {
                  catalog.books.filter((b) => b.categoryId === String(c.id))
                    .length
                }{" "}
                đầu sách <ArrowRight size={17} />
              </span>
            </Link>
          ))}
        </div>
      </div>
    );
  return (
    <div className="container page">
      <div className="breadcrumb">
        <Link to="/">Trang chủ</Link>
        <span>/</span>Khám phá sách
      </div>
      <div className="page-heading">
        <div className="eyebrow">MỘT CUỐN SÁCH CHO MỌI TÂM TRẠNG</div>
        <h1>
          {category
            ? catalog.categories.find((c) => String(c.id) === category)?.name ||
              "Khám phá sách"
            : "Khám phá tủ sách"}
        </h1>
        <p>
          {q
            ? "Kết quả tìm kiếm cho “" + q + "”"
            : "Những câu chuyện, kiến thức và cảm hứng đang chờ bạn."}
        </p>
      </div>
      <div className="catalog-layout">
        <aside className="filter-panel">
          <h3>
            <SlidersHorizontal size={18} /> Lọc tủ sách
          </h3>
          <h4>Thể loại</h4>
          <button
            className={!category ? "selected" : ""}
            onClick={() => set("category", "")}
          >
            Tất cả sách <small>{catalog.books.length}</small>
          </button>
          {catalog.categories.map((c) => (
            <button
              key={c.id}
              className={category === String(c.id) ? "selected" : ""}
              onClick={() => set("category", String(c.id))}
            >
              {c.name}
              <small>
                {
                  catalog.books.filter((b) => b.categoryId === String(c.id))
                    .length
                }
              </small>
            </button>
          ))}
          <h4>Khoảng giá</h4>
          <select
            aria-label="Khoảng giá"
            value={price}
            onChange={(e) => set("price", e.target.value)}
          >
            <option value="">Tất cả mức giá</option>
            <option value="low">Dưới 100.000đ</option>
            <option value="mid">100.000đ – 200.000đ</option>
            <option value="high">Trên 200.000đ</option>
          </select>
          {(q || category || price) && (
            <button className="reset-filter" onClick={() => setParams({})}>
              Xóa bộ lọc
            </button>
          )}
        </aside>
        <div className="catalog-results">
          <div className="catalog-toolbar">
            <span>
              Tìm thấy <b>{list.length}</b> đầu sách
            </span>
            <select
              aria-label="Sắp xếp sách"
              value={sort}
              onChange={(e) => set("sort", e.target.value)}
            >
              <option value="featured">Dành cho bạn</option>
              <option value="bestseller">Được yêu thích</option>
              <option value="newest">Mới lên kệ</option>
              <option value="price-asc">Giá tăng dần</option>
              <option value="price-desc">Giá giảm dần</option>
            </select>
          </div>
          <ErrorBox error={catalogError} />
          {catalogError && (
            <button className="btn" onClick={refreshCatalog}>
              Thử lại
            </button>
          )}
          {!ready ? (
            <Loading />
          ) : !list.length ? (
            <Empty
              title="Chưa tìm thấy cuốn sách này"
              text="Thử từ khóa ngắn hơn hoặc xóa bớt bộ lọc."
              action={null}
            />
          ) : (
            <>
              <div className="book-grid catalog-books">
                {list.slice((page - 1) * 12, page * 12).map((b) => (
                  <BookCard key={b.id} book={b} />
                ))}
              </div>
              {list.length > 12 && (
                <nav className="pagination" aria-label="Phân trang">
                  {Array.from(
                    { length: Math.ceil(list.length / 12) },
                    (_, i) => (
                      <button
                        key={i}
                        aria-current={page === i + 1 ? "page" : undefined}
                        className={page === i + 1 ? "active" : ""}
                        onClick={() => {
                          setPage(i + 1);
                          window.scrollTo({ top: 200, behavior: "smooth" });
                        }}
                      >
                        {i + 1}
                      </button>
                    ),
                  )}
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
export function BookDetail() {
  const { id } = useParams();
  const { catalog, ready, user, add, notify } = useApp();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1),
    [busy, setBusy] = useState(false);
  useEffect(() => setQty(1), [id]);
  const b = catalog.books.find((b) => b.id === id);
  if (!ready) return <Loading />;
  if (!b)
    return (
      <Empty
        title="Sách chưa có trên kệ"
        text="Sách có thể đã ngừng bán hoặc đường dẫn không còn đúng."
      />
    );
  const c = catalog.categories.find((c) => String(c.id) === b.categoryId);
  async function buy(go) {
    if (!user) return navigate("/login", { state: { from: "/books/" + id } });
    setBusy(true);
    try {
      await add(b, qty);
      if (go) navigate("/cart");
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="container page">
      <div className="breadcrumb">
        <Link to="/">Trang chủ</Link>
        <span>/</span>
        <Link to="/books">Tủ sách</Link>
        <span>/</span>
        {b.title}
      </div>
      <div className="product-detail">
        <div className="detail-art">
          <Cover book={b} />
          <span>
            <BookOpen size={15} /> Một cuốn sách, nhiều điều để khám phá
          </span>
        </div>
        <div className="detail-copy">
          <Link className="eyebrow" to={"/books?category=" + b.categoryId}>
            {c?.name}
          </Link>
          <h1>{b.title}</h1>
          <p className="detail-author">
            Tác giả <b>{b.author}</b>
          </p>
          <div className="book-rating">
            <Star size={16} fill="currentColor" /> {b.rating || "Mới"}{" "}
            <span>Thông tin đánh giá từ dữ liệu mẫu</span>
          </div>
          <div className="detail-price">
            {money(b.price)}
            <span
              className={
                "badge " + (b.stock ? "status-confirmed" : "status-cancelled")
              }
            >
              {b.stock ? "Còn " + b.stock + " cuốn" : "Tạm hết hàng"}
            </span>
          </div>
          <p className="detail-description">{b.description}</p>
          <div className="detail-purchase">
            <Quantity
              value={qty}
              max={Math.min(99, b.stock)}
              disabled={!b.stock || busy}
              onChange={setQty}
            />
            <button
              className="btn"
              disabled={busy || !b.stock}
              onClick={() => buy(false)}
            >
              <ShoppingBag size={19} /> {busy ? "Đang thêm…" : "Thêm vào giỏ"}
            </button>
            <button
              className="btn secondary"
              disabled={busy || !b.stock}
              onClick={() => buy(true)}
            >
              Mua ngay
            </button>
          </div>
          <div className="detail-promises">
            <span>
              <Truck size={18} /> Miễn phí giao hàng từ 299.000đ
            </span>
            <span>
              <ShieldCheck size={18} /> Đổi sách lỗi trong 7 ngày theo chính
              sách demo
            </span>
          </div>
          <div className="specs">
            {[
              ["Nhà xuất bản", b.publisher],
              ["Số trang", b.pages],
              ["Thể loại", c?.name],
              ["Hình thức", b.format || "Bìa mềm"],
              ["Năm xuất bản", b.publishYear],
              ["Người dịch", b.translator],
              ["Ngôn ngữ", b.language],
              ["Trọng lượng", b.weight ? b.weight + " g" : null],
              ["Kích thước", b.size],
            ].map(([k, v]) => (
              <div key={k}>
                <span>{k}</span>
                <b>{v || "Đang cập nhật"}</b>
              </div>
            ))}
          </div>
        </div>
      </div>
      <section className="section detail-full-description">
        <div className="section-heading">
          <h2>Giới thiệu sách</h2>
        </div>
        <p className="detail-description-full">
          {b.fullDescription || b.description}
        </p>
      </section>
      <section className="section">
        <div className="section-heading">
          <h2>Có thể bạn cũng thích</h2>
          <Link className="text-link" to={"/books?category=" + b.categoryId}>
            Cùng thể loại <ArrowRight size={16} />
          </Link>
        </div>
        <div className="book-grid">
          {catalog.books
            .filter((x) => x.categoryId === b.categoryId && x.id !== id)
            .slice(0, 5)
            .map((b) => (
              <BookCard key={b.id} book={b} />
            ))}
        </div>
      </section>
    </div>
  );
}
const articles = {
  about: [
    "Một góc nhỏ, nhiều thế giới",
    "HavenBook là dự án website bán sách dành cho học tập và thực hành kiểm thử. Tủ sách được xây dựng từ danh mục của dự án gốc, với những đầu sách về văn học, kinh tế, kỹ năng sống và nhiều chủ đề khác.",
    "Bạn có thể tìm sách, quản lý giỏ hàng, đặt hàng và theo dõi hành trình đơn. Các tài khoản mẫu và giao dịch thử nghiệm phục vụ việc học; hệ thống không bán hàng hay thu tiền thật trong bản này.",
  ],
  shipping: [
    "Giao hàng & đổi trả",
    "Quy tắc demo: phí vận chuyển là 30.000đ; miễn phí với tiền sách từ 299.000đ, tính trước ưu đãi. Mã miễn phí vận chuyển có thể giảm phần phí này.",
    "Bạn có thể tự hủy đơn khi đơn đang chờ thanh toán hoặc chờ xác nhận. Khi cửa hàng đã xác nhận, khách cần liên hệ cửa hàng; quản trị viên có thể hủy trước khi giao. Tồn kho và lượt dùng mã ưu đãi được hoàn lại một lần khi đơn hủy. Chính sách đổi sách lỗi trong 7 ngày là mô tả nghiệp vụ; bản này chưa có phân hệ yêu cầu đổi trả.",
  ],
  payment: [
    "Thanh toán minh bạch",
    "Tiền mặt (COD): đơn được tạo ở trạng thái chờ xác nhận. Thanh toán được ghi nhận khi quản trị viên đánh dấu đã giao hàng.",
    "MoMo, ZaloPay và thẻ tín dụng: đây là môi trường mô phỏng cho bài kiểm thử. Bạn có thể chọn kết quả thành công, thất bại hoặc hủy tại màn hình thanh toán thử nghiệm. Không nhập thông tin thẻ thật; không phát sinh giao dịch hay thu tiền. Đơn thanh toán lỗi có thể thử lại hoặc hủy.",
  ],
  terms: [
    "Điều khoản & quyền riêng tư",
    "Đây là dự án học tập. Chỉ sử dụng dữ liệu giả lập khi kiểm thử. Thông tin hồ sơ, giỏ hàng và đơn hàng được lưu trên máy chạy dự án. Mật khẩu được băm; phiên đăng nhập có thời hạn.",
    "Tài khoản Google chỉ hoạt động khi chủ dự án đã cấu hình Google Client ID. Khi dùng chức năng này, hệ thống nhận mã định danh, email đã xác minh và tên để tạo tài khoản. Ảnh bìa sách có thể được tải từ các nguồn bên ngoài; quyền ảnh thuộc chủ sở hữu tương ứng. Điểm thưởng demo được cộng sau khi đơn đã giao, 10.000đ tương ứng 1 điểm; chưa có chức năng đổi điểm.",
  ],
};
export function Support({ offers = false }) {
  const { slug } = useParams();
  const { catalog, notify } = useApp();
  if (offers)
    return (
      <div className="container page">
        <div className="page-heading">
          <div className="eyebrow">THÊM SÁCH, THÊM NIỀM VUI</div>
          <h1>Một chút ưu đãi cho bạn</h1>
          <p>Chọn một mã và áp dụng tại giỏ hàng. Mỗi đơn dùng một mã.</p>
        </div>
        <div className="offer-grid">
          {catalog.coupons.map((c) => (
            <article className="offer" key={c.id}>
              <div className="eyebrow">HAVENBOOK PRIVILEGES</div>
              <h2>{c.label}</h2>
              <p>
                {c.minOrder
                  ? "Đơn từ " + money(c.minOrder)
                  : "Áp dụng cho mọi đơn hàng"}
              </p>
              <p>
                Hạn dùng: {new Date(c.expiresAt).toLocaleDateString("vi-VN")}
              </p>
              <div>
                <code>{c.code}</code>
                <button
                  className="btn secondary"
                  onClick={() => {
                    sessionStorage.setItem("hb_coupon", c.code);
                    notify("Đã lưu mã. Mã sẽ được kiểm tra tại giỏ hàng.");
                  }}
                >
                  Lưu mã <Check size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>
        <Link to="/books" className="btn">
          Chọn sách ngay <ArrowRight size={18} />
        </Link>
      </div>
    );
  const a = articles[slug] || articles.about;
  return (
    <div className="container page support-page">
      <Link className="text-link" to="/">
        <ArrowLeft size={16} /> Về trang chủ
      </Link>
      <div className="eyebrow">GÓC HỖ TRỢ HAVENBOOK</div>
      <h1>{a[0]}</h1>
      {a.slice(1).map((p) => (
        <p key={p}>{p}</p>
      ))}
      <Link className="btn" to="/books">
        Khám phá tủ sách <ArrowRight size={17} />
      </Link>
    </div>
  );
}
