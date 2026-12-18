# Find Movies App

[**Открыть приложение ↗**](https://open-ai-nur.github.io/find-movies-app/#/Home) · [Избранное](https://open-ai-nur.github.io/find-movies-app/#/favorites) · [Локальный запуск](#локальный-запуск) · [Настройка Appwrite](#настройка-appwrite)

Ищите фильмы и сериалы на русском и английском, сравнивайте оценки зрителей и сохраняйте находки в избранное. На главной странице можно посмотреть, что чаще всего искали другие посетители за последние сутки или за всё время.

![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white&style=flat-square)
![TypeScript 7](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white&style=flat-square)
![React Router 7](https://img.shields.io/badge/React_Router-7-CA4245?logo=react-router&logoColor=white&style=flat-square)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white&style=flat-square)
![Vite 6](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white&style=flat-square)
![Appwrite](https://img.shields.io/badge/Appwrite-BaaS-F02E65?logo=appwrite&logoColor=white&style=flat-square)

[![Главная страница с каруселью частых запросов за 24 часа и строкой поиска](./screenshots/home.png)](https://open-ai-nur.github.io/find-movies-app/#/Home)

## Поиск и каталог

Попробуйте найти «Чернобыль» по русскому названию или введите `Chernobyl`. Через секунду после окончания ввода приложение отправит запрос в TMDB и покажет фильмы и сериалы в общей выдаче. Переключатель **ru / en** меняет язык интерфейса и данных TMDB, сохраняя поисковый запрос. По умолчанию выбран английский.

**Поиск по запросу «Harry Potter»**

![Сериал и фильмы о Гарри Поттере в результатах поиска](./screenshots/searchResults.png)

Когда поле поиска пустое, доступны три режима каталога.

| Режим | Порядок | Минимум голосов TMDB |
| --- | --- | ---: |
| Популярные · Popular | По популярности в TMDB | Без порога |
| Лучшие · Top Rated | По средней оценке | 10 000 |
| Новинки · Newest | Сначала недавние премьеры фильмов и сериалов | 100 |

Каталог объединяет две выдачи TMDB и загружает до 20 новых карточек за раз. Когда до конца сетки остаётся 800 пикселей, приложение запрашивает следующую порцию. Уже показанные карточки сохраняют свои места.

![Фильмы и сериалы в каталоге «Лучшие» с рейтингом и числом голосов TMDB](./screenshots/movieCards.png)

## Карточки и избранное

Откройте карточку из каталога, поиска или карусели, чтобы посмотреть описание, жанры, рейтинг и число голосов TMDB. [MovieDetailsModal.tsx](./src/components/MovieDetailsModal.tsx) показывает дополнительные сведения в зависимости от типа произведения.

### Фильм «Крёстный отец»

Рядом с годом выпуска указана продолжительность фильма — 2 ч 55 мин. Под описанием видны бюджет, кассовые сборы и кинокомпании.

![Открытая карточка «Крёстного отца» с продолжительностью, бюджетом и сборами](./screenshots/movie-details.png)

### Сериал «Во все тяжкие»

Рядом с годом премьеры стоит пометка «Сериал». Под описанием видно, что сериал завершён и в нём 5 сезонов и 62 серии.

![Открытая карточка «Во все тяжкие» с числом сезонов, серий и статусом сериала](./screenshots/series-details.png)

### Избранное

![Избранное с отмеченными сердечком фильмами и сериалами](./screenshots/favorites.png)

Сердечко добавляет карточку в конец списка. Избранное и выбранный язык хранятся в `localStorage` текущего браузера. По мере прокрутки приложение обновляет рейтинг и число голосов видимых карточек. При переходах между страницами каждая сохраняет свою позицию прокрутки.

## На смартфоне и планшете

В первом ряду — главная страница и каталог «Лучшие», во втором — открытая карточка фильма «Крёстный отец». Нажмите на снимок, чтобы рассмотреть его в полном размере.

<table>
  <tr>
    <th width="40%">iPhone 16 Pro Max<br>440 × 956</th>
    <th width="60%">iPad Pro 11″ (M5)<br>834 × 1210</th>
  </tr>
  <tr>
    <td valign="top"><a href="./screenshots/smartphone.png"><img src="./screenshots/smartphone.png" alt="Главная страница на русском языке с каруселью «Часто ищут» на смартфоне" width="100%"></a></td>
    <td valign="top"><a href="./screenshots/tablet.png"><img src="./screenshots/tablet.png" alt="Каталог «Лучшие» на планшете с тремя карточками в ряду" width="100%"></a></td>
  </tr>
  <tr>
    <td valign="top"><a href="./screenshots/smartphone-details.png"><img src="./screenshots/smartphone-details.png" alt="Полное описание фильма «Крёстный отец» на iPhone 16 Pro Max" width="100%"></a></td>
    <td valign="top"><a href="./screenshots/tablet-details.png"><img src="./screenshots/tablet-details.png" alt="Полное описание фильма «Крёстный отец» на iPad Pro 11″" width="100%"></a></td>
  </tr>
</table>

## Как формируется «Часто ищут»

Карусель показывает до десяти фильмов и сериалов по числу подтверждённых поисков в приложении. В режиме **За всё время** приложение суммирует накопленные счётчики. В режиме **За 24 часа** оно учитывает все события за последние сутки. Результаты каждого периода кешируются в `sessionStorage` на пять минут.

1. Приложение передаёт поисковую фразу в Appwrite Function `movie-trends` в формате JSON. Функция запрашивает TMDB с учётом алфавита запроса.
2. Для статистики [алгоритм сопоставления](./functions/movie-trends/match.mjs) проверяет полное название и основную часть перед подзаголовком, включая оригинальное название. Среди подходящих результатов первой страницы он выбирает произведение с наибольшим числом голосов TMDB.
3. Функция повторно проверяет совпадение на сервере. Если оно подтверждено, [одна транзакция](./functions/movie-trends/statistics.mjs) записывает событие и увеличивает счётчик. Запросы без совпадений в журнал не попадают.

Например, для «Слово пацана» подходит «Слово пацана. Кровь на асфальте». Для `Undone` одного совпавшего слова в конце `Elena Undone` недостаточно. Запросы на разных языках объединяются по типу произведения и TMDB ID.

**Схема базы Appwrite**

![Таблицы metrics, search_logs и rate_limits в Appwrite TablesDB](./screenshots/appwritePanel.png)

**Счётчики поисков**

![Строки metrics, отсортированные по числу поисков](./screenshots/appwriteDB.png)

## Где искать код

| Задача | Файлы |
| --- | --- |
| Поиск и подгрузка каталога | [Home.tsx](./src/pages/Home.tsx) · [catalog-pagination.ts](./src/services/catalog-pagination.ts) |
| Карточки и подробности | [MovieCard.tsx](./src/components/MovieCard.tsx) · [MovieDetailsModal.tsx](./src/components/MovieDetailsModal.tsx) |
| Избранное и язык интерфейса | [MovieContext.tsx](./src/contexts/MovieContext.tsx) · [LanguageContext.tsx](./src/contexts/LanguageContext.tsx) · [Словари](./src/locales) |
| Карусель и статистика | [Trending.tsx](./src/components/Trending.tsx) · [appwrite-api.ts](./src/services/appwrite-api.ts) · [Серверная функция](./functions/movie-trends) |

## Локальный запуск

Для разработки подойдёт Node.js 24 с npm. Для каталога, поиска и избранного достаточно [TMDB API Read Access Token](https://developer.themoviedb.org/reference/getting-started). Для карусели потребуется Appwrite.

```bash
git clone https://github.com/open-ai-nur/find-movies-app.git
cd find-movies-app
npm ci
```

Создайте в корне проекта файл `.env.local` по [шаблону](./.env.example). Выберите один из двух вариантов.

**Локальная разработка с прямым доступом к TMDB**

```dotenv
VITE_TMDB_API_KEY=your_tmdb_read_access_token
```

**Полная версия с развёрнутой Appwrite Function**

```dotenv
VITE_APPWRITE_PROJECT_ID=your_project_id
VITE_APPWRITE_TRENDS_FUNCTION_ID=movie-trends
```

Запустите `npm run dev` и откройте [localhost:3000](http://localhost:3000/). После изменения переменных окружения перезапустите Vite.

В режиме разработки браузер имеет доступ к переменным `VITE_*`. Для публичной версии храните токен TMDB и секрет ограничения запросов только в настройках функции. Файл `.env.local` исключён из Git.

<details>
<summary>Локальная разработка с тестовыми коллекциями Appwrite</summary>

Для прямой работы с тестовой базой оставьте `VITE_APPWRITE_TRENDS_FUNCTION_ID` пустым. Помимо локального токена TMDB укажите `VITE_APPWRITE_PROJECT_ID`, `VITE_APPWRITE_DATABASE_ID`, `VITE_APPWRITE_COLLECTION_ID` и `VITE_APPWRITE_COLLECTION_LOGS_ID`. Этому режиму нужен доступ на чтение и запись в тестовые коллекции.

</details>

## Настройка Appwrite

В публичной версии браузер обращается к [функции movie-trends](./functions/movie-trends/index.mjs). Она загружает данные из TMDB, проверяет события поиска и читает статистику из закрытых таблиц Appwrite TablesDB.

<details>
<summary>Создание таблиц, настройка доступа и развёртывание функции</summary>

### База данных

Создайте три закрытые таблицы в одной базе. В `metrics` и `search_logs` добавьте общие поля.

| Поле | Тип | Назначение |
| --- | --- | --- |
| `searchTerm` | String, 1000, обязательное | Поисковая фраза |
| `movie_id` | Integer, обязательное | TMDB ID фильма или сериала |
| `media_type` | Enum, необязательное | `movie` или `tv`. Старые записи без типа считаются фильмами |
| `poster_url` | String, обязательное | Адрес постера |

- В `metrics` добавьте целочисленный столбец `count` и индекс Key по `movie_id`.
- В `search_logs` функция использует идентификатор события как ID строки для защиты от повторной записи.
- В `rate_limits` нужен обязательный столбец `count` типа Integer. С одного IP за минуту доступно до 60 запросов каталога, поиска и деталей, а также до 30 запросов трендов и записи статистики суммарно.

### Функция movie-trends

1. В [Appwrite Console](https://cloud.appwrite.io/) добавьте веб-платформы для `localhost` и своего домена GitHub Pages. В [клиенте](./src/services/appwrite-functions.ts) указан регион Frankfurt (`fra`).
2. Создайте функцию `movie-trends` с Node.js 22, точкой входа `index.mjs` и командой сборки `npm ci --omit=dev`. Установите доступ к выполнению **Any** и разрешения ключа функции `rows.read` и `rows.write`.
3. Установите расписание `0 * * * *` для ежечасной очистки записей лимитера старше двух часов.
4. Задайте переменные окружения функции.

| Переменная | Значение |
| --- | --- |
| `DATABASE_ID` | ID базы |
| `METRICS_TABLE_ID` | ID таблицы `metrics` |
| `SEARCH_LOGS_TABLE_ID` | ID таблицы `search_logs` |
| `RATE_LIMIT_TABLE_ID` | ID таблицы `rate_limits` |
| `RATE_LIMIT_SECRET` | Случайный секрет длиной от 32 символов |
| `TMDB_READ_ACCESS_TOKEN` | Токен чтения TMDB API |

Соберите архив из корня репозитория.

```bash
tar -czf movie-trends.tar.gz -C functions/movie-trends index.mjs statistics.mjs tmdb.mjs match.mjs package.json package-lock.json
```

[Загрузите архив в Appwrite](https://appwrite.io/docs/products/functions/deploy-manually), активируйте версию и укажите идентификаторы проекта и функции в `.env.local`. Проверьте оба периода карусели и убедитесь, что у гостей нет прямого доступа к таблицам и отдельным строкам.

</details>

## Проверки и публикация

Установите зависимости функции и запустите проверки из корня проекта.

```bash
npm ci --prefix functions/movie-trends
node --test functions/movie-trends/index.test.mjs src/services/catalog-pagination.test.mjs
npm run lint
npx tsc --noEmit -p tsconfig.app.json
npm run build -- --mode pages
```

[GitHub Actions](./.github/workflows/pages.yml) при пуше в `master` проверяет доступность каталога и обоих периодов трендов, затем собирает и публикует приложение. Для своего репозитория выберите **Settings → Pages → Source → GitHub Actions** и добавьте переменную Actions `APPWRITE_PROJECT_ID`.

Локально работает `BrowserRouter`, а на GitHub Pages — `HashRouter`. Поэтому [прямую ссылку на избранное](https://open-ai-nur.github.io/find-movies-app/#/favorites) можно открыть и обновить на статическом хостинге.

## Контакты

[AinurSirazhev@gmail.com](mailto:AinurSirazhev@gmail.com)

Данные о фильмах, сериалах и постеры предоставляет [TMDB](https://www.themoviedb.org/). This product uses the TMDB API but is not endorsed or certified by TMDB.
