import styles from "./ProductPage.module.css";
import { useParams } from "react-router";
import { useDispatch } from "react-redux";
import { useGetProductByIdQuery } from "../../store/api/productApi";
import { addToCart } from "../../store/cartSlice";
import { useState } from "react";

const ProductPage = () => {
  const dispatch = useDispatch();
  const { id } = useParams();
  const [counter, setCounter] = useState(1);
  const { data: product, isLoading, error } = useGetProductByIdQuery(id);

  // Функция для получения корректного URL изображения
  const getImageUrl = (imgPath) => {
    if (!imgPath) {
      return "https://via.placeholder.com/500x500/CCCCCC/666666?text=No+Image";
    }
    
    if (imgPath.startsWith('http')) {
      return imgPath;
    }
    
    // Для путей вроде "product_img/1.jpeg"
    return `http://localhost:3333/${imgPath}`;
  };

  const handleIncrement = () => {
    setCounter(prev => prev + 1);
  };

  const handleDecrement = () => {
    if (counter > 1) {
      setCounter(prev => prev - 1);
    }
  };

  const handleAddToCart = () => {
    if (product) {
      dispatch(addToCart({ 
        product: product, 
        quantity: counter 
      }));
      alert(`${product.title} добавлен в корзину!`);
    }
  };

  if (isLoading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.loading}>Загрузка товара...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.error}>
          Ошибка загрузки товара. Пожалуйста, попробуйте позже.
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.error}>
          Товар не найден.
        </div>
      </div>
    );
  }

  const imageUrl = getImageUrl(product.image);
  const hasDiscount = product.discont_price && product.discont_price < product.price;
  const discountPercentage = hasDiscount 
    ? Math.round(((product.price - product.discont_price) / product.price) * 100)
    : 0;

  return (
    <div className={styles.product}>
      <div className={styles.imgContainer}>
        <div className={styles.img}>
          <img 
            src={imageUrl} 
            alt={product.title}
            onError={(e) => {
              e.target.src = "https://via.placeholder.com/500x500/CCCCCC/666666?text=No+Image";
            }}
          />
        </div>
        
        {hasDiscount && (
          <div className={styles.discountBadge}>
            -{discountPercentage}%
          </div>
        )}
      </div>

      <div className={styles.cont}>
        <h1 className={styles.title}>{product.title}</h1>
        
        <div className={styles.prices}>
          {hasDiscount ? (
            <div className={styles.priceContainer}>
              <div className={styles.discountedPrice}>
                ${product.discont_price.toFixed(2)}
              </div>
              <div className={styles.originalPrice}>
                ${product.price.toFixed(2)}
              </div>
            </div>
          ) : (
            <div className={styles.normalPrice}>
              ${product.price.toFixed(2)}
            </div>
          )}
        </div>

        <div className={styles.actions}>
          <div className={styles.quantityControl}>
            <button 
              className={`${styles.quantityButton} ${counter <= 1 ? styles.disabled : ''}`}
              onClick={handleDecrement}
              disabled={counter <= 1}
            >
              -
            </button>
            <div className={styles.quantityDisplay}>
              {counter}
            </div>
            <button 
              className={styles.quantityButton}
              onClick={handleIncrement}
            >
              +
            </button>
          </div>

          <button 
            className={styles.addToCartButton}
            onClick={handleAddToCart}
            disabled={!product}
          >
            Add to Cart
          </button>
        </div>

        <div className={styles.description}>
          <h3 className={styles.descriptionTitle}>Description</h3>
          <div className={styles.text}>
            {product.description || "No description available."}
          </div>
        </div>

        <div className={styles.additionalInfo}>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Category ID:</span>
            <span className={styles.infoValue}>{product.categoryId}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Product ID:</span>
            <span className={styles.infoValue}>{product.id}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductPage;