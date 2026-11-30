import { createSelector } from "@reduxjs/toolkit";
import { AppRootState } from "../../../lib/types/screen";

const selectPaymentsPage = (state: AppRootState) => state.paymentsPage;

export const retrieveUnpaidOrders = createSelector(
  selectPaymentsPage,
  (PaymentsPage) => PaymentsPage.unpaidOrders,
);

export const retrievePaidOrders = createSelector(
  selectPaymentsPage,
  (PaymentsPage) => PaymentsPage.paidOrders,
);
