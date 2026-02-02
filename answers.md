# 1) Как вы можете описать процесс распространения событий в JavaScript (Event Propagation)? Расскажите о его основных фазах. Какие есть способы применения знаний о фазах распространения событий на практике?


ОТВЕТ:

Event Propagation (распространение событий) - это механизм, который определяет порядок обработки событий в DOM-дереве. Когда происходит событие (например, клик), оно проходит через три фазы:

1. ФАЗА ЗАХВАТА (Capturing Phase):
   - Событие движется от корня документа (window) вниз к целевому элементу
   - Проходит через всех предков целевого элемента
   - На этой фазе можно перехватить событие до того, как оно достигнет целевого элемента

2. ФАЗА ЦЕЛЕВОГО ЭЛЕМЕНТА (Target Phase):
   - Событие достигает целевого элемента, на котором произошло действие
   - Обработчики вызываются на самом целевом элементе

3. ФАЗА ВСПЛЫТИЯ (Bubbling Phase):
   - Событие движется обратно от целевого элемента вверх к корню документа
   - Проходит через всех предков целевого элемента
   - Это поведение по умолчанию для большинства событий

Пример:
```javascript
// HTML: <div id="parent"><button id="child">Click me</button></div>

const parent = document.getElementById('parent');
const child = document.getElementById('child');

// Фаза захвата (третий параметр true)
parent.addEventListener('click', () => console.log('Capturing: parent'), true);
child.addEventListener('click', () => console.log('Target: child'), false);
parent.addEventListener('click', () => console.log('Bubbling: parent'), false);

// При клике на кнопку выведется:
// Capturing: parent
// Target: child
// Bubbling: parent
```

ПРАКТИЧЕСКОЕ ПРИМЕНЕНИЕ:

1. Event Delegation (Делегирование событий):
   - Вместо добавления обработчиков на каждый элемент, добавляем один на родителя
   - Экономит память и упрощает управление динамическими элементами
   ```javascript
   // Вместо обработчика на каждую кнопку
   document.querySelectorAll('button').forEach(btn => {
     btn.addEventListener('click', handleClick);
   });
   
   // Используем делегирование
   document.getElementById('container').addEventListener('click', (e) => {
     if (e.target.tagName === 'BUTTON') {
       handleClick(e);
     }
   });
   ```

2. Остановка распространения:
   - event.stopPropagation() - останавливает распространение на текущей фазе
   - event.stopImmediatePropagation() - останавливает все обработчики на элементе
   ```javascript
   child.addEventListener('click', (e) => {
     e.stopPropagation(); // Родитель не получит событие
   });
   ```

3. Предотвращение поведения по умолчанию:
   - event.preventDefault() - отменяет стандартное поведение браузера
   ```javascript
   link.addEventListener('click', (e) => {
     e.preventDefault(); // Ссылка не перейдет по адресу
   });
   ```

4. Обработка на фазе захвата:
   - Полезно для логирования, аналитики или глобальной обработки
   ```javascript
   document.addEventListener('click', (e) => {
     // Логируем все клики на странице
     analytics.track('click', { target: e.target });
   }, true); // true = фаза захвата
   ```


# 2) Расскажите, что такое Promise в JavaScript, как он работает, какие основные состояния у него бывают? Каким еще способом можно обработать асинхронный код? Какую роль в асинхронности играет событийный цикл (Event Loop)?


ОТВЕТ:

PROMISE - это объект, представляющий результат асинхронной операции, которая может завершиться успешно или с ошибкой.

СОСТОЯНИЯ PROMISE:

1. PENDING (Ожидание):
   - Начальное состояние, операция еще не завершена
   - Promise находится в этом состоянии до вызова resolve() или reject()

2. FULFILLED (Выполнено):
   - Операция успешно завершена
   - Promise переходит в это состояние при вызове resolve(value)
   - Значение доступно через .then()

3. REJECTED (Отклонено):
   - Операция завершилась с ошибкой
   - Promise переходит в это состояние при вызове reject(error)
   - Ошибка доступна через .catch()

Важно: Promise может быть только в одном состоянии и переход необратим.

