import { configureStore } from "@reduxjs/toolkit";
import HomePageReducer from "./screens/homePage/slice";
import ProductsPageReducer from "./screens/productsPage/slice";
import SellerPageReducer from "./screens/sellerPage/slice";
import OrdersPageReducer from "./screens/ordersPage/slice";
import PaymentsPageReducer from "./screens/paymentsPage/slice";

export const store = configureStore({
  reducer: {
    homePage: HomePageReducer,
    productsPage: ProductsPageReducer,
    sellerPage: SellerPageReducer,
    ordersPage: OrdersPageReducer,
    paymentsPage: PaymentsPageReducer,
  },
});

export type AppDispatch = typeof store.dispatch;
export type RootState = ReturnType<typeof store.getState>;
