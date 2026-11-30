import express from "express";
import adminController from "./controllers/admin.controller";
import productController from "./controllers/product.controller";
import orderController from "./controllers/order.controller";
import makeUploader from "./libs/utils/uploader";
const routerAdmin = express.Router();

/** Language (EN / KO) for every admin page **/
routerAdmin.use(adminController.useLanguage);
routerAdmin.get("/lang/:lang", adminController.setLanguage);

/** Admin **/
routerAdmin.get("/", adminController.goHome);
routerAdmin
  .get("/login", adminController.getLogin)
  .post("/login", adminController.processLogin);
routerAdmin
  .get("/signup", adminController.getSignup)
  .post(
    "/signup", // faqat birinchi admin uchun ochiq
    makeUploader("members").single("memberImage"),
    adminController.processSignup,
  );
routerAdmin.get("/logout", adminController.logout);
routerAdmin.get(
  "/dashboard",
  adminController.verifyAdmin,
  adminController.getDashboard,
);

/** Product **/
routerAdmin.get(
  "/product/all",
  adminController.verifyAdmin,
  productController.getAllProducts,
);
routerAdmin.post(
  "/product/:id",
  adminController.verifyAdmin,
  productController.updateChosenProduct,
);

/** Order **/
routerAdmin.get(
  "/order/all",
  adminController.verifyAdmin,
  orderController.getAllOrders,
);
routerAdmin.post(
  "/order/:id", // muammoli buyurtma statusini o'zgartirish
  adminController.verifyAdmin,
  orderController.updateChosenOrder,
);

/** User **/
routerAdmin.get(
  "/user/all",
  adminController.verifyAdmin,
  adminController.getUsers,
);
routerAdmin.post(
  "/user/edit",
  adminController.verifyAdmin,
  adminController.updateChosenUser,
);

export default routerAdmin;
