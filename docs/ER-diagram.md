# EfelB — ER diagramma (MongoDB)

Manba: `backend/src/schema/*.model.ts`. Har bir kolleksiyada `createdAt` va `updatedAt` (timestamps) bor; diagrammada ular faqat `members` da ko'rsatilgan.
`PK` — asosiy kalit, `FK` — boshqa kolleksiyaga havola, `UK` — takrorlanmas qiymat.

```mermaid
erDiagram
    MEMBER ||--o{ PRODUCT : "sotadi (memberId)"
    MEMBER ||--o{ ORDER : "buyurtma beradi (memberId)"
    MEMBER ||--o{ ORDER : "buyurtma oladi (sellerId)"
    ORDER ||--|{ ORDER_ITEM : "ichida"
    PRODUCT ||--o{ ORDER_ITEM : "buyurtmada"
    ORDER ||--o{ PAYMENT : "to'lovlari"
    MEMBER ||--o{ PAYMENT : "to'laydi"
    MEMBER ||--o{ FAVORITE : "saqlaydi"
    PRODUCT ||--o{ FAVORITE : "sevimlida"
    MEMBER ||--o{ VIEW : "ko'radi"
    PRODUCT ||--o{ VIEW : "ko'rilgan (viewRefId)"
    MEMBER ||--o{ AUTH : "sessiyalari"

    MEMBER {
        ObjectId _id PK
        string memberType "USER | SELLER | ADMIN"
        string memberStatus "ACTIVE | BLOCK | DELETE"
        string memberNick UK
        string memberPhone UK
        string memberPassword "bcrypt hash, select false"
        string memberAddress
        string memberDesc
        string memberImage "uploads/members/..."
        date createdAt
        date updatedAt
    }

    PRODUCT {
        ObjectId _id PK
        string productStatus "PENDING | PROCESS | PAUSE | BLOCK | DELETE"
        string productCollection "BOUQUET | ROSE | TULIP | PEONY | LILY | ORCHID | PLANT | OTHER"
        string productName
        number productPrice "KRW"
        number productLeftCount "ombordagi soni"
        string productSize "SMALL | NORMAL | LARGE"
        string productDesc
        string productImages "massiv, max 5 rasm"
        number productViews
        ObjectId memberId FK "sotuvchi (Member)"
    }

    ORDER {
        ObjectId _id PK
        number orderTotal "KRW, yetkazish bilan"
        number orderDelivery "3000 yoki 0"
        string orderStatus "PAUSE | PROCESS | FINISH | DELETE"
        ObjectId memberId FK "xaridor (Member)"
        ObjectId sellerId FK "florist (Member)"
    }

    ORDER_ITEM {
        ObjectId _id PK
        number itemQuantity
        number itemPrice "buyurtma paytidagi narx"
        ObjectId orderId FK
        ObjectId productId FK
    }

    PAYMENT {
        ObjectId _id PK
        string paymentMethod "TOSS | PAYPAL | PAYME"
        string paymentStatus "PENDING | PAID | CANCELED | FAILED"
        number paymentAmount "KRW / USD / tiyin"
        string paymentCurrency "KRW | USD | UZS"
        number orderAmount "KRW"
        ObjectId orderId FK
        ObjectId memberId FK
        string providerId "Toss paymentKey / PayPal order / Payme transaction"
        date paidAt
        number paymeState "1 | 2 | -1 | -2"
        number paymeCreateTime
        number paymePerformTime
        number paymeCancelTime
        number paymeReason
    }

    FAVORITE {
        ObjectId _id PK
        ObjectId memberId FK "UK (memberId + productId)"
        ObjectId productId FK
    }

    VIEW {
        ObjectId _id PK
        string viewGroup "PRODUCT"
        ObjectId memberId FK "UK (memberId + viewRefId + viewGroup)"
        ObjectId viewRefId FK "Product"
    }

    AUTH {
        ObjectId _id PK
        ObjectId memberId FK
        string tokenHash UK "HMAC-SHA256 of JWT"
        date expiresAt "TTL index, avtomatik o'chadi"
        date revokedAt "logout / blok"
    }
```

## Bog'lanishlar (qisqacha)

| Bog'lanish | Turi | Maydon | Ma'nosi |
|---|---|---|---|
| Member → Product | 1 : N | `products.memberId` | florist ko'p gul sotadi |
| Member → Order (xaridor) | 1 : N | `orders.memberId` | xaridorning buyurtmalari |
| Member → Order (florist) | 1 : N | `orders.sellerId` | floristga kelgan buyurtmalar (savat floristlar bo'yicha bo'linadi) |
| Order → OrderItem | 1 : N (kamida 1) | `orderItems.orderId` | buyurtmadagi gullar |
| Product → OrderItem | 1 : N | `orderItems.productId` | gul qaysi buyurtmalarda bor |
| Order → Payment | 1 : N | `payments.orderId` | urinishlar ko'p bo'lishi mumkin, PAID faqat bittasi |
| Member → Payment | 1 : N | `payments.memberId` | kim to'lagan |
| Member ↔ Product (Favorite) | M : N | `favorites` | sevimlilar; juftlik takrorlanmaydi |
| Member ↔ Product (View) | M : N | `views` | ko'rishlar; bir foydalanuvchi bir gulni bir marta sanaladi |
| Member → Auth | 1 : N | `auths.memberId` | login sessiyalari; logout/blokda `revokedAt` |

## Muhim qoidalar

- `memberNick` va `memberPhone` — takrorlanmas (unique).
- Gul katalogda faqat `productStatus = PROCESS` va sotuvchi `ACTIVE` bo'lsa ko'rinadi.
- Buyurtmada `itemPrice` bazadagi narxdan olinadi; `productLeftCount` bron qilinadi, bekor qilinsa qaytadi.
- `orderStatus`: `PAUSE → PROCESS → FINISH`, `PAUSE → DELETE`. `FINISH` faqat `PAID` to'lovdan keyin.
- `auths.expiresAt` TTL indeksi — muddati o'tgan sessiyalar MongoDB tomonidan o'zi o'chiriladi.
