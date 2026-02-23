# ZIP API kliens - Full-stack Laravel + React

Ez a projekt most teljes full-stack felépítésben működik:
- **Backend:** Laravel 12 + Sanctum API
- **Frontend:** React + Inertia + Vite
- **Adatmodell:** megyék (`counties`) és települések (`towns`)

## Funkciók

- Bejelentkezés tokennel (`/api/users/login`)
- Megyék listázása, keresése, létrehozása, módosítása, törlése
- Települések listázása, keresése, létrehozása, módosítása, törlése
- CSV export a kliens oldalon
- PDF export a kliens oldalon (megyék, települések, teljes riport)
- PDF riport email küldése melléklettel (`/api/reports/email`)

## Előfeltételek

- PHP 8.2+
- Composer 2+
- Node.js 18+ (ajánlott LTS)
- npm
- MySQL vagy MariaDB

## Telepítés

1. Backend függőségek:

```bash
composer install
```

2. Frontend függőségek:

```bash
npm install
```

3. Környezeti fájl:

```bash
copy .env.example .env
php artisan key:generate
```

4. Állítsd be az adatbázist a `.env` fájlban (`DB_*` változók).

5. Migrációk futtatása:

```bash
php artisan migrate
```

6. (Opcionális) Seed futtatása:

```bash
php artisan db:seed
```

## Indítás

Két terminálban:

```bash
php artisan serve
```

```bash
npm run dev
```

Alap URL: `http://127.0.0.1:8000`

## API végpontok

### Nyilvános (olvasás)
- `POST /api/users/login`
- `GET /api/counties`
- `GET /api/counties/{id|name}`
- `GET /api/towns`
- `GET /api/towns/{id|name|zip}`

### Védett (Bearer token szükséges)
- `GET /api/users`
- `POST /api/counties`
- `PUT/PATCH /api/counties/{id}`
- `DELETE /api/counties/{id}`
- `POST /api/towns`
- `PUT/PATCH /api/towns/{id}`
- `DELETE /api/towns/{id}`
- `POST /api/reports/email`

A token beállítása kliens oldalon bejelentkezés után történik (`localStorage`).

## MailHog beállítás (email tesztelés)

1. Indítsd el a MailHog alkalmazást.
2. `.env` beállítások:

```bash
MAIL_MAILER=smtp
MAIL_HOST=127.0.0.1
MAIL_PORT=1025
MAIL_USERNAME=null
MAIL_PASSWORD=null
MAIL_ENCRYPTION=null
MAIL_FROM_ADDRESS="noreply@zipapi.local"
MAIL_FROM_NAME="ZIP API"
```

3. Cache törlés:

```bash
php artisan optimize:clear
```

4. MailHog web UI: `http://127.0.0.1:8025`

## Route fájlok

A projekt route struktúrája:
- `routes/web.php`
- `routes/auth.php`
- `routes/api.php`
- `routes/console.php`

## Hibaelhárítás

- `vendor/autoload.php` hiányzik: futtasd a `composer install` parancsot.
- `node_modules/vite/bin/vite.js` hiányzik: töröld a hibás `node_modules` mappát, majd `npm install`.
- 401 API hiba: jelentkezz be újra, hogy friss Sanctum token legyen.
