# Контейнеровозы

React-приложение для просмотра и публикации контейнеровозов. Вместимость указана в TEU, осадка — в метрах. Каталог, лента, добавление и вход работают с Go API. Если сервер недоступен, гость видит локальную mock-коллекцию.

[Бэкенд](https://github.com/oravailable/loading_backend) · [Фронтенд](https://github.com/oravailable/loading_frontend) · [Версия с mock для ЛР5](https://github.com/oravailable/loading_frontend/tree/containerships-react).

Технологии: React, TypeScript, Vite, React-Bootstrap, Redux Toolkit, React-Redux, redux-thunk, Axios, swagger-typescript-api. Версии зафиксированы в `package-lock.json`. Собственного Context и хранения Redux в localStorage нет.

## Запуск

Нужен Node.js 24 LTS. В PowerShell:

```powershell
cd "C:\Users\Есипов Александр\containerships_frontend"
npm.cmd ci
npm.cmd run dev
```

Открыть [каталог](http://127.0.0.1:5173/#/containerships). Без бэкенда будут показаны mock и сообщение об автономном просмотре. Добавление и лайки требуют реального входа.

Для реальных данных в другом терминале:

```powershell
cd "C:\Users\Есипов Александр\container_loading"
docker compose up -d
go run ./cmd/containership -addr :8080
```

Затем нажать «Обновить» в каталоге React. API должен слушать 8080, MinIO — 9000. Для других адресов скопировать `.env.example` в `.env.local`, изменить `CONTAINERSHIPS_API_TARGET` и `CONTAINERSHIPS_S3_TARGET` и перезапустить Vite. MinIO должен разрешать публичное чтение объектов проектного bucket `containerships`; запись выполняет только Go API. В текущей локальной среде чтение настроено. Ранее созданные записи могут ссылаться на bucket `ships`.

```powershell
npm.cmd run generate-api
npm.cmd run check
npm.cmd run build
npm.cmd run preview
```

`preview` открывает производственную сборку на [4173](http://127.0.0.1:4173/#/containerships) с теми же прокси. Для размещения `dist` на отдельном сервере нужны аналогичные маршруты reverse proxy: Vite proxy не встраивается в статические файлы.

## Страницы и действия

| Страница | Маршрут после `#` | Гость | Создатель |
| --- | --- | --- | --- |
| Каталог | `/containerships` | Смотреть карточки, фильтровать вместимость, открыть судно в ленте | Те же действия; удалить своё опубликованное судно, если API вернул `is_creator=1` |
| Лента | `/containerships/feed/:id?` | Видео, описание, тип, вместимость, осадка, количество лайков, следующий контейнеровоз | Дополнительно поставить или снять лайк |
| Добавление | `/containerships/add` | Перенаправление на вход | Получить собственный черновик, создать его с файлами, заполнить поля и опубликовать |
| Вход | `/containerships/auth` | Ввести логин и пароль существующего аккаунта | Информация о текущем пользователе; смена аккаунта через «Выход» |

Нижнее меню: Лента → Добавление → Каталог → Вход/Выход. Внешний вид сохранён: белый фон, синие карточки и навигация, белый текст на них, закруглённые кнопки.

Фильтр содержит числовые поля «От», «До» и двойной слайдер 0–100 000 TEU. «Найти суда» сохраняет диапазон в Redux и отправляет его серверу через `minCapacity` и `maxCapacity`. «Сбросить» возвращает полный диапазон. Границы включаются. При переходах между страницами фильтр сохраняется, при выходе сбрасывается. Пустой результат отображается отдельным сообщением.

В ленте «Далее» вызывает `GET /api/containerships/feed?id=...&next=true` с фильтром. После последней записи сервер возвращает первую. Полное описание раскрывается нативным `details`, краткое ограничено двумя строками CSS. Лайк отправляет `liked=1`, повторный — `liked=0`.

## Добавление в два этапа

1. До «Далее» передаются **только** `name` и два настоящих файла `image`, `video` через multipart/form-data. Выбор фото и видео расположен сверху друг под другом. Без выбора используются локальные JPEG и MP4; они тоже загружаются как файлы, а не как URL.
2. Сервер создаёт статус `draft`, id и автора определяет самостоятельно. На странице остаются фото и видео без выбора новых файлов. Пользователь заполняет `ship_type`, `short_description`, `capacity`, `draft` и нажимает «Опубликовать». Тип необязателен, остальные три поля обязательны для публикации.

Изменить обратно опубликованное судно в черновик нельзя. На пользователя допускается один черновик. Удаление мягкое: API меняет статус, карточка исчезает из каталога. Редактирование системных полей с клиента отсутствует.

## Redux и авторизация

`src/store/containershipsStore.ts` создаёт store через `configureStore`. В стандартном middleware уже включён redux-thunk, Redux DevTools доступен в разработке.

| Ветка состояния | Поля | Назначение |
| --- | --- | --- |
| `containershipsAuth` | `user`, `status`, `error` | Пользователь интерфейса, ожидание входа/выхода, ошибка |
| `containerships` | `filter`, `items`, `feed`, `draft` | Применённый фильтр, каталог, текущая карточка и черновик |
| `containerships` | `source`, `loaded`, `error` | Источник `api/mock`, завершение загрузки, ошибка |
| `containerships` | `pending`, `preparingFiles` | Счётчик запросов и подготовка файлов; показывают анимацию и блокируют элементы управления |
| `containerships` | `catalogRequest`, `feedRequest`, `draftRequest` | Идентификаторы последних запросов; старый ответ не заменяет новый |

Вход и выход реализованы **прямыми вызовами Axios**, без thunk и сгенерированных методов. После успешного входа JWT сохраняется под ключом `containerships_access_token` в localStorage, а данные пользователя передаются в Redux обычным action. Для регистрации аккаунта используется Swagger бэкенда, она не является отдельной страницей React.

После F5 store создаётся заново с `user=null`: меню снова показывает «Вход», удаление скрыто, лайк недоступен. **JWT остаётся в localStorage** и может быть скопирован в Postman. Автоматического восстановления пользователя из JWT нет — это поведение по заданию. Запросы гостевого интерфейса не подставляют сохранённый Bearer-токен.

При выходе выполняется POST logout, сервер помещает JWT в blacklist Redis. После этого localStorage очищается, данные пользователя и фильтр сбрасываются. Если сервер не подтвердил выход, интерфейс всё равно очищается и сообщает, что отзыв токена не подтверждён.

## Кодогенерация и HTTP

`openapi/containerships.json` — снимок OpenAPI существующего Go-сервиса. Схемы успешных ответов дополнены оболочкой `data`, вычисляемыми признаками и nullable-черновиком по фактическим JSON сервера. URL и бизнес-поля сохранены.

`scripts/generate-api.mjs` выбирает домен `/api/containerships`, задаёт `httpClientType: 'axios'` и создаёт **`src/api/generated/ContainershipsApi.ts`**. Сгенерированный файл вручную не редактируется. Методы пользователей исключены из генерации.

`src/api/containershipsClient.ts` создаёт экземпляр клиента с относительным `baseURL: '/'`. В `src/store/containershipsSlice.ts` находятся именованные thunk:

| Thunk | Сгенерированный метод | Запрос и входные данные |
| --- | --- | --- |
| `containershipsLoadCatalog` | `listContainerships` | GET `/api/containerships?minCapacity=...&maxCapacity=...` |
| `containershipsLoadFeed` | `feedContainerships` | GET `/api/containerships/feed`, `id?`, `next?`, границы вместимости |
| `containershipsLoadDraft` | `draftContainerships` | GET `/api/containerships/draft`, JWT; id не передаётся |
| `containershipsCreate` | `createContainerships` | POST `/api/containerships`, файлы image/video и name |
| `containershipsPublish` | `publishContainerships` | PUT `/api/containerships/publish`, четыре бизнес-поля |
| `containershipsDelete` | `deleteContainerships` | DELETE `/api/containerships/{id}` |
| `containershipsLike` | `likeContainerships` | POST `/api/containerships/{id}/like`, `liked: 0/1` |

Вход: POST `/api/users/auth`, JSON `login`, `password`. Выход: POST `/api/users/logout`, Bearer JWT. Поле `Authorization` формируется из localStorage только для авторизованного состояния интерфейса. От сервера приходят `is_creator`, `is_liked` и `like_count`; права не вычисляются клиентом по названию судна или логину.

## Прокси и mock

В `vite.config.ts` два маршрута:

- `/api` → Go, по умолчанию `http://127.0.0.1:8080`;
- `/s3` → MinIO, по умолчанию `http://127.0.0.1:9000`, префикс `/s3` удаляется.

Например, браузер запрашивает `http://127.0.0.1:5173/api/containerships`, а фото — `http://127.0.0.1:5173/s3/containerships/123.jpg`. Оба адреса имеют origin фронтенда, поэтому браузерный CORS не требуется обходить расширениями или отключением защиты. Сохраняются исходные имена объектов из БД; `/api/media/{name}` преобразуется в маршрут S3, а известные старые URL `localhost:9000/ships/...` — в `/s3/ships/...`.

При сетевой ошибке или 502/503/504 только **гостевые GET каталога и ленты** возвращают mock, отфильтрованный по тому же диапазону. В интерфейсе явно указан демонстрационный источник. Ошибки 400/401/403/404 и обычные серверные ошибки не заменяются mock. Запись, лайк, личный черновик и запросы авторизованного пользователя никогда не имитируют успех.

Фото и видео по умолчанию остаются в `public/containerships`. При отсутствии/ошибке медиа их выбирает `ContainershipsMedia`. Для загрузки файла изображения по умолчанию используется существующий JPEG; SVG предназначен для отображения карточек, а сервер принимает JPEG/PNG/WebP.

## Диаграмма и показ

- `docs/containerships_diagrams.mdj` — копия общего проекта StarUML с сохранёнными предыдущими диаграммами и новой **«Прецеденты React A4»**.
- `docs/containerships_react_usecases.svg` — отдельный векторный вариант новой диаграммы для просмотра и вставки в отчёт.
- [Порядок 16 скриншотов](docs/containerships_screenshots.md).
- Одностраничный расчёт оборудования находится в `docs/Расчёт аппаратных требований.docx`.

## Проверка

Пройдены TypeScript и производственная сборка. В реальном Chrome проверены: mock при выключенном Go, серверная фильтрация, вход, multipart-загрузка в MinIO, черновик с четырьмя полями, публикация, лайк и отмена, SQL-изменение с отображением в React, признак `is_creator`, F5 с гостевым Redux и сохранённым JWT, мягкое удаление, выход со сбросом фильтра и отзыв JWT в Redis. Проверка выполнялась на настоящих Go API, PostgreSQL, Redis и MinIO. Тестовые карточки удалены логически.

## Источники

[Задание курса](https://github.com/iu5git/Web), [методика кодогенерации и Redux](https://github.com/iu5git/Web/blob/main/tutorials/lab7/README.md), [Redux Toolkit](https://redux-toolkit.js.org/), [Axios](https://axios-http.com/docs/intro), [swagger-typescript-api](https://github.com/acacode/swagger-typescript-api), [Vite proxy](https://vite.dev/config/server-options#server-proxy).

## Дополнительные атрибуты контейнеровозов

На странице подробной информации («Подробнее» → «Характеристики») показывается вертикальный список атрибутов, полученный отдельным запросом `GET /api/containerships/{id}/attributes`. Для запроса используется Axios; публичное чтение работает без входа. Схема таблиц, JSON и порядок показа: [документация расширения](docs/containerships_attributes.md).

## ЛР 7

Демонстрационная сборка — [GitHub Pages](https://oravailable.github.io/loading_frontend/). Каталог и лента работают с локальными данными. Фильтр вместимости хранится в Redux и сохраняет значения при возврате из карточки. Установка PWA доступна через меню браузера. После загрузки кэша интерфейс и фотографии доступны без сети, видео загружается по сети.

- Сборка для Pages: `npm run build:pages`. Ветка `containerships-lr7` запускает публикацию через GitHub Actions.
- Для локального API: `npm run build`, затем `npm run preview:lan`. Запустите Go API на 8080 и MinIO на 9000. Порты можно переопределить в `.env.local` по примеру `.env.example`.
- Для HTTPS подготовьте доверенный клиентом сертификат с IP ноутбука в SAN. Например, через mkcert: `mkcert -cert-file certs/localhost.pem -key-file certs/localhost-key.pem localhost 127.0.0.1 IP_НОУТБУКА`. Создайте каталог `certs` перед командой. На телефон перенесите и добавьте в доверенные только публичный `rootCA.pem` из `mkcert -CAROOT`.
- Подключите телефон к той же локальной сети и откройте `https://IP_НОУТБУКА:4173`. Прокси принимает HTTPS на 4173, передаёт `/api` в Go и `/s3` в MinIO. В Windows входящий TCP 4173 должен быть доступен в частной сети.
- Каталог использует 1 колонку до 360 px, 2 от 360 px, 3 от 640 px, 4 от 960 px. Контейнер ограничен 1152 px, форма — 560 px, лента — 720 px.

Бэкенд проекта — https://github.com/oravailable/loading_backend.
