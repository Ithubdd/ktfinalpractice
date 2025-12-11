const express = require('express');
const cors = require('cors');
const path = require('path');
const { Sequelize, DataTypes } = require('sequelize');
const fs = require('fs');

// Создаем подключение к базе данных
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './database.sqlite',
  logging: false
});

// Определяем модели
const Category = sequelize.define("category", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  title: DataTypes.TEXT,
  image: DataTypes.TEXT,
});

const Product = sequelize.define("product", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  title: DataTypes.TEXT,
  price: DataTypes.INTEGER,
  discont_price: DataTypes.INTEGER,
  description: DataTypes.TEXT,
  image: DataTypes.TEXT,
  categoryId: DataTypes.INTEGER
});

// Настраиваем связи
Category.hasMany(Product);
Product.belongsTo(Category);

const app = express();
const PORT = 3333;

// Middleware
app.use(cors());
app.use(express.json());

// Создаем структуру директорий если их нет
const createDirectories = () => {
  const dirs = [
    path.join(__dirname, 'public'),
    path.join(__dirname, 'public/category_img'),
    path.join(__dirname, 'public/product_img'),
    path.join(__dirname, 'public/assets'),
    path.join(__dirname, 'public/assets/img'),
    path.join(__dirname, 'public/assets/img/Header')
  ];

  dirs.forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      console.log(`📁 Создана директория: ${dir}`);
    }
  });
};

// Статические файлы
createDirectories();
app.use(express.static(path.join(__dirname, 'public')));

