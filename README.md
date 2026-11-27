# Bloom Market

Gul marketplace: ko'p sotuvchi (florist) o'z gullarini joylaydi, admin tekshiradi, xaridorlar ko'radi, sevimlilarga qo'shadi va floristga qo'ng'iroq qiladi. Kod Burak (backend) va Burak-react (frontend) standartlari asosida yozilgan. Interfeys tili: English / 한국어.

## Ishga tushirish

```bash
# Terminal 1 — backend (http://localhost:3003, admin: /admin)
cd backend
npm install
npm run start:dev
```

```bash
# Terminal 2 — frontend (http://localhost:3001)
cd frontend
yarn install
yarn start
```

`backend/.env.example` dan `backend/.env` yarating: `MONGO_URL`, `SECRET_TOKEN`, `SESSION_SECRET`. Birinchi admin `/admin/signup` orqali yaratiladi (admin mavjud bo'lsa, bu sahifa yopiladi).

Demo ma'lumot: `cd backend && npm run seed` — 10 ta foydalanuvchi (6 florist, 4 xaridor) , 64 ta gul (har bir kolleksiyada 8 ta) va 28 ta o'tgan buyurtma (bosh sahifadagi "Active users" top 5 uchun) qo'shadi. Hammasining paroli `bloom1234`. Qayta ishga tushirilsa takrorlamaydi. Rasmlar `backend/seed/images` va profil rasmlari `backend/seed/avatars` (Unsplash License, mualliflar `backend/seed/photos.txt` da).

Production: `cd frontend && yarn build`, keyin `cd backend && npm run build && npm start` — backend `frontend/build`ni o'zi tarqatadi.

## Backend tuzilishi (Burak standarti)

```
src/
  server.ts            MongoDB ulanish + listen
  app.ts               1-ENTRANCE, 2-SESSIONS, 3-VIEWS, 4-ROUTERS
  router.ts            SPA API (React)
  router-admin.ts      SSR admin (EJS)
  controllers/         memberController, productController, adminController (T obyektlar)
  models/              *.service.ts — class + private readonly model
  schema/              Member, Product, View, Favorite, Auth (sessiya yozuvlari)
  libs/                config.ts, Errors.ts (HttpCode + Message), enums/, types/, utils/uploader.ts
  views/               EJS admin sahifalari
```

| Yo'l | Kim | Vazifa |
|---|---|---|
| `POST /member/signup`, `/member/login`, `/member/logout` | hamma / login | auth (`accessToken` httpOnly cookie) |
| `GET /member/top-users` | hamma | tasdiqlangan buyurtmalar bo'yicha top 5 (faqat nick, rasm, tur, soni) |
| `GET /member/detail`, `POST /member/update` | login | profil, rasm (`memberImage`) |
| `GET /product/all?order&page&limit&productCollection&search` | hamma | faqat `PROCESS` gullar |
| `GET /product/:id` | hamma | gul + ko'rishlar soni (login bo'lsa) |
| `GET /product/mine`, `POST /product/create`, `POST /product/update/:id` | sotuvchi | o'z gullari; yangi/tahrirlangan gul `PENDING` |
| `GET /favorite/all`, `/favorite/ids`, `POST /favorite/:id` | login | sevimlilar |
| `POST /order/create` | login | savat → har bir florist uchun alohida buyurtma; narx bazadan, ombor bron qilinadi |
| `GET /order/all?orderStatus`, `POST /order/update` | login | xaridor: PAUSE→PROCESS, PAUSE→DELETE (ombor qaytadi), PROCESS→FINISH |
| `GET /order/seller` | sotuvchi | floristga kelgan buyurtmalar + xaridor kontakti |
| `/admin/product/all`, `/admin/user/all` | admin | moderatsiya va bloklash |

Gul statuslari: `PENDING` (tekshiruvda) → admin `PROCESS` qiladi → sotuvchi `PAUSE`/`PROCESS` almashtira oladi; admin `BLOCK` qilsa sotuvchi tahrirlay olmaydi. Bloklangan sotuvchining gullari katalogda ko'rinmaydi.

Xavfsizlik: helmet, rate-limit, httpOnly cookie, sessiya yozuvini bekor qilish (logout/blok), Mongo so'rovlariga obyekt kirishini bloklash, faqat jpg/png/webp yuklash.

## Frontend tuzilishi (Burak-react standarti)

```
src/
  index.tsx            Provider(store) → ContextProvider → ThemeProvider → Router
  app/App.tsx          Navbar, Routes, Footer, AuthenticationModal
  app/store.ts         homePage, productsPage, sellerPage, ordersPage reducerlari
  app/hooks/useBasket  Burak savati (localStorage "cartData"), navbardagi components/headers/Basket.tsx
  app/screens/*/       index.tsx + slice.ts + selector.ts + bo'limlar
  app/services/        MemberService, ProductService (axios class)
  app/context/, hooks/ ContextProvider + useGlobals (authMember, til, sevimlilar)
  app/MaterialTheme/   MUI tema
  lib/                 config.ts, sweetAlert.ts, types/, enums/, data/i18n.ts
```
