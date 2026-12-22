# КТ#3. REST API с БД

## Задание

Представляем, что в нашей системе пользователи выставляют товары (продукты) на продажу, по аналогии с Авито. 

Основная задача: добавить слой данных к функционалу, разработанному в предыдущей КТ

## Требования и критерии

### Данные (до 3 баллов)

Обязательное требование к данной КТ: работа со слоем данных в ORM-стиле через библиотеку `Prisma 7`.

Описанные ниже поля необходимо занести в `schema.prisma`, после чего раскатывать изменения на БД через `prisma db push` либо `prisma migrate dev`.

#### Товары

Поле | Тип | Ограничения
--- | --- | ---
`id` | `number` | Генерируется автоматически
`name` | `string` | Обязательное, 2–100 символов
`price` | `number` | Обязательное, больше 0
`category` | `string` | Обязательное, одно из: *electronics*, *clothing*, *food*, *other*
`description` | `string` | Опциональное, максимум 500 символов
`imageUrl` | `string` | Опциональное, заполняется при загрузке
`archived` | `boolean` | Опциональное, по умолчанию *false*
`createdAt` | `string` | Генерируется автоматически
`accountEmail` | `string` | Уникальное, обязательное, не менее трёх символов

*В следующей КТ `accountEmail` заменится на связь с аккаунтом*

### Маршруты (до 11 баллов)

Работа с данными в контроллерах API также должна вестить только через `Prisma 7`. По всем маршрутам в ответе возвращается `JSON`, как для успешного выполнения, так и для ошибок (переиспользуйте миддлвары с прошлой КТ).

Маршрут | Баллы
--- | ---
`1. GET /api/products`  | **3**
| Возвращает список товаров (каждый товар обогащен почтой связанного аккаунта) в поле `data` и мета-поля `total`, `page`, `limit`, `pages`. Поддерживает фильтрацию (query-параметр `category` фильтрует по категории, query-параметры `minPrice` и `maxPrice` фильтруют по цене). Поддерживает пагинацию (через query-параметры `page` и `limit`). |
`2. GET /api/products/:id` | **2**
| Возвращает один товар, обогащенный информацией о почте из связанного аккаунта |
`3. POST /api/products` |  **2**
| Создает товар от имени пользователя, возвращает полную информацию о созданном товаре. Информация о пользователе поступает через хедер `Authorization`, остальные обязательные поля - в виде `multipart/form-data`. Требования к изображению: форматы *JPEG* и *PNG*, размер файла до 2 МБ. |
`4. PATCH /api/products/:id` | **4**
| Обновляет (частично) информацию о товаре от имени связанного пользователя, возвращает полную информацию о созданном товаре. Информация о пользователе поступает через хедер `Authorization`, `id` продукта - в параметре пути, обновляемые поля - в виде `multipart/form-data`. Могут быть обновлены поля названия, цены, категории, описания, изображение. |

### Схемы (до 6 баллов)

Схема | Связанный маршрут | Баллы
--- | --- | ---
`getManyProductsInputSchema` | `GET /api/products`  | **2**
| Валидация входных данных о фильтрации: query-параметры `category`, `minPrice`, `maxPrice`, `page`, `limit` |
`createProductInputSchema` | `POST /api/products` |  **2**
| Валидация входных данных для создания товара: хедер `Authorization`, обязательные поля в виде `multipart/form-data`. |
`updateProductInputSchema` | `PATCH /api/products/:id` | **2**
| Валидация входных данных для частичного обновления товара: хедер `Authorization`, `id` в параметрах пути, обновляемые поля в виде `multipart/form-data`. |

### Бонусные баллы и санкции

Критерий | Баллы
--- | ---
Проект полностью типизирован без единого `any` | **+ 2 балла**
Проект написан на `JS`, без типизации | **- 2 балла**

## Первые шаги

1. `npm install prisma@prev @prisma/client@7 @prisma/adapter-better-sqlite3 dotenv`
2. `npm install -D @types/better-sqlite3`
3. `npx prisma init --datasource-provider sqlite --output ../generated/prisma`
4. `npx prisma migrate dev --name init` либо `npm run db:migrate:up`

[Prisma ORM Docs](https://www.prisma.io/docs/orm/v7/prisma-client/queries/crud#read)

для коммита
результаты тестов
 <!-- C:\Users\r.protsak\Documents\fornode\node_kt3\ithub-backend-node-3> curl.exe -X POST "http://localhost:3000/api/products" `
>>   -H "Authorization: user@example.com" `
>>   -F "name=Phone" `                                                                                                                                         
>>   -F "price=999" `                                                                                                                                           -->
<!-- >>   -F "category=electronics"                                                                                                                                 
{"success":true,"data":{"id":2,"name":"Phone","price":999,"category":"electronics","description":null,"imageUrl":null,"archived":false,"createdAt":"2026-12-22T10:27:37.356Z","accountEmail":"user@example.com"}}
PS C:\Users\r.protsak\Documents\fornode\node_kt3\ithub-backend-node-3> curl.exe "http://localhost:3000/api/products?category=electronics&minPrice=500&page=1&limit=10"
{"success":true,"data":{"data":[{"id":2,"name":"Phone","price":999,"category":"electronics","description":null,"imageUrl":null,"archived":false,"createdAt":"2026-12-22T10:27:37.356Z","accountEmail":"user@example.com"}],"total":1,"page":1,"limit":10,"pages":1}}
PS C:\Users\r.protsak\Documents\fornode\node_kt3\ithub-backend-node-3> curl.exe "http://localhost:3000/api/products/1"
{"success":true,"data":{"id":1,"name":"bloose","price":5000,"category":"clothing","description":"new desc","imageUrl":"/static/27ec80bc-807a-4c36-b151-56da210c8a6c.png","archived":false,"createdAt":"2026-12-17T00:34:18.597Z","accountEmail":"test@example.com"}}
PS C:\Users\r.protsak\Documents\fornode\node_kt3\ithub-backend-node-3> curl.exe -X PATCH "http://localhost:3000/api/products/1" `
>>   -H "Authorization: user@example.com" `
>>   -F "price=899"
{"success":false,"error":{"message":"Forbidden"}}
PS C:\Users\r.protsak\Documents\fornode\node_kt3\ithub-backend-node-3>  -->