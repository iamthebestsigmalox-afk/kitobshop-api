# KitobShop API (NestJS)

[![CI](https://github.com/iamthebestsigmalox-afk/kitobshop-api/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/iamthebestsigmalox-afk/kitobshop-api/actions/workflows/ci.yml)

REST API книжного магазина KitobShop: категории, книги, заказы и **отзывы о книгах (Review)**.

- GitHub: **https://github.com/iamthebestsigmalox-afk/kitobshop-api**
- Swagger UI: **http://localhost:3000/docs**
- API: `http://localhost:3000/api/v1`

## Запуск

```bash
npm install
npm run build && npm run start:prod   # http://localhost:3000
# или в режиме разработки
npm run start:dev
```

Данные хранятся в `db.json` в корне проекта (JSON-хранилище `StoreService`).

### Токены (Bearer)

| Роль | Токен по умолчанию | Переменная окружения |
|---|---|---|
| **ADMIN** | `kitobshop-secret-token` | `ADMIN_TOKEN` |
| **USER** (обычный вошедший пользователь) | `kitobshop-user-token` | `USER_TOKEN` |

Заголовок: `Authorization: Bearer <token>`.
Пример запуска со своими токенами:

```bash
ADMIN_TOKEN=my-admin-token USER_TOKEN=my-user-token npm run start:prod
```

В Swagger UI нажмите **Authorize**, введите токен без слова `Bearer` и выполняйте запросы.

## Эндпоинты

| Метод | Путь | Доступ | Описание |
|---|---|---|---|
| POST | `/category` | ADMIN | Добавить категорию `{name, description?}` |
| GET | `/category` | 🌐 все | Категории |
| POST | `/book` | ADMIN | Добавить книгу `{title, author, price, categoryId, stock?, description?, featured?}` |
| GET | `/book` | 🌐 все | Все книги (`?categoryId=`, `?search=`) |
| GET | `/book/featured` | 🌐 все | Топ-книги (`featured: true`) |
| POST | `/order` | 🌐 все | Оформить заказ `{customerName, phone, address?, items:[{bookId, quantity}]}` |
| GET | `/order` | ADMIN | Заказы |
| **GET** | **`/review`** | **🌐 все** | **Список отзывов (`?bookId=`), в каждом отзыве объект `book`** |
| **POST** | **`/review`** | **USER или ADMIN** | **Добавить отзыв `{text, rating, bookId}`** |
| **DELETE** | **`/review/:id`** | **только ADMIN** | **Удалить отзыв** |

Коды ответов для отзывов:

- `POST /review` без токена → **401 Unauthorized**; с токеном USER/ADMIN → **201 Created**; несуществующая книга → 404; `rating` вне 1–5 → 400.
- `DELETE /review/:id` без токена → **401**; с токеном USER → **403 Forbidden** («Недостаточно прав: требуется роль admin»); с токеном ADMIN → **200 OK** (возвращается удалённый отзыв); несуществующий id → 404.
- `GET /review` → **200 OK** без авторизации.

## Домашнее задание урока 4 — отзывы (Review)

### Что сделано

1. **Review: `text`, `rating` (1–5), связь с книгой `@ManyToOne`**
   - Модель `Review` (`src/store/store.service.ts`): `id`, `text`, `rating` (целое 1–5), `bookId`, `createdAt`.
   - Связь **ManyToOne: Review → Book**: много отзывов относятся к одной книге через `bookId` (`// @ManyToOne(() => Book)`), обратное разрешение — в `ReviewService.withBook()` каждый отзыв возвращается с объектом `book: { id, title, author }`.
   - Валидация DTO (`src/review/dto/create-review.dto.ts`): `text` — непустая строка до 2000 символов, `rating` — целое `@Min(1) @Max(5)`, `bookId` — целое; существование книги проверяется в сервисе (404, если книги нет).
2. **Роли на правильных дверях**
   - `AuthGuard` проверяет Bearer-токен и определяет роль (`admin` / `user`), `RolesGuard` + декоратор `@Roles('admin')` ограничивают доступ.
   - `GET /review` — публичный (без guard'ов).
   - `POST /review` — `@UseGuards(AuthGuard)` — любой вошедший (USER или ADMIN).
   - `DELETE /review/:id` — `@UseGuards(AuthGuard, RolesGuard)` + `@Roles('admin')` — только ADMIN.
   - Существующие защищённые эндпоинты (`POST /category`, `POST /book`, `GET /order`) закреплены за ролью ADMIN.
3. **Swagger** подключён в `src/main.ts`: `http://localhost:3000/docs`, схема Bearer (`addBearerAuth('bearer')`), описания ответов 201/400/401/403/404.
4. **Три скриншота из Swagger** лежат в `docs/screenshots/` (см. ниже).
5. **Промпты агенту** — в разделе ниже.

### Скриншоты из Swagger

1. `POST /review` **без токена → 401 Unauthorized**:

   ![POST /review без токена — 401](docs/screenshots/01-post-review-401.png)

2. `DELETE /review/2` с токеном обычного пользователя (**USER**) → **403 Forbidden**:

   ![DELETE /review обычным пользователем — 403](docs/screenshots/02-delete-review-403.png)

3. `DELETE /review/2` с токеном **ADMIN** → **200 OK**, в ответе удалённый отзыв со связанной книгой `book`:

   ![DELETE /review администратором — 200](docs/screenshots/03-delete-review-200-admin.png)

## Домашнее задание урока 5 — unit-тесты доставки (Jest)

Реализована функция `deliveryFee(total)` в `src/delivery/delivery.ts`:

- `total >= 100 000` → доставка **0**;
- `total < 100 000` → доставка **15 000**.

В `src/delivery/delivery.spec.ts` — три теста (`it`), в каждом есть `expect`:

1. `150 000 — доставка бесплатно` → `0`;
2. `ровно 100 000 — доставка бесплатно (граница)` → `0`;
3. `99 000 — доставка 15 000` → `15000`.

Запуск тестов: `npm test` (Jest + ts-jest настроены в `package.json`, каталог `devDependencies`).

Проверка красного → зелёного:

- На шаге 3 эталон в тесте на границу был специально записан неверно (`toBe(15000)` вместо `toBe(0)`) — `npm test` стал красным с `Expected: 15000` / `Received: 0`:

  ![npm test — красный: Expected 15000 / Received 0](docs/screenshots/04-delivery-red.png)

- После исправления эталона (`toBe(0)`) — `3 passed, 3 total`:

  ![npm test — зелёный: 3 passed](docs/screenshots/05-delivery-green.png)

## Домашнее задание урока 7 — граничные случаи и guard (applyCoupon)

Реализована функция `applyCoupon(total, percent)` в `src/coupon/coupon.ts`:

- Guard в начале функции: `percent < 0` или `percent > 100` → `throw`; `total` не число (строка, `NaN` и т.п.) → `throw`.
- Скидка: `total - (total * percent) / 100` (с округлением до копеек).

Тесты в `src/coupon/coupon.spec.ts`:

- happy path: `applyCoupon(100000, 10)` → `90000`;
- границы: `0%` → `100000`, `100%` → `0`;
- за границами: `101` и `-1` → `toThrow()` (через `() => applyCoupon(...)`);
- не число: `"ikki"` → `toThrow()`.

Все тесты зелёные (`2 suites, 9 tests passed`):

![npm test — зелёный: 9 passed, включая applyCoupon](docs/screenshots/06-coupon-green.png)

## Домашнее задание урока 12 — красная лента CI/CD → зелёная (GitHub Actions + Copilot)

### Pipeline (GitHub Actions)

Workflow лежит в `.github/workflows/ci.yml`: запускается на `push` в `main` и `pull_request`, ставит Node.js 20, выполняет `npm ci`, `npm test -- --no-color` и `npm run build`.

- Репозиторий: **https://github.com/iamthebestsigmalox-afk/kitobshop-api**
- Первый зелёный запуск (workflow добавлен): https://github.com/iamthebestsigmalox-afk/kitobshop-api/actions/runs/51139390151

### 1–2. Красный run и разбор журнала

В коммите `a37a3f3` специально сломал расчёт в сервисе: в `src/delivery/delivery.ts` в строке 10 заменил `total >= FREE_DELIVERY_FROM` на `total > FREE_DELIVERY_FROM`. Push → workflow **CI** упал на шаге **Run unit tests** (job «Tests (Jest) + build», exit code 1).

- Красный run: **https://github.com/iamthebestsigmalox-afk/kitobshop-api/actions/runs/51139572183**

Выписка из журнала (job `157931386479`, шаг «Run unit tests»):

```text
FAIL src/delivery/delivery.spec.ts
  deliveryFee › ровно 100 000 — доставка бесплатно (граница)

    expect(received).toBe(expected) // Object.is equality

    Expected: 0
    Received: 15000

       8 |   it('ровно 100 000 — доставка бесплатно (граница)', () => {
    >  9 |     expect(deliveryFee(100000)).toBe(0);
         |                                 ^
      10 |   });

      at Object.<anonymous> (delivery/delivery.spec.ts:9:33)

Test Suites: 1 failed, 1 passed, 2 total
Tests:       1 failed, 8 passed, 9 total
```

Итог разбора:
- **файл:** `src/delivery/delivery.spec.ts` (упавший тест), **строка 9**: `expect(deliveryFee(100000)).toBe(0);`
- **ожидалось / получено:** `Expected: 0` / `Received: 15000`
- **причина:** в `src/delivery/delivery.ts`, строка 10: `if (total > FREE_DELIVERY_FROM) return 0;` — строгое `>` не срабатывает при `total = 100000`, поэтому функция возвращает `15000` вместо `0`.

### 3–4. Точный запрос к Copilot и решение

Запрос к Copilot:

```text
В CI упал тест Jest. Данные из журнала:
FAIL src/delivery/delivery.spec.ts
тест: deliveryFee › «ровно 100 000 — доставка бесплатно (граница)»
файл: src/delivery/delivery.spec.ts, строка 9: expect(deliveryFee(100000)).toBe(0);
Expected: 0
Received: 15000
Код: src/delivery/delivery.ts, строка 10: if (total > FREE_DELIVERY_FROM) return 0; (DELIVERY_FEE = 15000, FREE_DELIVERY_FROM = 100000).
Предложи минимальное исправление, которое вернёт 0 для заказа ровно на 100 000 и не изменит поведение для 150 000 и 99 000.
```

Предложение Copilot:

> В `src/delivery/delivery.ts`, строка 10, замените строгое сравнение `if (total > FREE_DELIVERY_FROM)` на нестрогое `if (total >= FREE_DELIVERY_FROM)`. Тогда при `total = 100000` условие истинно и функция вернёт `0`; для `150000` результат останется `0`, для `99000` — `15000`.

Решение: **принято**. Предложение совпадает с причиной из журнала: `>` отсекал ровно границу `100000`, а `>=` делает `Expected: 0` для `deliveryFee(100000)`; остальные тесты (`150000 → 0`, `99000 → 15000`) не затрагиваются.

### 5. Зелёный run

Исправление внесено в коммит `9534009` (`fix(delivery): restore >= boundary so 100000 gets free delivery (green pipeline)`). После push workflow **CI** снова прошёл полностью: `npm ci` → `npm test` (2 suites, 9 tests passed) → `npm run build`.

- Зелёный run: **https://github.com/iamthebestsigmalox-afk/kitobshop-api/actions/runs/51139836229**

## Домашнее задание урока 11 — настоящая лента CI (install → test → lint → build) и status badge

### Что настроено

- ESLint добавлен в проект: `.eslintrc.js` (`@typescript-eslint/parser`, `@typescript-eslint/eslint-plugin`, `eslint:recommended` + `plugin:@typescript-eslint/recommended`) и скрипт `"lint": "eslint \"src/**/*.ts\""` в `package.json`.
- Workflow `.github/workflows/ci.yml`, job **KitobShop pipeline (install → test → lint → build)**, 4 шага строго по порядку:
  1. **Install dependencies** — `npm ci`
  2. **Test** — `npm test -- --no-color`
  3. **Lint** — `npm run lint`
  4. **Build** — `npm run build`

### Status badge (табло) в README

В самом верху README:

```markdown
[![CI](https://github.com/iamthebestsigmalox-afk/kitobshop-api/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/iamthebestsigmalox-afk/kitobshop-api/actions/workflows/ci.yml)
```

### Красный run (lint упал, Build пропущен)

В коммите `a632dbb` специально добавлена неиспользуемая переменная в `src/delivery/delivery.ts`:

```ts
const unusedLintVariable = 'demo red pipeline';
```

- Красный run: **https://github.com/iamthebestsigmalox-afk/kitobshop-api/actions/runs/51141652212**
- Шаги job'а: Install dependencies → success, Test → success (9 passed), **Lint → failure**, **Build → skipped**.
- Выписка из журнала шага **Lint**:

```text
> kitobshop-api@1.0.0 lint
> eslint "src/**/*.ts"

C:\...\src\delivery\delivery.ts
  11:9  error  'unusedLintVariable' is assigned a value but never used  @typescript-eslint/no-unused-vars

✖ 1 problem (1 error, 0 warnings)
##[error]Process completed with exit code 1.
```

### Зелёный run (всё исправлено)

В коммите `d187ab8` неиспользуемая переменная удалена — lint снова чистый, и все 4 шага проходят:

- Зелёный run: **https://github.com/iamthebestsigmalox-afk/kitobshop-api/actions/runs/51141829993**
- Шаги job'а: Install dependencies → success, Test → success, **Lint → success**, **Build → success**.

## Домашнее задание урока 3 — ресурс Brand (марка автомобиля)

Ресурс добавлен «теми же 6 шагами»: Entity → DTO → DTO для редактирования → Service → Controller → Module + `AppModule`.

| Шаг | Файл | Что внутри |
|---|---|---|
| 1. Entity | `src/brand/brand.entity.ts` | `Brand extends BaseEntity`: `name: string`, `country: string` |
| 2. Create DTO | `src/brand/dto/create-brand.dto.ts` | у `name` и `country` — `@IsString()` и `@IsNotEmpty()` |
| 3. Update DTO | `src/brand/dto/update-brand.dto.ts` | `UpdateBrandDto extends PartialType(CreateBrandDto)` |
| 4. Service | `src/brand/brand.service.ts` | `BrandService extends BaseService<Brand, CreateBrandDto, UpdateBrandDto>` |
| 5. Controller | `src/brand/brand.controller.ts` | 4 двери: `GET /brand`, `GET /brand/:id`, `POST /brand`, `PATCH /brand/:id`, `DELETE /brand/:id` |
| 6. Module | `src/brand/brand.module.ts`, `src/app.module.ts` | `BrandModule` подключён в `imports` у `AppModule` |

Базовые классы: `src/common/base.entity.ts` (`BaseEntity`: `id`, `createdAt`, `updatedAt`) и `src/common/base.service.ts` (`BaseService` с готовыми `findAll`, `findOne`, `create`, `update`, `remove`). Коллекция `brands` добавлена в `StoreService` (`db.json`).

### Скриншоты из Swagger (`http://localhost:3000/docs`)

- `POST /api/v1/brand` с телом `{"name": "Toyota", "country": "Япония"}` → **201 Created**:

  ![POST /brand → 201](docs/screenshots/07-brand-post-201.png)

- `POST /api/v1/brand` с пустым `name` (`{"name": "", "country": "Япония"}`) → **400 Bad Request** (`name should not be empty`):

  ![POST /brand с пустым name → 400](docs/screenshots/08-brand-post-400.png)

## Промпты, которые я писал агенту

### Промпт 1 — план (составляю сам)

> Ты — senior NestJS-разработчик. В проекте KitobShop API (NestJS 10, JSON-хранилище `StoreService`, без TypeORM) нужно добавить отзывы о книгах.
> Сначала **не пиши код** — составь план:
> 1. Модель `Review`: `text`, `rating` (целое 1–5), связь **ManyToOne Review → Book** (через `bookId`, в ответе — объект `book`).
> 2. Эндпоинты: `GET /review` — открыт для всех; `POST /review` — для вошедших в систему; `DELETE /review/:id` — только для роли ADMIN.
> 3. Как в существующей схеме `AuthGuard` (один Bearer-токен) добавить роли USER и ADMIN, не сломав `POST /category`, `POST /book`, `GET /order`.
> 4. Подключить Swagger UI (`/docs`) с Bearer-авторизацией и описанием кодов ответов 201/400/401/403/404.
> 5. Перечисли файлы, которые создадим/изменим, и шаги проверки через Swagger. Ничего не отправляй и не коммить без моего подтверждения.

### Промпт 2 — реализация по плану

> Реализуй план в проекте `kitobshop-nest`:
> - Добавь в `StoreService` интерфейс `Review` (`id, text, rating, bookId, createdAt`) и обратную совместимость со старым `db.json` (массив `reviews`, `seq.review`).
> - Создай `src/review/`: `review.module.ts`, `review.controller.ts`, `review.service.ts`, `dto/create-review.dto.ts` (class-validator: `text` непустой, `rating` 1–5, `bookId` целое; книга должна существовать — иначе 404).
> - В `AuthGuard` распознавай `ADMIN_TOKEN` → роль `admin` и `USER_TOKEN` → роль `user`; нет токена — 401, неизвестный токен — 403. Добавь `@Roles()` и `RolesGuard`.
> - `GET /review` — без guard'а; `POST /review` — `AuthGuard` (любая роль); `DELETE /review/:id` — `AuthGuard + RolesGuard` и `@Roles('admin')`, статус 200.
> - Старые защищённые двери (`POST /category`, `POST /book`, `GET /order`) закрой ролью `admin`.
> - Подключи `@nestjs/swagger` в `main.ts`: `/docs`, Bearer-auth, `@ApiOperation`/`@ApiResponse` для review на 201/400/401/403/404.
> - Собери проект (`npm run build`) и покажи результат.

### Промпт 3 — проверка сценариев в Swagger

> Запусти сервер и проверь через Swagger UI `http://localhost:3000/docs`:
> 1. `POST /review` без токена — должен быть **401**.
> 2. Создай отзыв с токеном USER (`{ "text": "...", "rating": 4, "bookId": 1 }`) — **201**, в ответе `book`.
> 3. `DELETE /review/:id` с токеном USER — **403**.
> 4. `DELETE /review/:id` с токеном ADMIN — **200**, верни удалённую запись.
> 5. `GET /review` без токена — **200**.
> Сделай три скриншота: 401 на POST без токена, 403 на DELETE обычным пользователем, 200 на DELETE от ADMIN. Если какой-то статус не совпадает — не подгоняй ответ, а найди причину в коде и исправь.

## Структура

```
src/
  main.ts                     префикс api/v1, ValidationPipe, CORS, Swagger (/docs)
  app.module.ts
  auth/
    auth.guard.ts             Bearer-токен → роль admin/user (401/403)
    roles.decorator.ts        @Roles('admin')
    roles.guard.ts            проверка роли (403 при нехватке прав)
  store/store.service.ts      JSON-хранилище: Category, Book, Order, Review
  category/  book/  order/    controller + service + dto + module
  review/                     controller + service + dto + module (Review → Book ManyToOne)
docs/screenshots/             3 скриншота Swagger (401, 403, 200)
```
