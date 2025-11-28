import { useEffect, useState } from 'react';
import { createProduct, fetchProducts, deleteProduct } from '../api/productApi';

function AdminPage() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', price: '', stock: '', imageUrl: '' });
  const [status, setStatus] = useState('');

  const loadProducts = () =>
    fetchProducts()
      .then((res) => setProducts(res.data))
      .catch(() => setStatus('Не удалось получить товары'));

  useEffect(() => {
    loadProducts();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createProduct({
        title: form.title,
        description: form.description,
        price: Number(form.price),
        stock: Number(form.stock),
        imageUrl: form.imageUrl,
      });
      setStatus('Товар создан');
      setForm({ title: '', description: '', price: '', stock: '', imageUrl: '' });
      loadProducts();
    } catch {
      setStatus('Ошибка при создании товара');
    }
  };

  const handleDelete = async (id) => {
    await deleteProduct(id);
    loadProducts();
  };

  return (
    <div className="page">
      <h1>Панель администратора</h1>
      <div className="auth-form">
        <h3>Новый товар</h3>
        <form onSubmit={handleSubmit}>
          <input placeholder="Название" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
          <textarea
            placeholder="Описание"
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          />
          <input
            type="number"
            placeholder="Цена"
            value={form.price}
            onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
          />
          <input
            type="number"
            placeholder="Количество на складе"
            value={form.stock}
            onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
          />
          <input
            placeholder="URL изображения"
            value={form.imageUrl}
            onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
          />
          <button className="button primary">Сохранить</button>
        </form>
        {status && <p>{status}</p>}
      </div>

      <h2>Каталог</h2>
      <table>
        <thead>
          <tr>
            <th>Название</th>
            <th>Цена</th>
            <th>Остаток</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td>{product.title}</td>
              <td>{product.price}</td>
              <td>{product.stock}</td>
              <td>
                <button className="button" onClick={() => handleDelete(product.id)}>
                  Удалить
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AdminPage;