// Маршруты API
app.get('/api/products/all', async (req, res) => {
  try {
    const products = await Product.findAll();
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/categories/all', async (req, res) => {
  try {
    const categories = await Category.findAll();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ error: 'Товар не найден' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/categories/:id', async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (category) {
      res.json(category);
    } else {
      res.status(404).json({ error: 'Категория не найдена' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/categories/:id/products', async (req, res) => {
  try {
    const products = await Product.findAll({
      where: { categoryId: req.params.id }
    });
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Старые маршруты для обратной совместимости
app.get('/products/all', async (req, res) => {
  try {
    const products = await Product.findAll();
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/categories/all', async (req, res) => {
  try {
    const categories = await Category.findAll();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/products/:id', async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ error: 'Товар не найден' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/categories/:id', async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (category) {
      res.json(category);
    } else {
      res.status(404).json({ error: 'Категория не найдена' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Главная страница API
app.get('/api', (req, res) => {
  res.json({
    message: 'Сервер садового магазина работает!',
    endpoints: {
      products: [
        '/api/products/all',
        '/api/products/:id'
      ],
      categories: [
        '/api/categories/all',
        '/api/categories/:id',
        '/api/categories/:id/products'
      ]
    }
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Эндпоинт для проверки категорий и товаров
app.get('/api/stats', async (req, res) => {
  try {
    const categories = await Category.findAll({
      include: [{
        model: Product,
        attributes: ['id']
      }]
    });
    
    const stats = categories.map(cat => ({
      id: cat.id,
      title: cat.title,
      image: cat.image,
      productCount: cat.products.length,
      productIds: cat.products.map(p => p.id)
    }));
    
    res.json({
      totalCategories: categories.length,
      totalProducts: await Product.count(),
      categories: stats
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Запуск сервера и инициализация БД
async function startServer() {
  try {
    // Создаем структуру директорий
    createDirectories();
    
    // Синхронизируем базу данных
    await sequelize.sync({ force: true });
    console.log('✅ База данных синхронизирована');
    
    // Создаем категории согласно вашим описаниям изображений
    console.log('📦 Создаем категории согласно вашим фоткам...');
    const categories = await Category.bulkCreate([
      {
        id: 1,
        title: 'Срезанные цветы',
        image: 'category_img/1.jpeg',  // Много цветов: белые, розовые, красные, оранжевые
        description: 'Свежие срезанные цветы различных видов и расцветок'
      },
      {
        id: 2,
        title: 'Горшки и кашпо',
        image: 'category_img/2.jpeg',  // Пространство с горшками и цветами
        description: 'Горшки, кашпо и вазоны для цветов и растений'
      },
      {
        id: 3,
        title: 'Садовый декор',
        image: 'category_img/3.jpeg',  // Декорации для сада и огорода
        description: 'Декоративные элементы для украшения сада и огорода'
      },
      {
        id: 4,
        title: 'Уход за растениями',
        image: 'category_img/4.jpeg',  // Удобрение, цветок и лопатка
        description: 'Удобрения, инструменты и средства по уходу за растениями'
      },
      {
        id: 5,
        title: 'Садовый инвентарь',
        image: 'category_img/5.jpeg',  // Ведро с землёй и лопатой
        description: 'Инструменты и инвентарь для работы в саду и огороде'
      }
    ], { returning: true });
    console.log(`✅ ${categories.length} категорий создано`);
    
    // Создаем продукты с правильным распределением по категориям
    console.log('🌸 Создаем 35 товаров с правильным распределением...');
    const products = await Product.bulkCreate([
      // Категория 1: Срезанные цветы (ID 1-8)
      {
        id: 1,
        title: 'Букет белых цветов',
        price: 1299,
        discont_price: 1099,
        image: 'product_img/2.jpeg',
        description: 'Свежие белые цветы в букете',
        categoryId: 1
      },
      {
        id: 2,
        title: 'Фиолетовые цветы',
        price: 1399,
        discont_price: 1199,
        image: 'product_img/3.jpeg',
        description: 'Красивые фиолетовые цветы',
        categoryId: 1
      },
      {
        id: 3,
        title: 'Розовые цветы',
        price: 1199,
        discont_price: 999,
        image: 'product_img/5.jpeg',
        description: 'Нежные розовые цветы',
        categoryId: 1
      },
      {
        id: 4,
        title: 'Оранжево-розовые цветы',
        price: 1499,
        discont_price: 1299,
        image: 'product_img/6.jpeg',
        description: 'Яркие оранжево-розовые цветы',
        categoryId: 1
      },
      {
        id: 5,
        title: 'Розово-фиолетовые цветы',
        price: 999,
        discont_price: 799,
        image: 'product_img/7.jpeg',
        description: 'Розово-фиолетовые цветы с необычным видом',
        categoryId: 1
      },
      {
        id: 6,
        title: 'Белые цветы элегантные',
        price: 1099,
        discont_price: 899,
        image: 'product_img/8.jpeg',
        description: 'Белые цветы для элегантного букета',
        categoryId: 1
      },
      {
        id: 7,
        title: 'Красно-белые цветы',
        price: 1599,
        discont_price: 1399,
        image: 'product_img/9.jpeg',
        description: 'Контрастные красно-белые цветы',
        categoryId: 1
      },
      {
        id: 8,
        title: 'Нежные розовые цветы',
        price: 1299,
        discont_price: 1099,
        image: 'product_img/13.jpeg',
        description: 'Нежные розовые цветы для букета',
        categoryId: 1
      },
      
      // Категория 2: Горшки и кашпо (ID 9-19)
      {
        id: 9,
        title: 'Горшок с фиолетовым цветком',
        price: 1599,
        discont_price: 1399,
        image: 'product_img/1.jpeg',
        description: 'Горшок с красивым фиолетовым цветком',
        categoryId: 2
      },
      {
        id: 10,
        title: 'Горшок с разноцветными цветами',
        price: 1899,
        discont_price: 1699,
        image: 'product_img/4.jpeg',
        description: 'Горшок с розовыми и фиолетовыми цветами',
        categoryId: 2
      },
      {
        id: 11,
        title: 'Красная ваза с цветами',
        price: 2299,
        discont_price: 1999,
        image: 'product_img/10.jpeg',
        description: 'Красная ваза похожая на кастрюлю с белыми высокими цветами',
        categoryId: 2
      },
      {
        id: 12,
        title: 'Белая ваза с цветами',
        price: 1899,
        discont_price: 1699,
        image: 'product_img/11.jpeg',
        description: 'Белая ваза с красно-белыми цветами',
        categoryId: 2
      },
      {
        id: 13,
        title: 'Плетёная ваза с цветами',
        price: 2499,
        discont_price: 2299,
        image: 'product_img/12.jpeg',
        description: 'Плетённая коричневая ваза с ярко-зелёными цветами',
        categoryId: 2
      },
      {
        id: 14,
        title: 'Серая ваза с красными цветами',
        price: 1999,
        discont_price: 1799,
        image: 'product_img/14.jpeg',
        description: 'Стильная серая ваза с высокими красными цветами',
        categoryId: 2
      },
      {
        id: 15,
        title: 'Плетёная ваза с оранжевыми цветами',
        price: 2199,
        discont_price: 1999,
        image: 'product_img/15.jpeg',
        description: 'Плетённая коричневая ваза с высокими оранжевыми цветами',
        categoryId: 2
      },
      {
        id: 16,
        title: 'Ваза со звёздами',
        price: 1699,
        discont_price: 1499,
        image: 'product_img/32.jpeg',
        description: 'Декоративная ваза со звёздами',
        categoryId: 2
      },
      {
        id: 17,
        title: 'Ваза с декоративными яблоками',
        price: 1499,
        discont_price: 1299,
        image: 'product_img/20.jpeg',
        description: 'Ваза с декоративными яблоками',
        categoryId: 2
      },
      {
        id: 18,
        title: 'Ваза с декоративными орехами',
        price: 1399,
        discont_price: 1199,
        image: 'product_img/21.jpeg',
        description: 'Ваза с декоративными орехами',
        categoryId: 2
      },
      {
        id: 19,
        title: 'Ваза с декоративными фруктами',
        price: 1699,
        discont_price: 1499,
        image: 'product_img/22.jpeg',
        description: 'Ваза с ассорти декоративных фруктов',
        categoryId: 2
      },
      
      // Категория 3: Садовый декор (ID 20-30)
      {
        id: 20,
        title: 'Декоративные серые грибы',
        price: 899,
        discont_price: 699,
        image: 'product_img/16.jpeg',
        description: 'Набор декоративных серых грибов для сада',
        categoryId: 3
      },
      {
        id: 21,
        title: 'Декоративные коричневые орехи',
        price: 799,
        discont_price: 599,
        image: 'product_img/17.jpeg',
        description: 'Коричневые декоративные орехи для украшения',
        categoryId: 3
      },
      {
        id: 22,
        title: 'Жёлтая декоративная тыква',
        price: 699,
        discont_price: 499,
        image: 'product_img/18.jpeg',
        description: 'Яркая жёлтая декоративная тыква',
        categoryId: 3
      },
      {
        id: 23,
        title: 'Кормушка для птиц',
        price: 1299,
        discont_price: 1099,
        image: 'product_img/19.jpeg',
        description: 'Кормушка для птиц или почтовый ящик',
        categoryId: 3
      },
      {
        id: 24,
        title: 'Декоративный Санта для сада',
        price: 1999,
        discont_price: 1799,
        image: 'product_img/30.jpeg',
        description: 'Декоративный санта для огорода',
        categoryId: 3
      },
      {
        id: 25,
        title: 'Декоративная садовая машина',
        price: 2299,
        discont_price: 2099,
        image: 'product_img/31.jpeg',
        description: 'Декоративная машина для огорода',
        categoryId: 3
      },
      {
        id: 26,
        title: 'Новогодние кружки',
        price: 1299,
        discont_price: 1099,
        image: 'product_img/33.jpeg',
        description: 'Набор новогодних кружек для декора',
        categoryId: 3
      },
      {
        id: 27,
        title: 'Гирлянда для двери',
        price: 1599,
        discont_price: 1399,
        image: 'product_img/34.jpeg',
        description: 'Праздничная гирлянда для двери',
        categoryId: 3
      },
      {
        id: 28,
        title: 'Деревянные новогодние игрушки',
        price: 1899,
        discont_price: 1699,
        image: 'product_img/35.jpeg',
        description: 'Набор деревянных новогодних игрушек',
        categoryId: 3
      },
      {
        id: 29,
        title: 'Новогодний декор',
        price: 1499,
        discont_price: 1299,
        image: 'product_img/33.jpeg',
        description: 'Новогодние элементы декора',
        categoryId: 3
      },
      {
        id: 30,
        title: 'Садовая фигурка',
        price: 1799,
        discont_price: 1599,
        image: 'product_img/30.jpeg',
        description: 'Декоративная фигурка для сада',
        categoryId: 3
      },
      
      // Категория 4: Уход за растениями (ID 31-34)
      {
        id: 31,
        title: 'Рассада Espoma',
        price: 599,
        discont_price: 499,
        image: 'product_img/23.jpeg',
        description: 'Качественная рассада от Espoma',
        categoryId: 4
      },
      {
        id: 32,
        title: 'Рассада FoxFarm',
        price: 799,
        discont_price: 699,
        image: 'product_img/26.jpeg',
        description: 'Рассада FoxFarm - Happy Frog',
        categoryId: 4
      },
      {
        id: 33,
        title: 'Рассада Hoffman',
        price: 549,
        discont_price: 449,
        image: 'product_img/28.jpeg',
        description: 'Рассада от Hoffman',
        categoryId: 4
      },
      {
        id: 34,
        title: 'Diatomaceous Earth',
        price: 899,
        discont_price: 799,
        image: 'product_img/29.jpeg',
        description: 'Органическое средство от насекомых Diatomaceous Earth',
        categoryId: 4
      },
      
      // Категория 5: Садовый инвентарь (ID 35)
      {
        id: 35,
        title: 'Садовый набор',
        price: 2499,
        discont_price: 2299,
        image: 'product_img/5.jpeg', // Используем фото с ведром и лопатой
        description: 'Набор садового инвентаря для работы в огороде',
        categoryId: 5
      }
    ]);
    console.log(`✅ ${products.length} товаров создано`);
    
    // Запускаем сервер
    app.listen(PORT, () => {
      console.log(`\n🚀 Сервер запущен на http://localhost:${PORT}`);
      console.log(`📊 API доступно:`);
      console.log(`   • http://localhost:${PORT}/api`);
      console.log(`   • http://localhost:${PORT}/api/stats`);
      console.log(`   • http://localhost:${PORT}/health`);
      
      console.log(`\n📸 Описание категорий по фоткам:`);
      console.log(`   • Категория 1: Срезанные цветы (фото: много цветов разных цветов)`);
      console.log(`   • Категория 2: Горшки и кашпо (фото: пространство с горшками)`);
      console.log(`   • Категория 3: Садовый декор (фото: декорации для сада)`);
      console.log(`   • Категория 4: Уход за растениями (фото: удобрение и инструменты)`);
      console.log(`   • Категория 5: Садовый инвентарь (фото: ведро с землёй и лопатой)`);
      
      console.log(`\n📊 Распределение товаров:`);
      console.log(`   • Категория 1 (Срезанные цветы): 8 товаров (ID: 1-8)`);
      console.log(`   • Категория 2 (Горшки и кашпо): 11 товаров (ID: 9-19)`);
      console.log(`   • Категория 3 (Садовый декор): 11 товаров (ID: 20-30)`);
      console.log(`   • Категория 4 (Уход за растениями): 4 товара (ID: 31-34)`);
      console.log(`   • Категория 5 (Садовый инвентарь): 1 товар (ID: 35)`);
      
      console.log(`\n🌐 Доступ к изображениям:`);
      console.log(`   • Категории: http://localhost:${PORT}/category_img/1.jpeg`);
      console.log(`   • Товары: http://localhost:${PORT}/product_img/1.jpeg`);
      
      console.log(`\n🔗 Примеры запросов для тестирования:`);
      console.log(`   • Все категории: curl http://localhost:${PORT}/api/categories/all`);
      console.log(`   • Статистика: curl http://localhost:${PORT}/api/stats`);
      console.log(`   • Товары категории 2: curl http://localhost:${PORT}/api/categories/2/products`);
      
      console.log(`\n💡 Для React компонентов:`);
      console.log(`   // Получение категорий`);
      console.log(`   fetch('http://localhost:${PORT}/api/categories/all')`);
      console.log(`   `);
      console.log(`   // Получение товаров категории`);
      console.log(`   fetch('http://localhost:${PORT}/api/categories/1/products')`);
      console.log(`   `);
      console.log(`   // Отображение изображения товара`);
      console.log(`   <img src={'http://localhost:${PORT}/' + product.image} alt={product.title} />`);
      
      console.log(`\n⚠️  Проверьте что у вас есть все изображения:`);
      console.log(`   • 5 файлов в public/category_img/: 1.jpeg, 2.jpeg, 3.jpeg, 4.jpeg, 5.jpeg`);
      console.log(`   • 35 файлов в public/product_img/: 1.jpeg, 2.jpeg, ..., 35.jpeg`);
    });
  } catch (error) {
    console.error('❌ Ошибка запуска сервера:', error);
  }
}

// Обработка необработанных исключений
process.on('unhandledRejection', (err) => {
  console.error('⚠️ Необработанное исключение:', err);
});

// Запуск сервера
startServer();

module.exports = app;