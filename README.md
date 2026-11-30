# EfelB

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

## To'lovlar (Toss Payments, PayPal, Payme) — test rejimi

Xaridor buyurtmani tasdiqlagach ("In progress"), **Payments** sahifasida to'laydi. Summa har doim serverda buyurtmadan olinadi; to'lov provayderning API'si orqali serverda tasdiqlanadi. Usul tugmasi faqat uning kalitlari `backend/.env` ga yozilganda ishlaydi (`.env.example` ga qarang):

| Usul | Valyuta | Test kalitlarini olish |
|---|---|---|
| Toss Payments | KRW | https://developers.tosspayments.com/my/api-keys → "API 개별 연동" `test_ck_…` → `TOSS_CLIENT_KEY`, `test_sk_…` → `TOSS_SECRET_KEY` |
| PayPal | USD (jonli kurs) | https://developer.paypal.com → Apps & Credentials → Sandbox app → `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET` |
| Payme | UZS (jonli kurs, tiyin) | https://test.paycom.uz → web-kassa ID → `PAYME_MERCHANT_ID`, TEST_KEY → `PAYME_KEY`; kassa Endpoint URL: `https://<domen>/payment/payme` (Payme localhost'ga ulana olmaydi — ngrok yoki server kerak) |

Kurslar: open.er-api.com (kuniga bir yangilanadi, 1 soat keshlanadi). Haqiqiy to'lovga o'tishda `live_…` kalitlar, `PAYPAL_API_BASE=https://api-m.paypal.com`, `PAYME_CHECKOUT_URL=https://checkout.paycom.uz`.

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
| `GET /payment/config` | hamma | qaysi to'lov usullari sozlangan + kurslar (maxfiy kalitsiz) |
| `POST /payment/create`, `/payment/toss/confirm`, `/payment/paypal/capture` | login | to'lovni boshlash va serverda tasdiqlash |
| `POST /payment/payme` | Payme (Basic auth) | Payme Merchant API: Check/Create/Perform/Cancel/CheckTransaction, GetStatement |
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
