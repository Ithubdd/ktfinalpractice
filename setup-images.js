const fs = require('fs');
const path = require('path');

// Создаем необходимые папки
const directories = [
    'public/images',
    'public/product_img',
    'public/category_img'
];

console.log('📁 Создаем структуру папок...');
directories.forEach(dir => {
    const fullPath = path.join(__dirname, dir);
    if (!fs.existsSync(fullPath)) {
        fs.mkdirSync(fullPath, { recursive: true });
        console.log(`   ✅ ${dir}`);
    } else {
        console.log(`   📂 ${dir} (уже существует)`);
    }
});

// Проверяем существующие файлы
console.log('\n🔍 Проверяем файлы в public/images/:');
const imagesPath = path.join(__dirname, 'public/images');
if (fs.existsSync(imagesPath)) {
    const files = fs.readdirSync(imagesPath);
    if (files.length > 0) {
        console.log(`Найдено ${files.length} файлов:`);
        files.slice(0, 10).forEach(file => {
            console.log(`   📄 ${file}`);
        });
        if (files.length > 10) {
            console.log(`   ... и еще ${files.length - 10} файлов`);
        }
    } else {
        console.log('Папка пуста! Добавьте файлы изображений.');
    }
}

console.log('\n📋 Рекомендации:');
console.log('1. Поместите изображения в папку public/images/');
console.log('2. Для категорий: category1.jpeg, category2.jpeg, ...');
console.log('3. Для товаров: product1.jpeg, product2.jpeg, ...');
console.log('4. Проверьте расширения файлов (.jpeg или .jpg)');
console.log('5. Запустите сервер: node server.js');
console.log('\n✅ Готово!');