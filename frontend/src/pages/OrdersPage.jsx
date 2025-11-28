import { useEffect, useState } from 'react';
import { fetchOrders } from '../api/ordersApi';

function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrders()
      .then((res) => setOrders(res.data))
      .catch(() => setError('Не удалось получить заказы'));
  }, []);

  return (
    <div className="page">
      <h1>Мои заказы</h1>
      {error && <p>{error}</p>}
      {!orders.length && <p>Заказов пока нет.</p>}
      {orders.map((order) => (
        <div key={order.id} className="checkout-card" style={{ marginBottom: 16 }}>
          <h3>Заказ #{order.id}</h3>
          <p>Статус: {order.status}</p>
          <p>Сумма: {order.total} ₽</p>
          <p>Адрес: {order.address}</p>
          <ul>
            {order.items?.map((item) => (
              <li key={item.id}>
                {item.title} — {item.quantity} шт.
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default OrdersPage;

