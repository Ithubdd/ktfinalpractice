import BlockHeader from "../../components/BlockHeader/BlockHeader";
import styles from "./CategoriesPage.module.css";
import { useGetAllCategoriesQuery } from "../../store/api/categoryApi";
import { useNavigate } from "react-router";

const Categories = () => {
  const navigate = useNavigate();
  const { data: categories, isLoading, error } = useGetAllCategoriesQuery();

  // Используем первые 4 категории для верхнего блока
  const topCategories = categories ? categories.slice(0, 4) : [];

  // Функция для получения корректного URL изображения
  const getImageUrl = (imgPath) => {
    if (!imgPath) {
      return "https://via.placeholder.com/400x300/CCCCCC/666666?text=Category";
    }
    
    if (imgPath.startsWith('http')) {
      return imgPath;
    }
    
    // Для путей вроде "category_img/1.jpeg"
    return `http://localhost:3333/${imgPath}`;
  };

  if (isLoading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.loading}>Загрузка категорий...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.error}>
          Ошибка загрузки категорий. Пожалуйста, попробуйте позже.
        </div>
      </div>
    );
  }

  return (
    <div className={styles.categories}>
      {/* Блок с 4 картинками категорий */}
      <div className={styles.topImages}>
        {topCategories.map((category) => (
          <div
            key={category.id}
            className={styles.topImageCard}
            onClick={() => navigate(`/categories/${category.id}`)}
          >
            <img 
              src={getImageUrl(category.image)} 
              alt={category.title}
              onError={(e) => {
                e.target.src = "https://via.placeholder.com/400x300/CCCCCC/666666?text=Category";
              }}
            />
            <div className={styles.topImageTitle}>{category.title}</div>
          </div>
        ))}
      </div>

      <BlockHeader title="All Categories" />

      <div className={styles.cards}>
        {categories?.map((category) => (
          <div
            key={category.id}
            className={styles.categorieCard}
            onClick={() => navigate(`/categories/${category.id}`)}
          >
            <div className={styles.img}>
              <img
                src={getImageUrl(category.image)}
                alt={category.title}
                loading="lazy" // Ленивая загрузка для производительности
                onError={(e) => {
                  e.target.src = "https://via.placeholder.com/300x200/CCCCCC/666666?text=Category";
                }}
              />
            </div>
            <div className={styles.title}>{category.title}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Categories;