# MY, Happy New Year

Игра размещается на GitHub Pages. Firebase Authentication отвечает за вход через Google и по ссылке из письма. Облачные сохранения и общая ёлка хранятся в Cloud Firestore, а запросы к ним проверяет Cloud Function `workshop`.

## Подготовка Firebase

1. Создай отдельный проект Firebase и зарегистрируй веб-приложение. Создай базу Cloud Firestore в Native mode. Для этого запуска база будет пустой.
2. В Authentication включи Google, «Электронная почта/пароль» и вложенный вариант «Ссылка по электронной почте (вход без пароля)». Для Google укажи адрес поддержки проекта. В Authorized domains добавь фактический домен GitHub Pages, например `owner.github.io`, без пути репозитория.
3. Для публикации Cloud Functions проект должен быть на тарифе Blaze. Это включает оплату по фактическому потреблению. Настрой бюджет и уведомления в Google Cloud, если используешь платёжный аккаунт.
4. Установи зависимости функцией `npm ci --prefix functions`. Из корня репозитория запусти `firebase deploy --only functions:workshop,firestore --project PROJECT_ID`. При запросе `WORKSHOP_ORIGIN` укажи origin игры, например `https://owner.github.io`, без завершающего слэша и пути. Используй отдельный Firebase-проект. Правила из репозитория запрещают прямой клиентский доступ ко всем коллекциям этого проекта.

## Публикация на GitHub Pages

В репозитории выбери **Settings → Pages → Build and deployment → GitHub Actions**. Добавь переменные в **Settings → Secrets and variables → Actions → Variables**:

| Имя | Значение |
|---|---|
| `WORKSHOP_FIREBASE_CONFIG` | JSON из настроек веб-приложения Firebase. Для игры нужны `apiKey`, `authDomain`, `projectId` и `appId`. |
| `WORKSHOP_API_URL` | HTTPS URL функции `workshop` после её развёртывания. |

Запусти **Deploy winter workshop to Pages** во вкладке Actions. При отсутствии этих переменных сборка для Pages остановится. Локальная сборка `npm ci && npm run build` создаёт гостевую версию в `dist/`.

В исходники входят только публичные настройки веб-приложения, подставляемые при сборке. Пароли, ключи сервисных аккаунтов и локальные файлы Firebase в GitHub не загружаются. В репозитории нет `.gitignore`, поэтому при изменениях добавляй в Git только нужные исходные файлы по имени. Обновления сайта отправляются на Pages через артефакт сборки, папка `dist/` в репозиторий не входит.

## Локальные проверки

`npm test` проверяет игровые механики и восстановление прогресса. Для проверки API установи серверные зависимости и запусти Firestore Emulator:

```sh
npm ci --prefix functions
npx firebase-tools@15.40.0 emulators:exec --project demo-winter-workshop --only firestore 'npm run test:server'
```

## Проверка после публикации

- Открой адрес Pages в приватном окне. Проверь вход через Google, вход по письму и выход из аккаунта.
- Упакуй подарок, дождись статуса «Сохранено в аккаунте» и обнови страницу. Проверь, что прогресс сохранился.
- Открой общую ёлку, отправь один подарок и проверь счётчик и историю из другого аккаунта.