Пример:
```javascript
const promise = new Promise((resolve, reject) => {
  // PENDING состояние
  setTimeout(() => {
    const success = true;
    if (success) {
      resolve('Данные загружены'); // FULFILLED
    } else {
      reject(new Error('Ошибка загрузки')); // REJECTED
    }
  }, 1000);
});

promise
  .then(result => console.log(result)) // Обработка успеха
  .catch(error => console.error(error)) // Обработка ошибки
  .finally(() => console.log('Завершено')); // Всегда выполняется
```

КАК РАБОТАЕТ PROMISE:

1. Создается с помощью конструктора new Promise(executor)
2. Executor функция выполняется синхронно сразу
3. resolve/reject могут быть вызваны асинхронно
4. .then(), .catch(), .finally() возвращают новый Promise
5. Цепочка промисов позволяет последовательно обрабатывать асинхронные операции

```javascript
fetch('/api/data')
  .then(response => response.json()) // Возвращает Promise
  .then(data => processData(data))  // Возвращает Promise
  .then(result => console.log(result))
  .catch(error => console.error(error));
```

АЛЬТЕРНАТИВНЫЕ СПОСОБЫ ОБРАБОТКИ АСИНХРОННОГО КОДА:

1. CALLBACKS (Обратные вызовы):
   - Функции, передаваемые как аргументы
   - Проблема: "Callback Hell" (ад обратных вызовов)
   ```javascript
   getUser(userId, (user) => {
     getPosts(user.id, (posts) => {
       getComments(posts[0].id, (comments) => {
         // Вложенность растет
       });
     });
   });
   ```

2. ASYNC/AWAIT:
   - Синтаксический сахар над Promise
   - Делает асинхронный код похожим на синхронный
   ```javascript
   async function loadData() {
     try {
       const user = await getUser(userId);
       const posts = await getPosts(user.id);
       const comments = await getComments(posts[0].id);
       return comments;
     } catch (error) {
       console.error(error);
     }
   }
   ```

3. GENERATORS:
   - Функции с возможностью приостановки выполнения
   - Используются с библиотеками типа co.js
   ```javascript
   function* fetchData() {
     const user = yield getUser(userId);
     const posts = yield getPosts(user.id);
     return posts;
   }
   ```

4. OBSERVABLES (RxJS):
   - Потоки данных с возможностью отмены и композиции
   ```javascript
   fromEvent(button, 'click')
     .pipe(
       debounceTime(300),
       switchMap(() => fetch('/api/data'))
     )
     .subscribe(data => console.log(data));
   ```

СОБЫТИЙНЫЙ ЦИКЛ (EVENT LOOP):

Event Loop - это механизм, который управляет выполнением асинхронного кода в JavaScript.

СТРУКТУРА:

1. CALL STACK (Стек вызовов):
   - Хранит синхронные функции
   - LIFO (Last In, First Out)
   - Выполняется до полного опустошения

2. WEB APIs / C++ APIs:
   - setTimeout, setInterval, fetch, DOM события
   - Выполняются браузером или Node.js
   - После завершения колбэки попадают в очередь

3. CALLBACK QUEUE (Очередь колбэков):
   - Хранит готовые к выполнению колбэки
   - FIFO (First In, First Out)
   - Микро-задачи имеют приоритет

4. MICROTASK QUEUE (Очередь микро-задач):
   - Promise.then(), queueMicrotask(), MutationObserver
   - Выполняются после каждого макро-задания
   - Имеют приоритет над обычной очередью

ПРИНЦИП РАБОТЫ:

```javascript
console.log('1'); // Синхронно

setTimeout(() => console.log('2'), 0); // Макро-задача

Promise.resolve().then(() => console.log('3')); // Микро-задача

console.log('4'); // Синхронно

// Вывод: 1, 4, 3, 2
// Объяснение:
// 1. Выполняется синхронный код (1, 4)
// 2. Стек пуст, Event Loop берет микро-задачи (3)
// 3. Затем макро-задачи (2)
```

ПОЧЕМУ ЭТО ВАЖНО:

- JavaScript однопоточный, но Event Loop позволяет обрабатывать асинхронные операции
- Понимание Event Loop помогает избежать блокировки UI
- Правильное использование микро-задач улучшает производительность
- Помогает понять порядок выполнения кода


# 3) Что такое ООП, и какие его ключевые принципы вы могли бы описать? При объяснении приводите примеры. Максимально подробно расскажите о том, как ООП реализовано в JavaScript.


