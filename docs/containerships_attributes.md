# Дополнительные атрибуты контейнеровозов

Расширение добавляет вертикальное хранение характеристик. Существующие поля и шаги добавления контейнеровоза не меняются.

## Таблицы и связи

```mermaid
erDiagram
    containerships ||--o{ containership_attribute_values : "имеет значения"
    containership_attributes ||--o{ containership_attribute_values : "задаёт атрибут"
    containerships {
        bigint id PK
    }
    containership_attributes {
        bigint id PK
        varchar name UK
        varchar unit
    }
    containership_attribute_values {
        bigint containership_id PK,FK
        bigint attribute_id PK,FK
        text value
    }
```

Пара `containership_id + attribute_id` образует составной первичный ключ таблицы значений. Поэтому у одного судна может быть много атрибутов, а один атрибут может использоваться у многих судов. Название и единица измерения хранятся в справочнике, каждое значение — отдельной строкой.

При инициализации PostgreSQL сервер создаёт таблицы и справочник атрибутов. Для опубликованных контейнеровозов сохраняются значения типа, вместимости и осадки. При последующей публикации контейнеровоза его значения также добавляются в таблицу связей.

## API

`GET /api/containerships/{id}/attributes` — публичное чтение атрибутов опубликованного контейнеровоза. Успешный ответ:

```json
{
  "data": [
    { "id": 1, "name": "Тип контейнеровоза", "value": "New Panamax", "unit": "" },
    { "id": 2, "name": "Вместимость", "value": "12000", "unit": "TEU" },
    { "id": 3, "name": "Осадка", "value": "12.5", "unit": "м" }
  ]
}
```

Метод описан в Swagger и OpenAPI. SQL-миграция для ручного применения: `migrations/006_containership_attributes.sql`.

## Показ на защите

1. Запусти Go API, PostgreSQL, Redis и MinIO обычным способом для проекта.
2. Открой React-каталог и нажми «Подробнее» на опубликованном контейнеровозе.
3. На странице ленты раскрой «Характеристики»: покажи названия, значения и единицы измерения.
4. В DevTools → Network выбери запрос `GET /api/containerships/{id}/attributes` и покажи статус `200` и JSON-ответ.
5. В Adminer выполни запросы ниже, чтобы показать справочник и вертикальные значения:

```sql
SELECT id, name, unit
FROM containership_attributes
ORDER BY id;

SELECT containership_id, attribute_id, value
FROM containership_attribute_values
ORDER BY containership_id, attribute_id;
```

В Swagger метод можно показать через `GET /swagger/index.html`, раздел «Контейнеровозы».
