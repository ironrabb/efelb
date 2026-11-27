import React from "react";
import { Stack } from "@mui/material";
import { useSelector } from "react-redux";
import { createSelector } from "@reduxjs/toolkit";
import { retrieveSellerOrders } from "./selector";
import { useGlobals } from "../../hooks/useGlobals";
import EmptyState from "../../components/product/EmptyState";
import OrderCard from "../ordersPage/OrderCard";

/** REDUX SELECTOR **/
const sellerOrdersRetriever = createSelector(retrieveSellerOrders, (sellerOrders) => ({ sellerOrders }));

/** Orders customers placed for this florist's flowers (read-only, with customer contact). */
export default function SellerOrders() {
  const { t } = useGlobals();
  const { sellerOrders } = useSelector(sellerOrdersRetriever);

  if (!sellerOrders.length) return <EmptyState text={t("noOrders")} />;

  return (
    <Stack spacing={2.5}>
      {sellerOrders.map((order) => (
        <OrderCard key={order._id} order={order} contact={order.memberData} contactLabel="customer" />
      ))}
    </Stack>
  );
}
