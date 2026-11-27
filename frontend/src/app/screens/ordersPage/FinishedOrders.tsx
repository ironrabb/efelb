import React from "react";
import { Stack } from "@mui/material";
import { useSelector } from "react-redux";
import { createSelector } from "@reduxjs/toolkit";
import { retrieveFinishedOrders } from "./selector";
import { useGlobals } from "../../hooks/useGlobals";
import EmptyState from "../../components/product/EmptyState";
import OrderCard from "./OrderCard";

/** REDUX SELECTOR **/
const finishedOrdersRetriever = createSelector(retrieveFinishedOrders, (finishedOrders) => ({ finishedOrders }));

export default function FinishedOrders() {
  const { t } = useGlobals();
  const { finishedOrders } = useSelector(finishedOrdersRetriever);

  if (!finishedOrders.length) return <EmptyState text={t("noOrders")} />;

  return (
    <Stack spacing={2.5}>
      {finishedOrders.map((order) => (
        <OrderCard key={order._id} order={order} contact={order.sellerData} contactLabel="seller" />
      ))}
    </Stack>
  );
}