ОТВЕТ:

ООП (Объектно-Ориентированное Программирование) - это парадигма программирования, основанная на концепции объектов, которые содержат данные (свойства) и код (методы).

КЛЮЧЕВЫЕ ПРИНЦИПЫ ООП:

1. ИНКАПСУЛЯЦИЯ (Encapsulation):
   - Объединение данных и методов в одном объекте
   - Сокрытие внутренней реализации от внешнего доступа
   - Контроль доступа через публичные/приватные интерфейсы

Пример:
```javascript
class BankAccount {
  #balance = 0; // Приватное поле (ES2022)
  
  deposit(amount) {
    if (amount > 0) {
      this.#balance += amount;
    }
  }
  
  withdraw(amount) {
    if (amount > 0 && amount <= this.#balance) {
      this.#balance -= amount;
      return amount;
    }
    return 0;
  }
  
  getBalance() {
    return this.#balance; // Контролируемый доступ
  }
}

const account = new BankAccount();
account.deposit(100);
console.log(account.getBalance()); // 100
// account.#balance - ошибка, приватное поле недоступно
```

2. НАСЛЕДОВАНИЕ (Inheritance):
   - Механизм создания новых классов на основе существующих
   - Переиспользование кода и расширение функциональности
   - Создание иерархии классов

Пример:
```javascript
class Animal {
  constructor(name) {
    this.name = name;
  }
  
  speak() {
    console.log(`${this.name} издает звук`);
  }
  
  eat() {
    console.log(`${this.name} ест`);
  }
}

class Dog extends Animal {
  constructor(name, breed) {
    super(name); // Вызов конструктора родителя
    this.breed = breed;
  }
  
  speak() {
    console.log(`${this.name} лает: Гав-гав!`);
  }
  
  fetch() {
    console.log(`${this.name} приносит мяч`);
  }
}

const dog = new Dog('Бобик', 'Лабрадор');
dog.speak(); // Бобик лает: Гав-гав!
dog.eat();   // Бобик ест (унаследовано)
dog.fetch(); // Бобик приносит мяч (собственный метод)
```

3. ПОЛИМОРФИЗМ (Polymorphism):
   - Способность объектов разных типов обрабатываться через единый интерфейс
   - Разные классы могут реализовывать один и тот же метод по-разному
   - Позволяет писать более гибкий и расширяемый код

Пример:
```javascript
class Shape {
  area() {
    throw new Error('Метод area должен быть переопределен');
  }
}

class Circle extends Shape {
  constructor(radius) {
    super();
    this.radius = radius;
  }
  
  area() {
    return Math.PI * this.radius ** 2;
  }
}

class Rectangle extends Shape {
  constructor(width, height) {
    super();
    this.width = width;
    this.height = height;
  }
  
  area() {
    return this.width * this.height;
  }
}

// Полиморфизм в действии
const shapes = [
  new Circle(5),
  new Rectangle(4, 6),
  new Circle(3)
];

shapes.forEach(shape => {
  console.log(`Площадь: ${shape.area()}`); // Разные реализации, один интерфейс
});
```

4. АБСТРАКЦИЯ (Abstraction):
   - Упрощение сложных систем путем выделения важных характеристик
   - Сокрытие деталей реализации
   - Фокус на том, что объект делает, а не как

Пример:
```javascript
class Car {
  constructor(model) {
    this.model = model;
    this.engine = new Engine();
    this.transmission = new Transmission();
  }
  
  start() {
    this.engine.ignite();
    this.transmission.engage();
    console.log(`${this.model} заведена`);
  }
  
  drive() {
    // Пользователю не нужно знать о внутреннем устройстве
    this.engine.providePower();
    this.transmission.shiftGear();
  }
}

// Пользователь работает с простым интерфейсом
const car = new Car('Toyota');
car.start(); // Не нужно знать, как работает двигатель
```

ООП В JAVASCRIPT:

JavaScript использует прототипное наследование, а не классическое (как в Java/C++).

1. ПРОТОТИПНОЕ НАСЛЕДОВАНИЕ:

```javascript
// Каждый объект имеет скрытое свойство [[Prototype]]
// Доступ через __proto__ или Object.getPrototypeOf()

const animal = {
  type: 'Animal',
  speak() {
    console.log('Звук животного');
  }
};

const dog = {
  name: 'Бобик',
  __proto__: animal // Наследование через прототип
};

dog.speak(); // 'Звук животного' (найдено в прототипе)
console.log(dog.type); // 'Animal'
```

