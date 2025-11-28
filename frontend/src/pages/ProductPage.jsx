import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { fetchProduct } from '../api/productApi';
import { addToCart } from '../store/cartSlice';

function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const dispatch = useDispatch();

  useEffect(() => {
    setLoading(true);
    fetchProduct(id)
      .then((res) => setProduct(res.data))
      .catch(() => setError('Товар не найден'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p>Загрузка...</p>;
  if (error) return <p>{error}</p>;
  if (!product) return null;

  return (
    <div className="page">
      <div className="hero" style={{ alignItems: 'flex-start' }}>
        <img src={product.image_url || '/assets/img2.png'} alt={product.title} />
        <div>
          <h1>{product.title}</h1>
          <p>{product.description}</p>
          <p>В наличии: {product.stock}</p>
          <strong>{product.price} ₽</strong>
          <button
            className="button primary"
            onClick={() =>
              dispatch(addToCart({ id: product.id, title: product.title, price: product.price, quantity: 1 }))
            }
          >
            Добавить в корзину
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductPage;

