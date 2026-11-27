import React from "react";
import { Button, Stack } from "@mui/material";
import { useSelector } from "react-redux";
import { createSelector } from "@reduxjs/toolkit";
import { retrievePausedOrders } from "./selector";
import { OrderStatus } from "../../../lib/enums/order.enum";
import { useGlobals } from "../../hooks/useGlobals";
import EmptyState from "../../components/product/EmptyState";
import OrderCard from "./OrderCard";

/** REDUX SELECTOR **/
const pausedOrdersRetriever = createSelector(retrievePausedOrders, (pausedOrders) => ({ pausedOrders }));

interface PausedOrdersProps {
  onUpdate: (orderId: string, orderStatus: OrderStatus) => void;
}

export default function PausedOrders(props: PausedOrdersProps) {
  const { onUpdate } = props;
  const { t } = useGlobals();
  const { pausedOrders } = useSelector(pausedOrdersRetriever);

  if (!pausedOrders.length) return <EmptyState text={t("noOrders")} />;

  return (
    <Stack spacing={2.5}>
      {pausedOrders.map((order) => (
        <OrderCard
          key={order._id}
          order={order}
          contact={order.sellerData}
          contactLabel="seller"
          actions={
            <Stack direction="row" spacing={1}>
              <Button color="inherit" onClick={() => onUpdate(order._id, OrderStatus.DELETE)}>
                {t("cancelOrder")}
              </Button>
              <Button variant="contained" onClick={() => onUpdate(order._id, OrderStatus.PROCESS)}>
                {t("confirmOrder")}
              </Button>
            </Stack>
          }
        />
      ))}
    </Stack>
  );
}
