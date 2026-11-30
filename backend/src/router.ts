import express from "express";
import memberController from "./controllers/member.controller";
import productController from "./controllers/product.controller";
import orderController from "./controllers/order.controller";
import paymentController from "./controllers/payment.controller";
import makeUploader from "./libs/utils/uploader";
const router = express.Router();

/** Member **/
router.post("/member/signup", memberController.signup);
router.post("/member/login", memberController.login);
router.post(
  "/member/logout",
  memberController.verifyAuth,
  memberController.logout,
);
router.get("/member/top-users", memberController.getTopUsers); // ochiq: buyurtmalar bo'yicha top 5
router.get(
  "/member/detail",
  memberController.verifyAuth,
  memberController.getMemberDetail,
);
router.post(
  "/member/update",
  memberController.verifyAuth,
  makeUploader("members").single("memberImage"),
  memberController.updateMember,
);

/** Product **/
router.get("/product/all", productController.getProducts); // ochiq: filtr, qidiruv, saralash
router.get(
  "/product/mine", // sotuvchining o'z gullari (barcha statuslar)
  memberController.verifyAuth,
  memberController.verifySeller,
  productController.getMyProducts,
);
router.post(
  "/product/create", // yangi gul: admin tasdig'igacha PENDING
  memberController.verifyAuth,
  memberController.verifySeller,
  makeUploader("products").array("productImages", 5),
  productController.createProduct,
);
router.post(
  "/product/update/:id", // tahrirlash yoki PAUSE/PROCESS/DELETE
  memberController.verifyAuth,
  memberController.verifySeller,
  makeUploader("products").array("productImages", 5),
  productController.updateMyProduct,
);
router.get(
  "/product/:id", // bitta gul + ko'rishlar soni
  memberController.retrieveAuth,
  productController.getProduct,
);

/** Order **/
router.post(
  "/order/create", // savat → har bir florist uchun alohida buyurtma
  memberController.verifyAuth,
  orderController.createOrder,
);
router.get(
  "/order/all", // xaridorning buyurtmalari (?orderStatus=PAUSE|PROCESS|FINISH)
  memberController.verifyAuth,
  orderController.getMyOrders,
);
router.get(
  "/order/seller", // floristga kelgan buyurtmalar
  memberController.verifyAuth,
  memberController.verifySeller,
  orderController.getSellerOrders,
);
router.post(
  "/order/update", // PAUSE→PROCESS, PAUSE→DELETE, PROCESS→FINISH
  memberController.verifyAuth,
  orderController.updateOrder,
);

/** Payment **/
router.get("/payment/config", paymentController.getConfig); // qaysi usullar sozlangan + kurslar
router.post(
  "/payment/create", // tasdiqlangan buyurtma uchun to'lov boshlash (summa bazadan)
  memberController.verifyAuth,
  paymentController.createPayment,
);
router.post(
  "/payment/toss/confirm", // Toss qaytargan paymentKey'ni server tasdiqlaydi
  memberController.verifyAuth,
  paymentController.confirmToss,
);
router.post(
  "/payment/paypal/capture", // PayPal'da tasdiqlangan to'lovni yechish
  memberController.verifyAuth,
  paymentController.capturePaypal,
);
router.post("/payment/payme", paymentController.paymeRpc); // Payme Merchant API (Basic auth)

/** Favorite **/
router.get(
  "/favorite/all",
  memberController.verifyAuth,
  productController.getFavorites,
);
router.get(
  "/favorite/ids",
  memberController.verifyAuth,
  productController.getFavoriteIds,
);
router.post(
  "/favorite/:id",
  memberController.verifyAuth,
  productController.toggleFavorite,
);

export default router;
