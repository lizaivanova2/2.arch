import { Link } from 'react-router-dom';

function ProductCard({ product, onAdd }) {
  return (
    <div className="product-card">
      <img src={product.image_url || '/assets/img2.png'} alt={product.title} />
      <div className="product-card-content">
        <h3>{product.title}</h3>
        <p>{product.description}</p>
        <strong>{product.price} ₽</strong>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="button primary" onClick={() => onAdd?.(product)}>
            В корзину
          </button>
          <Link className="button" to={`/product/${product.id}`}>
            Подробнее
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;

