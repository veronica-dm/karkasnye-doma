# Каркасные дома

Каталог 19 проектов с ценами, планировками и фасадами. Для работы нужен Node.js 24 или новее. Внешних npm-зависимостей нет.

## Локальный запуск

Выполните `npm start` и откройте адрес из консоли. Команда `npm test` проверяет каталог, галереи и сохранение заявок. Сервер записывает заявки в SQLite в каталоге `.runtime`. Переменная `DATA_DIR` задаёт другое расположение базы, `PORT` и `HOST` задают адрес сервера.

## Редактирование

Цены и характеристики хранятся в `content/houses.json`, тексты компании и контакты в `content/site.json`, статьи и ответы на вопросы в остальных файлах `content`. Пути к изображениям домов задаются относительно папки «Галереи домов». Общая разметка находится в `views.mjs`, стили и интерактивные компоненты в `public`.

## GitHub Pages

В чистой копии ветки main выполните `npm run build:pages`. Для этого репозитория файлы сайта появятся в `.runtime/pages/karkasnye-doma/`. Опубликуйте содержимое этой папки вместе с файлом `.nojekyll` в корне ветки gh-pages. Для другого адреса проекта задайте `PAGES_BASE_PATH` перед сборкой.

В статической версии доступны все шаги квиза, включая выбор способа связи. Для отправки заявок задайте PAGES_ENQUIRY_URL перед сборкой. Обработчик по HTTPS должен принимать POST в формате application/x-www-form-urlencoded, разрешать запросы с адреса сайта через CORS и возвращать успешный статус после приёма заявки. Без обработчика квиз работает в режиме просмотра.

Choosing an answer advances each planning step of the enquiry dialog. Contact details and consent are completed manually before submission.

The homepage portfolio uses model IDs 1, 2, 4, 9, 13 and 19. Its 960 px AVIF previews are derived from the first catalogue rendering for each model. House 3 uses the same preview format in the view switcher. House 19 also has separate full-width and portrait cover assets and a preview of the second view. When replacing these source images, regenerate their derivatives in public/atlas. Galleries use the source files.

Both contact sections use an original SVG diagram based on OpenStreetMap data and link to Yandex Maps. The contact diagram uses OpenStreetMap data (© OpenStreetMap contributors, ODbL 1.0; https://www.openstreetmap.org/copyright). The building outline and marker use way 127166174. Metro stops use station nodes 276191013, 276191299 and 296947177. The map extract covers 37.680,55.743 to 37.725,55.758. The homepage displays the eight reviews and portraits configured in content/site.json.
