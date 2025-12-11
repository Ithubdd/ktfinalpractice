import BlockHeader from "../../components/BlockHeader/BlockHeader";
import styles from './ProductsPage.module.css';
import { useGetAllProductsQuery } from "../../store/api/productApi";
import { useState } from "react";
import ProductCard from '../../components/ProductCard/ProductCard';

const ProductsPage = () => {
  const { data: products = [], isLoading, error } = useGetAllProductsQuery();

  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [showDiscounted, setShowDiscounted] = useState(false);
  const [sortOrder, setSortOrder] = useState("asc");

  const resetFilters = () => {
    setMinPrice("");
    setMaxPrice("");
    setShowDiscounted(false);
    setSortOrder("asc");
  };

  // Фильтрация товаров
  const filteredProducts = products.filter((product) => {
    const price = product.discont_price || product.price;
    const minPriceFilter = minPrice === "" || price >= Number(minPrice);
    const maxPriceFilter = maxPrice === "" || price <= Number(maxPrice);
    const discountFilter = !showDiscounted || product.discont_price !== null;

    return minPriceFilter && maxPriceFilter && discountFilter;
  });

  // Сортировка товаров
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    const priceA = a.discont_price || a.price;
    const priceB = b.discont_price || b.price;

    return sortOrder === "asc" ? priceA - priceB : priceB - priceA;
  });

  if (isLoading) {
    return (
      <div className={styles.category}>
        <BlockHeader title="All Products" />
        <div className={styles.loading}>Loading products...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.category}>
        <BlockHeader title="All Products" />
        <div className={styles.error}>Error loading products</div>
      </div>
    );
  }

  return (
    <div className={styles.category}>
      <BlockHeader title="All Products" />

      {/* Панель фильтров */}
      <div className={styles.sort}>
        <div className={styles.filterPrice}>
          <p>Price</p>
          <input
            placeholder="from"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            maxLength={6}
            type="number"
            min="0"
          />
          <input
            type="number"
            maxLength={6}
            placeholder="to"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            min="0"
          />
        </div>

        <div className={styles.filterDiscount}>
          <p>Discounted items</p>
          <label className={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={showDiscounted}
              onChange={(e) => setShowDiscounted(e.target.checked)}
            />
            <span className={styles.checkmark}></span>
          </label>
        </div>

        <div className={styles.sorted}>
          <p>Sort by</p>
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="asc">Price: Low to High</option>
            <option value="desc">Price: High to Low</option>
          </select>
        </div>

        <button className={styles.resetFilters} onClick={resetFilters}>
          Reset Filters
        </button>
      </div>

      {/* Информация о количестве */}
      <div className={styles.productsInfo}>
        <p>Found {sortedProducts.length} of {products.length} products</p>
      </div>

      {/* Список товаров */}
      <div className={styles.productsList}>
        {sortedProducts.length === 0 ? (
          <div className={styles.noProducts}>
            <p>No products found. Try changing filters.</p>
            <button onClick={resetFilters}>Reset Filters</button>
          </div>
        ) : (
          sortedProducts.map((product) => (
            <ProductCard
              key={product.id}
              id={product.id}
              title={product.title}
              price={product.price}
              discont_price={product.discont_price}
              image={product.image}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default ProductsPage;