import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { fetchProducts } from '../api/productApi';
import ProductCard from '../components/ProductCard';
import { addToCart } from '../store/cartSlice';
import heroImg from '../assets/hero.png';

function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const dispatch = useDispatch();

  useEffect(() => {
    setLoading(true);
    fetchProducts()
      .then((res) => setProducts(res.data))
      .catch(() => setError('Не удалось загрузить каталог'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page">
      <section className="hero">
        <img src={heroImg} alt="Gift box" />
        <div>
          <h1>Gift box with Style</h1>
          <p>
            Мы создаём подарочные боксы, которые сохраняют эстетику ваших эмоций. Каждая коробка — это
            подобранные вручную вещицы от локальных мастеров.
          </p>
          <button className="button primary">Собрать бокс</button>
        </div>
      </section>

      <h2>Featured collections</h2>
      {loading && <p>Загрузка...</p>}
      {error && <p>{error}</p>}
      <div className="card-grid">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onAdd={(prod) => dispatch(addToCart({ id: prod.id, title: prod.title, price: prod.price, quantity: 1 }))}
          />
        ))}
      </div>
    </div>
  );
}

export default HomePage;