2. КОНСТРУКТОРЫ И ПРОТОТИПЫ:

```javascript
function Animal(name) {
  this.name = name;
}

Animal.prototype.speak = function() {
  console.log(`${this.name} издает звук`);
};

function Dog(name, breed) {
  Animal.call(this, name); // Вызов родительского конструктора
  this.breed = breed;
}

// Наследование прототипа
Dog.prototype = Object.create(Animal.prototype);
Dog.prototype.constructor = Dog;

Dog.prototype.speak = function() {
  console.log(`${this.name} лает`);
};

const dog = new Dog('Бобик', 'Лабрадор');
dog.speak(); // 'Бобик лает'
```

3. ES6 КЛАССЫ (Синтаксический сахар):

```javascript
class Animal {
  constructor(name) {
    this.name = name;
  }
  
  speak() {
    console.log(`${this.name} издает звук`);
  }
  
  static create(name) {
    return new Animal(name);
  }
}

class Dog extends Animal {
  constructor(name, breed) {
    super(name);
    this.breed = breed;
  }
  
  speak() {
    super.speak(); // Вызов метода родителя
    console.log('Гав-гав!');
  }
}

// Под капотом все равно прототипы
console.log(Dog.prototype.__proto__ === Animal.prototype); // true
```

4. МИКСИНЫ (Mixins) - альтернатива множественному наследованию:

```javascript
const CanFly = {
  fly() {
    console.log(`${this.name} летит`);
  }
};

const CanSwim = {
  swim() {
    console.log(`${this.name} плавает`);
  }
};

class Duck {
  constructor(name) {
    this.name = name;
  }
}

// Применение миксинов
Object.assign(Duck.prototype, CanFly, CanSwim);

const duck = new Duck('Дональд');
duck.fly();  // 'Дональд летит'
duck.swim(); // 'Дональд плавает'
```

5. ПРИВАТНЫЕ ПОЛЯ И МЕТОДЫ (ES2022):

```javascript
class BankAccount {
  #balance = 0; // Приватное поле
  #pin = '1234';
  
  #validatePin(pin) { // Приватный метод
    return this.#pin === pin;
  }
  
  withdraw(amount, pin) {
    if (this.#validatePin(pin)) {
      this.#balance -= amount;
    }
  }
}
```

6. GETTERS И SETTERS:

```javascript
class Person {
  constructor(firstName, lastName) {
    this.firstName = firstName;
    this.lastName = lastName;
  }
  
  get fullName() {
    return `${this.firstName} ${this.lastName}`;
  }
  
  set fullName(value) {
    [this.firstName, this.lastName] = value.split(' ');
  }
}

const person = new Person('Иван', 'Иванов');
console.log(person.fullName); // 'Иван Иванов'
person.fullName = 'Петр Петров';
console.log(person.firstName); // 'Петр'
```

ОСОБЕННОСТИ ООП В JAVASCRIPT:

- Прототипное наследование вместо классического
- Динамическая природа - можно добавлять свойства/методы в runtime
- Гибкость - можно изменять прототипы объектов
- Отсутствие строгой типизации
- Поддержка функционального программирования наравне с ООП


# 4) Опишите максимально детально, как браузер обрабатывает URL, начиная с момента его ввода в адресную строку и заканчивая отображением страницы. Какие технологии позволяют ускорить процесс? Какие проблемы (безопасность, междоменное взаимодействие) могут возникать в процессе?


ОТВЕТ:

ПРОЦЕСС ОБРАБОТКИ URL В БРАУЗЕРЕ:

1. ВВОД URL И ПАРСИНГ:

Пользователь вводит URL в адресную строку:
```
https://example.com:443/path/to/page?param=value#section
```

