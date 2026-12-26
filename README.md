# Custom Lab — Бузулук

Production-конструктор кастомной одежды: футболки, худи и джоггеры с пользовательскими принтами, общим 2D/3D-цветом, корзиной, розничным checkout и оптовыми заявками.

## Основной пользовательский путь

Отдельный маршрут **`/studio`** не содержит лендинга и отвлекающих секций:

1. **Параметры** — изделие, цвет, размер XS–XXL и количество 1–14.
2. **Ваш принт** — JPG/PNG/WebP, надписи, кроп, поворот, удаление фона, front/back и независимые слои.
3. **Готовый макет** — объёмный 360°-осмотр, состав печати, цена, PNG и добавление в корзину.

«Далее»/«Назад», текущий шаг и вся конфигурация сохраняются. `/studio?product=joggers` открывает нужную базу с первого шага. На главной находится только вход в конструктор, а не его встроенная копия.

## Запуск

```bash
npm install
cp .env.example .env.local
npx drizzle-kit push
npm run dev
```

Production: `npm run build && npm run start`. Для Vercel нужен PostgreSQL по `DATABASE_URL`; схема применяется через Drizzle Kit.

## Переменные окружения

- `DATABASE_URL` — PostgreSQL, обязательна для заказов.
- `NEXT_PUBLIC_SITE_URL` — canonical/OG base URL.
- `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` — необязательная серверная отправка в Telegram Bot API.
- `CRM_WEBHOOK_URL`, `CRM_WEBHOOK_SECRET` — необязательный JSON webhook; secret передаётся как Bearer token.
- `NEXT_PUBLIC_WORKSHOP_ADDRESS`, `NEXT_PUBLIC_CONTACT_PHONE`, `NEXT_PUBLIC_TELEGRAM_URL`, `NEXT_PUBLIC_WHATSAPP_PHONE` — публичные контакты мастерской. Демонстрационные значения перед публикацией заменить реальными.

Заявка сначала записывается в PostgreSQL. Отсутствие или сбой Telegram/CRM не выдаётся за успех: статус сохраняется в `notification_status`. Секреты не попадают в browser bundle.

## Фотографии, логотип и лицензии

Активные мокапы одежды — шесть локальных white-label WebP-атласов в `public/textures/`, подготовленных по присланным заказчиком front/side/back-референсам:

- `tshirt-v2-front.webp`, `tshirt-v2-back.webp`;
- `hoodie-v2-front.webp`, `hoodie-v2-back.webp`;
- `joggers-front.webp`, `joggers-back.webp`.

Все атласы 1200×1500, без брендов и надписей. У front/back синхронизированы alpha-контуры, поэтому фон не появляется между рукавами, манжетами и штанинами при вращении. Это не внешние GLB и не чужие брендированные модели.

Логотип Custom Lab адаптирован из референса заказчика в локальный SVG (`Brand.tsx`, `src/app/icon.svg`). Фотографии производства на лендинге: HONG SON / Pexels, [27893067](https://www.pexels.com/photo/a-man-is-working-on-a-screen-printing-machine-27893067/) и [27893029](https://www.pexels.com/photo/a-man-is-working-on-a-table-with-colorful-items-27893029/), а также MART PRODUCTION, [9558766](https://www.pexels.com/photo/woman-in-black-crew-neck-t-shirt-9558766/). Использование регулируется [Pexels License](https://www.pexels.com/license/).

## Общий цвет 2D, 3D и экспорта

`src/lib/fabric-color.ts` — единый sRGB-движок рекрашивания белой ткани. Он сохраняет яркость складок и световые блики, не тонирует принты и сохраняет alpha-фон. Один алгоритм применяется:

- в `GarmentCanvas` для редактируемого 2D;
- в `garment-textures.ts` для WebGL;
- в `export-design.ts` для PNG.

Это устраняет прежнее расхождение между CSS blend-mode и 3D. Физическая ткань всё равно может отличаться от экрана, поэтому для партии предлагается образец.

## 3D-геометрия

`src/components/studio/three/procedural-garments.ts` строит полноценные объёмные модели, а не выдавленные фотопанели: полый корпус, отдельные рукава и манжеты, scoop-ворот, капюшон с внутренней полостью, карман и шнурки худи, пояс и две независимые штанины джоггеров. `garment-material.ts` использует `MeshPhysicalMaterial` с fabric sheen и проецирует front/back-принт в локальных координатах каждой детали, поэтому изображение остаётся на ткани при вращении и получает то же освещение. Внутренняя сторона затемняется отдельно, а wireframe показывает настоящую геометрию.

R3F загружается динамически, render loop останавливается вне viewport, старые async-текстуры отменяются и GPU-ресурсы освобождаются. Доступны front/back-камеры, zoom/reset, autorotate, wireframe и PNG-снимок. При потере WebGL-контекста сохранённый проект можно открыть в 2D.

## Изображения и состояние

- Zustand persist: `custom-lab-studio-v1`, schema version 2. Старые позиции шоппера удаляются миграцией; сам шоппер полностью исключён из каталога и API.
- Один файл JPG/PNG/WebP до 15 МБ, до 12 слоёв. Clamp учитывает повёрнутые грани и силуэт; у джоггеров стартовая позиция находится на штанине.
- `@imgly/background-removal` работает локально; первая загрузка модели требует сеть. Ошибка не мешает оставить исходник.
- Заказы: `retail_orders`; опт: `wholesale_requests`. Цены и скидки пересчитываются сервером. Base64-вложения в production при большом потоке рекомендуется заменить S3-хранилищем.

## Проверено

- ESLint, TypeScript и production build.
- Chromium/WebGL: футболка, худи и джоггеры, front/back, alpha-контуры, pointer-вращение и финальный review.
- Полный сценарий: джоггеры → чёрный цвет → две надписи на разные стороны → 3D review → корзина → PostgreSQL/API → номер заказа.
- Главная, переходы в `/studio`, корзина, переключение темы и отсутствие горизонтального overflow на 320 px.
