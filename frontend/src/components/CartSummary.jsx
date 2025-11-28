function CartSummary({ items }) {
  const total = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  return (
    <div className="checkout-card">
      <h3>Итого</h3>
      <p>Товары: {items.length}</p>
      <p>Сумма: {total.toFixed(2)} ₽</p>
    </div>
  );
}

export default CartSummary;