Браузер парсит URL:
- Protocol (https://)
- Domain (example.com)
- Port (:443)
- Path (/path/to/page)
- Query (?param=value)
- Fragment (#section)

2. ПРОВЕРКА КЭША:

Браузер проверяет кэш:
- DNS кэш (IP адрес домена)
- HTTP кэш (закешированные ресурсы)
- Service Worker кэш (если есть)

Если ресурс найден в кэше и валиден:
- Проверка Cache-Control заголовков
- Если свежий - используется из кэша
- Если устарел - отправляется запрос с If-None-Match / If-Modified-Since

3. DNS LOOKUP (Разрешение доменного имени):

Если IP не в кэше:
```
1. Проверка hosts файла
2. Запрос к локальному DNS серверу (ISP)
3. Если не найден - запрос к корневым DNS серверам
4. Рекурсивный поиск через DNS иерархию:
   .com → example.com → IP адрес
```

Процесс:
- DNS запрос к корневому серверу (.com)
- Получение адреса сервера .com
- Запрос к серверу .com для example.com
- Получение IP адреса (например, 93.184.216.34)

4. УСТАНОВЛЕНИЕ TCP СОЕДИНЕНИЯ:

TCP Handshake (3-way handshake):
```
1. Client → Server: SYN (синхронизация)
2. Server → Client: SYN-ACK (подтверждение + синхронизация)
3. Client → Server: ACK (подтверждение)
```

Для HTTPS дополнительно:
- TLS Handshake
- Обмен сертификатами
- Установка шифрованного соединения

5. HTTP ЗАПРОС:

Браузер отправляет HTTP запрос:
```http
GET /path/to/page HTTP/1.1
Host: example.com
User-Agent: Mozilla/5.0...
Accept: text/html,application/xhtml+xml
Accept-Language: ru-RU,ru
Accept-Encoding: gzip, deflate, br
Connection: keep-alive
Cookie: session_id=abc123
```

6. ОБРАБОТКА НА СЕРВЕРЕ:

Сервер обрабатывает запрос:
- Роутинг (определение обработчика)
- Обработка middleware
- Выполнение бизнес-логики
- Генерация HTML/JSON ответа

Сервер отправляет ответ:
```http
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Content-Length: 12345
Cache-Control: max-age=3600
Set-Cookie: session_id=xyz789
Date: Mon, 01 Jan 2024 12:00:00 GMT

<!DOCTYPE html>
<html>...</html>
```

7. ПАРСИНГ HTML:

Браузер получает HTML и начинает парсинг:

a) Токенизация (Tokenization):
   - Разбиение HTML на токены
   - <html>, <head>, <body>, <div> и т.д.

b) Построение DOM дерева:
   - Создание узлов для каждого элемента
   - Построение иерархии родитель-потомок
   - DOM (Document Object Model) готов

c) Построение CSSOM:
   - Парсинг CSS файлов и <style> тегов
   - Построение CSS Object Model
   - Определение стилей для каждого элемента

8. РЕНДЕРИНГ:

a) Render Tree:
   - Объединение DOM и CSSOM
   - Только видимые элементы (скрытые исключены)
   - Определение стилей для каждого узла

b) Layout (Reflow):
   - Расчет позиций и размеров элементов
   - Определение координат каждого элемента
   - Учет всех CSS правил (flexbox, grid, positioning)

c) Paint:
   - Отрисовка пикселей
   - Заполнение цветов, границ, теней
   - Создание слоев (layers)

d) Composite:
   - Объединение слоев
   - Применение трансформаций
   - Финальная композиция для экрана

9. ЗАГРУЗКА РЕСУРСОВ:

Параллельная загрузка:
- JavaScript файлы
- CSS файлы
- Изображения
- Шрифты
- Другие ресурсы

Для каждого ресурса повторяется процесс:
- DNS lookup (если другой домен)
- TCP соединение
- HTTP запрос
- Получение ответа

10. ВЫПОЛНЕНИЕ JAVASCRIPT:

a) Парсинг JavaScript:
   - Лексический анализ
   - Синтаксический анализ
   - Построение AST (Abstract Syntax Tree)

b) Компиляция:
   - JIT компиляция (Just-In-Time)
   - Оптимизация кода
   - Создание машинного кода

c) Выполнение:
   - Выполнение в главном потоке
   - Обработка событий
   - Обновление DOM (если нужно)

11. ОТОБРАЖЕНИЕ:

- Обновление экрана
- Отображение контента пользователю
- Готовность к взаимодействию

ТЕХНОЛОГИИ ДЛЯ УСКОРЕНИЯ:

