// Здесь меняются контакты и ассортимент. Для приёма заявок укажите свой Telegram с @ или без него.
const shop = {
  telegram: '', phone: '',
  address: 'Демонстрационная витрина', hours: 'Заказы не отправляются',
  base: 29990
};
const groups=['Все товары','Готовые ПК','Видеокарты','Процессоры','Оперативная память','SSD','Блоки питания'];
const labels=['','Готовый ПК','Видеокарта','Процессор','Оперативная память','SSD','Блок питания'];
const icons=['grid','pc','gpu','cpu','ram','ssd','psu'];
const fields=[[],['Процессор','Видеокарта','Память','Накопитель','Блок питания'],['Видеопамять','Шина памяти','Рекомендуемый БП'],['Сокет','Ядра / потоки','Память','Частота до'],['Стандарт','Объём','Скорость'],['Объём','Форм-фактор','Интерфейс'],['Мощность','Сертификат','Форм-фактор']];
// Скопируйте объект целиком, дайте ему новый id и измените поля.
// cat: 1 — ПК, 2 — видеокарта, 3 — процессор, 4 — память, 5 — SSD, 6 — БП.
// img: номер, "case.png", "pc/case.png" или "https://example.com/case.webp".
// БП и видеокарта: мощность можно указать как "750 Вт", "от 750 Вт" или "750 W".
// Первая сборка в списке показывается на баннере. Срок warranty — обычный текст.
const products = [
  {
    id: 'apex', cat: 1, brand: 'VOLT', name: 'VOLT Apex',
    price: 189990, img: 0, warranty: '3 года', badge: 'Хит продаж',
    spec: ["Ryzen 7 9800X3D","GeForce RTX 5070 Ti","32 ГБ DDR5","2 ТБ NVMe","850 Вт"]
  },
  {
    id: 'g5070', cat: 2, brand: 'ASUS', name: 'ASUS GeForce RTX 5070 Ti',
    price: 92990, img: 1, warranty: '3 года', badge: '',
    spec: ["16 ГБ GDDR7","256 бит","750 Вт"]
  },
  {
    id: 'c9800', cat: 3, brand: 'AMD', name: 'AMD Ryzen 7 9800X3D',
    price: 47990, img: 2, warranty: '3 года', badge: 'Хит продаж',
    spec: ["AM5","8 / 16","DDR5","5,2 ГГц"]
  },
  {
    id: 'start', cat: 1, brand: 'VOLT', name: 'VOLT Start',
    price: 84990, img: 22, warranty: '3 года', badge: '',
    spec: ["Intel Core i5-12400F","AMD Radeon RX 7600","32 ГБ DDR4","1 ТБ NVMe","650 Вт"]
  },
  {
    id: 'i5', cat: 3, brand: 'Intel', name: 'Intel Core i5-12400F',
    price: 11490, img: 13, warranty: '3 года', badge: '',
    spec: ["LGA1700","6 / 12","DDR4 / DDR5","4,4 ГГц"]
  },
  {
    id: 'rx7600', cat: 2, brand: 'Sapphire', name: 'Sapphire AMD Radeon RX 7600',
    price: 27990, img: 17, warranty: '3 года', badge: '',
    spec: ["8 ГБ GDDR6","128 бит","550 Вт"]
  },
  {
    id: 'air', cat: 1, brand: 'VOLT', name: 'VOLT Air',
    price: 98990, img: 23, warranty: '3 года', badge: '',
    spec: ["Ryzen 7 5700X","GeForce RTX 5060","32 ГБ DDR4","1 ТБ NVMe","650 Вт"]
  },
  {
    id: 'r32', cat: 4, brand: 'Kingston', name: 'Kingston FURY Beast RGB',
    price: 15990, img: 3, warranty: '10 лет', badge: '',
    spec: ["DDR5","32 ГБ (2 × 16)","6000 МТ/с"]
  },
  {
    id: 'd2', cat: 5, brand: 'Samsung', name: 'Samsung 990 PRO',
    price: 17990, img: 4, warranty: '5 лет', badge: '',
    spec: ["2 ТБ","M.2 2280","PCIe 4.0 ×4"]
  },
  {
    id: 'p850', cat: 6, brand: 'Corsair', name: 'Corsair RM850e',
    price: 13490, img: 5, warranty: '7 лет', badge: '',
    spec: ["850 Вт","80 PLUS Gold","ATX"]
  },
  {
    id: 'ice', cat: 1, brand: 'VOLT', name: 'VOLT Frost',
    price: 259990, img: 6, warranty: '3 года', badge: 'Новинка',
    spec: ["Ryzen 7 9800X3D","GeForce RTX 5080","64 ГБ DDR5","2 ТБ NVMe","1000 Вт"]
  },
  {
    id: 'rx9070', cat: 2, brand: 'AMD', name: 'AMD Radeon RX 9070 XT',
    price: 79990, img: 16, warranty: '3 года', badge: '',
    spec: ["16 ГБ GDDR6","256 бит","750 Вт"]
  },
  {
    id: 'i7', cat: 3, brand: 'Intel', name: 'Intel Core i7-14700F',
    price: 32990, img: 14, warranty: '3 года', badge: '',
    spec: ["LGA1700","20 / 28","DDR4 / DDR5","5,4 ГГц"]
  },
  {
    id: 'g5080', cat: 2, brand: 'MSI', name: 'MSI GeForce RTX 5080',
    price: 139990, img: 12, warranty: '3 года', badge: 'Новинка',
    spec: ["16 ГБ GDDR7","256 бит","850 Вт"]
  },
  {
    id: 'wood', cat: 1, brand: 'VOLT', name: 'VOLT Terra',
    price: 139990, img: 8, warranty: '3 года', badge: '',
    spec: ["Ryzen 7 9700X","GeForce RTX 5070","32 ГБ DDR5","1 ТБ NVMe","750 Вт"]
  },
  {
    id: 'g5060', cat: 2, brand: 'Palit', name: 'Palit GeForce RTX 5060 Ti',
    price: 49990, img: 7, warranty: '3 года', badge: '',
    spec: ["16 ГБ GDDR7","128 бит","600 Вт"]
  },
  {
    id: 'c9700', cat: 3, brand: 'AMD', name: 'AMD Ryzen 7 9700X',
    price: 28490, img: 15, warranty: '3 года', badge: '',
    spec: ["AM5","8 / 16","DDR5","5,5 ГГц"]
  },
  {
    id: 'd1', cat: 5, brand: 'Kingston', name: 'Kingston KC3000',
    price: 9990, img: 11, warranty: '5 лет', badge: '',
    spec: ["1 ТБ","M.2 2280","PCIe 4.0 ×4"]
  },
  {
    id: 'r64', cat: 4, brand: 'Corsair', name: 'Corsair Vengeance RGB',
    price: 29990, img: 20, warranty: '10 лет', badge: '',
    spec: ["DDR5","64 ГБ (2 × 32)","6000 МТ/с"]
  },
  {
    id: 'p650', cat: 6, brand: 'DeepCool', name: 'DeepCool PK650D',
    price: 5590, img: 9, warranty: '5 лет', badge: '',
    spec: ["650 Вт","80 PLUS Bronze","ATX"]
  },
  {
    id: 'g5070b', cat: 2, brand: 'MSI', name: 'MSI GeForce RTX 5070',
    price: 65990, img: 18, warranty: '3 года', badge: '',
    spec: ["12 ГБ GDDR7","192 бит","650 Вт"]
  },
  {
    id: 'c5700', cat: 3, brand: 'AMD', name: 'AMD Ryzen 7 5700X',
    price: 13990, img: 19, warranty: '3 года', badge: '',
    spec: ["AM4","8 / 16","DDR4","4,6 ГГц"]
  },
  {
    id: 'r4', cat: 4, brand: 'Kingston', name: 'Kingston FURY Beast',
    price: 7490, img: 10, warranty: '10 лет', badge: '',
    spec: ["DDR4","32 ГБ (2 × 16)","3200 МТ/с"]
  },
  {
    id: 'p1000', cat: 6, brand: 'MSI', name: 'MSI MAG A1000GL',
    price: 17990, img: 24, warranty: '10 лет', badge: '',
    spec: ["1000 Вт","80 PLUS Gold","ATX"]
  },
  {
    id: 'd4', cat: 5, brand: 'WD', name: 'WD Black SN850X',
    price: 33490, img: 21, warranty: '5 лет', badge: '',
    spec: ["4 ТБ","M.2 2280","PCIe 4.0 ×4"]
  },
  {
    id: 'p750', cat: 6, brand: 'DeepCool', name: 'DeepCool PN750M',
    price: 9490, img: 25, warranty: '5 лет', badge: '',
    spec: ["750 Вт","80 PLUS Gold","ATX"]
  },
];

const reviews = [];
