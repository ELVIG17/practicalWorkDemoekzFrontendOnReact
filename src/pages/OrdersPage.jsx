export default function OrdersPage({ orders, products, setOrders, setProducts, user, onBack }) {
  const handleDeleteOrder = (orderId) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    const updatedProducts = products.map((product) => {
      const updatedVariants = product.variants.map((variant) => {
        const orderItem = order.items.find((item) => item.variant_id === variant.id);
        if (orderItem) {
          return { ...variant, quantity: variant.quantity + orderItem.quantity };
        }
        return variant;
      });
      return { ...product, variants: updatedVariants };
    });

    setProducts(updatedProducts);
    setOrders(orders.filter((o) => o.id !== orderId));
  };

  const handleDeleteItem = (orderId, itemId) => {
    if (user.role_code !== "admin") return;
    const order = orders.find((o) => o.id === orderId);
    const item = order.items.find((i) => i.id === itemId);
    if (!item) return;

    const updatedProducts = products.map((product) => {
      const updatedVariants = product.variants.map((variant) => {
        if (variant.id === item.variant_id) {
          return { ...variant, quantity: variant.quantity + item.quantity };
        }
        return variant;
      });
      return { ...product, variants: updatedVariants };
    });

    const updatedOrders = orders.map((o) => {
      if (o.id === orderId) {
        return { ...o, items: o.items.filter((i) => i.id !== itemId) };
      }
      return o;
    }).filter((o) => o.items.length > 0);

    setProducts(updatedProducts);
    setOrders(updatedOrders);
  };

  return (
    <div className="panel">
      <div className="page-bar">
        <h1>Управление заказами ({user.role_name})</h1>
        <button type="button" className="btn" onClick={onBack}>← Назад</button>
      </div>

      {orders.length === 0 ? (
        <p>Заказов пока нет.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>№ Заказа</th>
              <th>Дата</th>
              <th>Клиент</th>
              <th>Состав</th>
              <th>Итого</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const total = order.items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
              return (
                <tr key={order.id}>
                  <td>№{order.id}</td>
                  <td>
                    {user.role_code === "admin" ? (
                      <input 
                        type="date" className="input" 
                        value={order.order_date} 
                        onChange={(e) => setOrders(orders.map(o => o.id === order.id ? {...o, order_date: e.target.value} : o))}
                      />
                    ) : order.order_date}
                  </td>
                  <td>{order.client_full_name}</td>
                  <td>
                    <ul style={{ margin: 0, paddingLeft: 20 }}>
                      {order.items.map((item) => (
                        <li key={item.id}>
                          {item.manufacturer_name} {item.product_name} ({item.size}) — {item.quantity} шт. × {item.unit_price} ₽
                          {user.role_code === "admin" && (
                            <button className="btn btn-danger" style={{ marginLeft: 8, padding: "2px 6px", fontSize: "0.8rem" }} onClick={() => handleDeleteItem(order.id, item.id)}>
                              Удалить позицию
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td><strong>{total} ₽</strong></td>
                  <td>
                    <button className="btn btn-danger" onClick={() => handleDeleteOrder(order.id)}>
                      Удалить заказ
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}