import React from "react";
import BlockHeader from "../../components/BlockHeader/BlockHeader";
import styles from "./CategoryPage.module.css";
import { useParams } from "react-router-dom";
import { useState, useMemo } from "react";
import ProductCard from '../../components/ProductCard/ProductCard';
import { useGetAllProductsQuery } from "../../store/api/productApi";

const CategoryPage = () => {
  const { id } = useParams();
  
  // Получаем все продукты
  const { data: allProducts = [], isLoading, error } = useGetAllProductsQuery();
  
  // Фильтруем продукты по categoryId
  const products = useMemo(() => {
    if (!allProducts || !Array.isArray(allProducts)) return [];
    return allProducts.filter(product => product.categoryId === Number(id));
  }, [allProducts, id]);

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

  // Применяем фильтры
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const price = product.discont_price || product.price;
      const minPriceFilter = minPrice === "" || price >= Number(minPrice);
      const maxPriceFilter = maxPrice === "" || price <= Number(maxPrice);
      const discountFilter = !showDiscounted || product.discont_price !== null;

      return minPriceFilter && maxPriceFilter && discountFilter;
    });
  }, [products, minPrice, maxPrice, showDiscounted]);

  // Сортируем продукты
  const sortedProducts = useMemo(() => {
    return [...filteredProducts].sort((a, b) => {
      const priceA = a.discont_price || a.price;
      const priceB = b.discont_price || b.price;
      return sortOrder === "asc" ? priceA - priceB : priceB - priceA;
    });
  }, [filteredProducts, sortOrder]);

  if (isLoading) {
    return (
      <div className={styles.category}>
        <BlockHeader title="Loading..." />
        <div className={styles.loading}>Loading products...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.category}>
        <BlockHeader title="Error" />
        <div className={styles.error}>
          <p>Error loading products</p>
        </div>
      </div>
    );
  }

  // Получаем название категории
  const getCategoryName = () => {
    const categories = [
      "Садовый инвентарь",
      "Средства защиты", 
      "Аксессуары",
      "Удобрения",
      "Семена и рассада"
    ];
    return categories[Number(id) - 1] || `Category ${id}`;
  };

  return (
    <div className={styles.category}>
      <BlockHeader title={getCategoryName()} />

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
          <p>Discounted</p>
          <input
            type="checkbox"
            style={{accentColor: '#339933'}}
            checked={showDiscounted}
            onChange={(e) => setShowDiscounted(e.target.checked)}
          />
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

      <div className={styles.productsList}>
        {sortedProducts.length === 0 ? (
          <div className={styles.noProducts}>
            <p>No products in this category</p>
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

export default CategoryPage;