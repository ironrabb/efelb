import { createSelector } from "@reduxjs/toolkit";
import { AppRootState } from "../../../lib/types/screen";

const selectSellerPage = (state: AppRootState) => state.sellerPage;

export const retrieveMyProducts = createSelector(
  selectSellerPage,
  (SellerPage) => SellerPage.myProducts,
);

export const retrieveSellerOrders = createSelector(
  selectSellerPage,
  (SellerPage) => SellerPage.sellerOrders,
);