1. HTTP/2 И HTTP/3:
   - Мультиплексирование (несколько запросов в одном соединении)
   - Server Push (сервер отправляет ресурсы заранее)
   - Сжатие заголовков (HPACK)
   - HTTP/3 использует QUIC (UDP вместо TCP)

2. КЭШИРОВАНИЕ:
   - Browser Cache (локальное хранение)
   - CDN (Content Delivery Network)
   - Service Workers (кэширование на клиенте)
   - HTTP Cache Headers (Cache-Control, ETag, Last-Modified)

3. СЖАТИЕ:
   - Gzip / Brotli сжатие
   - Минификация CSS/JS
   - Оптимизация изображений (WebP, AVIF)
   - Tree-shaking (удаление неиспользуемого кода)

4. LAZY LOADING:
   - Отложенная загрузка изображений
   - Code splitting (разделение JS на части)
   - Динамический импорт модулей

5. ПРЕФЕТЧИНГ И ПРЕЛОАДИНГ:
   ```html
   <link rel="prefetch" href="/next-page.html">
   <link rel="preload" href="/critical.css" as="style">
   <link rel="dns-prefetch" href="//cdn.example.com">
   ```

6. КРИТИЧЕСКИЙ CSS:
   - Inline критический CSS
   - Отложенная загрузка остального CSS

7. ОПТИМИЗАЦИЯ РЕНДЕРИНГА:
   - Использование will-change для анимаций
   - transform вместо position для анимаций
   - Виртуализация длинных списков

ПРОБЛЕМЫ БЕЗОПАСНОСТИ:

1. XSS (Cross-Site Scripting):
   - Внедрение вредоносного JavaScript
   - Защита: санитизация входных данных, CSP заголовки
   ```html
   Content-Security-Policy: default-src 'self'; script-src 'self'
   ```

2. CSRF (Cross-Site Request Forgery):
   - Подделка запросов от имени пользователя
   - Защита: CSRF токены, SameSite cookies
   ```javascript
   Set-Cookie: session=abc123; SameSite=Strict
   ```

3. MITM (Man-in-the-Middle):
   - Перехват трафика
   - Защита: HTTPS, HSTS заголовки
   ```http
   Strict-Transport-Security: max-age=31536000; includeSubDomains
   ```

4. DNS SPOOFING:
   - Подмена DNS ответов
   - Защита: DNSSEC, использование надежных DNS серверов

5. COOKIE HIJACKING:
   - Кража сессионных cookies
   - Защита: HttpOnly, Secure флаги
   ```javascript
   Set-Cookie: session=abc; HttpOnly; Secure; SameSite=Strict
   ```

МЕЖДОМЕННОЕ ВЗАИМОДЕЙСТВИЕ (CORS):

1. SAME-ORIGIN POLICY:
   - Браузер блокирует запросы к другому домену
   - Origin = protocol + domain + port
   - https://example.com:443 ≠ http://example.com:80

2. CORS (Cross-Origin Resource Sharing):
   - Механизм разрешения междоменных запросов
   - Сервер должен отправить заголовки:
   ```http
   Access-Control-Allow-Origin: https://example.com
   Access-Control-Allow-Methods: GET, POST, PUT
   Access-Control-Allow-Headers: Content-Type
   Access-Control-Allow-Credentials: true
   ```

3. PREFLIGHT ЗАПРОСЫ:
   - Для сложных запросов (PUT, DELETE, custom headers)
   - Браузер сначала отправляет OPTIONS запрос
   - Сервер должен ответить разрешающими заголовками

4. ПРОБЛЕМЫ CORS:
   - Неправильная настройка на сервере
   - Утечка данных через неправильные заголовки
   - CORS не защищает от XSS

5. АЛЬТЕРНАТИВЫ CORS:
   - JSONP (устаревший, небезопасный)
   - Proxy сервер
   - WebSockets (не подпадают под CORS)

ДРУГИЕ ПРОБЛЕМЫ:

1. ПРОИЗВОДИТЕЛЬНОСТЬ:
   - Блокирующий JavaScript
   - Большие размеры файлов
   - Множественные HTTP запросы

2. СОВМЕСТИМОСТЬ:
   - Разные браузеры, разные возможности
   - Полифиллы для старых браузеров

3. ДОСТУПНОСТЬ:
   - SEO оптимизация
   - Поддержка скринридеров
   - Семантическая разметка
