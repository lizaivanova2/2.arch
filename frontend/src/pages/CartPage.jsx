import { useDispatch, useSelector } from 'react-redux';
import { useState } from 'react';
import { updateQuantity, removeFromCart, clearCart } from '../store/cartSlice';
import useAuth from '../hooks/useAuth';
import { createOrder } from '../api/ordersApi';
import CartSummary from '../components/CartSummary';

function CartPage() {
  const { items } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const { isAuthenticated } = useAuth();
  const [address, setAddress] = useState('');
  const [status, setStatus] = useState('');

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      setStatus('Авторизуйтесь, чтобы оформить заказ');
      return;
    }
    if (!address) {
      setStatus('Укажите адрес доставки');
      return;
    }
    try {
      const payload = {
        items: items.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
          price: item.price,
          title: item.title,
        })),
        total: items.reduce((acc, item) => acc + item.price * item.quantity, 0),
        address,
      };
      await createOrder(payload);
      dispatch(clearCart());
      setAddress('');
      setStatus('Заказ успешно создан!');
    } catch (error) {
      setStatus('Не удалось создать заказ');
    }
  };

  return (
    <div className="page">
      <h1>Корзина</h1>
      {!items.length && <p>Корзина пуста.</p>}
      {items.length > 0 && (
        <>
          <table>
            <thead>
              <tr>
                <th>Товар</th>
                <th>Цена</th>
                <th>Количество</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>{item.title}</td>
                  <td>{item.price} ₽</td>
                  <td>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => dispatch(updateQuantity({ id: item.id, quantity: Number(e.target.value) }))}
                    />
                  </td>
                  <td>
                    <button className="button" onClick={() => dispatch(removeFromCart(item.id))}>
                      Удалить
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <CartSummary items={items} />
          <div className="auth-form">
            <h3>Оформление заказа</h3>
            <textarea
              placeholder="Адрес доставки"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
            <button className="button primary" onClick={handleCheckout}>
              Оформить заказ
            </button>
            {status && <p>{status}</p>}
          </div>
        </>
      )}
    </div>
  );
}

export default CartPage;

