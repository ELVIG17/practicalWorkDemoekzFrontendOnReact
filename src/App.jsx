import { useEffect, useState } from "react";
import rawMockData from "./data/mockData.json";
import CatalogPage from "./pages/CatalogPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import OrdersPage from "./pages/OrdersPage";

const ACTIVE_VARIANT = "variantA"; // Или "variantB"
const STORAGE_KEY = `pr_de_state_${ACTIVE_VARIANT}`;

const initialDataset = rawMockData[ACTIVE_VARIANT];
const COMPANY_NAME = initialDataset.companyName;

const PAGE_TITLES = {
  catalog: `${COMPANY_NAME} — Каталог товаров`,
  detail: `${COMPANY_NAME} — Карточка товара`,
  login: `${COMPANY_NAME} — Авторизация`,
  orders: `${COMPANY_NAME} — Управление заказами`,
};

function loadInitialState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch {
    // Используем стартовый mockData.json при ошибке парсинга
  }
  return { products: initialDataset.products, orders: initialDataset.orders };
}

export default function App() {
  const [initialState] = useState(loadInitialState);
  const [products, setProducts] = useState(initialState.products);
  const [orders, setOrders] = useState(initialState.orders);
  const users = initialDataset.users;
  const categories = initialDataset.categories;

  const [user, setUser] = useState(null);
  const [loginInput, setLoginInput] = useState("");

  const [screen, setScreen] = useState("catalog");
  const [prevScreen, setPrevScreen] = useState("catalog");
  const [selectedProductId, setSelectedProductId] = useState(null);

  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [sortBy, setSortBy] = useState("");

  const [draftItems, setDraftItems] = useState([]);
  const [targetClient, setTargetClient] = useState(null);
  const [notice, setNotice] = useState(null);

  useEffect(() => { document.title = PAGE_TITLES[screen] || COMPANY_NAME; }, [screen]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ products, orders }));
  }, [products, orders]);

  const navigateTo = (nextScreen) => {
    setPrevScreen(screen);
    setScreen(nextScreen);
  };

  const handleBack = () => {
    setScreen(prevScreen && prevScreen !== screen ? prevScreen : "catalog");
  };

  const handleLogin = (event) => {
    event.preventDefault();
    const foundUser = users.find((item) => item.login === loginInput.trim());
    if (!foundUser) {
      setNotice({ type: "error", title: "Ошибка авторизации", message: "Пользователь не найден." });
      return;
    }
    setUser(foundUser);
    setTargetClient(foundUser);
    setLoginInput("");
    setScreen("catalog");
    setNotice({ type: "info", title: "Вход выполнен", message: `Добро пожаловать, ${foundUser.full_name}.` });
  };

  const handleLogout = () => {
    setUser(null); setTargetClient(null); setDraftItems([]);
    setSearch(""); setCategoryId("all"); setSortBy(""); setScreen("catalog");
  };

  const handleConfirmOrder = () => {
    const orderOwner = targetClient || user;
    if (!orderOwner || draftItems.length === 0) return;

    const nextOrderId = orders.length > 0 ? Math.max(...orders.map((o) => o.id)) + 1 : 1;

    const newOrder = {
      id: nextOrderId,
      user_id: orderOwner.id,
      client_full_name: orderOwner.full_name,
      order_date: new Date().toISOString().slice(0, 10),
      items: draftItems.map((item, index) => ({
        id: Date.now() + index,
        variant_id: item.variant_id,
        product_id: item.product_id,
        product_name: item.product_name,
        manufacturer_name: item.manufacturer_name,
        size: item.size,
        quantity: item.quantity,
        unit_price: item.unit_price,
      })),
    };

    // ИММУТАБЕЛЬНОЕ списание остатков
    const updatedProducts = products.map((product) => {
      const updatedVariants = product.variants.map((variant) => {
        const draftItem = draftItems.find((item) => item.variant_id === variant.id);
        if (draftItem) {
          return { ...variant, quantity: variant.quantity - draftItem.quantity };
        }
        return variant;
      });
      return { ...product, variants: updatedVariants };
    });

    setProducts(updatedProducts);
    setOrders((prev) => [newOrder, ...prev]);
    setDraftItems([]);
    setTargetClient(user);
    setScreen("catalog");
    setNotice({ type: "info", title: "Заказ оформлен", message: `Заказ №${newOrder.id} успешно сохранён.` });
  };

  const canManageOrders = user !== null && (user.role_code === "manager" || user.role_code === "admin");

  return (
    <div>
      <header className="app-header">
        <div className="brand" onClick={() => navigateTo("catalog")}>
          <img src="/logo.png" alt="Логотип" />
          <div>
            <div className="brand-title">{COMPANY_NAME}</div>
            <div className="brand-subtitle">Система оформления заказов</div>
          </div>
        </div>
        <div className="header-actions">
          {canManageOrders && <button type="button" className="btn" onClick={() => navigateTo("orders")}>Заказы</button>}
          {user ? (
            <>
              <div className="user-badge">
                <div className="user-fio">{user.full_name}</div>
                <div className="user-role">{user.role_name}</div>
              </div>
              <button type="button" className="btn" onClick={handleLogout}>Выйти</button>
            </>
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => navigateTo("login")}>Войти</button>
          )}
        </div>
      </header>

      <main className="container">
        {notice && (
          <div className={`notice notice-${notice.type}`}>
            <div className="notice-body">
              <strong>{notice.title}: </strong><span>{notice.message}</span>
            </div>
            <button type="button" className="btn" onClick={() => setNotice(null)}>Закрыть</button>
          </div>
        )}

        {screen === "login" && (
          <div className="panel login-box">
            <div className="page-bar"><h1>Авторизация</h1><button type="button" className="btn" onClick={handleBack}>← Назад</button></div>
            <form onSubmit={handleLogin}>
              <label htmlFor="login-input"><strong>Логин пользователя:</strong></label>
              <input id="login-input" className="input" value={loginInput} onChange={(e) => setLoginInput(e.target.value)} placeholder="client1, manager1 или admin1" />
              <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: 12 }}>Войти</button>
            </form>
          </div>
        )}

        {screen === "catalog" && (
          <CatalogPage
            products={products} categories={categories} orders={orders} user={user}
            search={search} setSearch={setSearch} categoryId={categoryId} setCategoryId={setCategoryId}
            sortBy={sortBy} setSortBy={setSortBy}
            onSelectProduct={(id) => { setSelectedProductId(id); navigateTo("detail"); }}
          />
        )}

        {screen === "detail" && (
          <ProductDetailPage
            product={products.find((p) => p.id === selectedProductId)}
            categories={categories} orders={orders}
            onBack={handleBack}
            onAddToDraft={(item) => {
              setDraftItems((prev) => [...prev, item]);
              setNotice({ type: "info", title: "Добавлено", message: "Товар в черновике заказа." });
              handleBack();
            }}
          />
        )}

        {screen === "orders" && canManageOrders && (
          <OrdersPage orders={orders} products={products} setOrders={setOrders} setProducts={setProducts} user={user} onBack={handleBack} />
        )}

        {draftItems.length > 0 && screen !== "orders" && (
          <div className="panel" style={{ marginTop: 24, border: "2px solid var(--primary)" }}>
            <h3>Черновик заказа</h3>
            <table className="table">
              <thead><tr><th>Товар</th><th>Параметр</th><th>Кол-во</th><th>Цена</th><th>Сумма</th><th>Действие</th></tr></thead>
              <tbody>
                {draftItems.map((item, idx) => (
                  <tr key={idx}>
                    <td>{item.manufacturer_name} {item.product_name}</td>
                    <td>{item.size}</td><td>{item.quantity}</td><td>{item.unit_price} ₽</td>
                    <td>{item.unit_price * item.quantity} ₽</td>
                    <td><button className="btn btn-danger" onClick={() => setDraftItems(draftItems.filter((_, i) => i !== idx))}>Удалить</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ marginTop: 16, display: "flex", gap: 12, justifyContent: "flex-end" }}>
              <button className="btn" onClick={() => { setDraftItems([]); setNotice({ type: "warning", title: "Отмена", message: "Черновик очищен." }); }}>Отменить</button>
              <button className="btn btn-primary" onClick={handleConfirmOrder}>Подтвердить заказ</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}