import React from "react";
import { Button, Stack } from "@mui/material";
import { useSelector } from "react-redux";
import { createSelector } from "@reduxjs/toolkit";
import { retrieveProcessOrders } from "./selector";
import { OrderStatus } from "../../../lib/enums/order.enum";
import { useGlobals } from "../../hooks/useGlobals";
import EmptyState from "../../components/product/EmptyState";
import OrderCard from "./OrderCard";

/** REDUX SELECTOR **/
const processOrdersRetriever = createSelector(retrieveProcessOrders, (processOrders) => ({ processOrders }));

interface ProcessOrdersProps {
  onUpdate: (orderId: string, orderStatus: OrderStatus) => void;
}

export default function ProcessOrders(props: ProcessOrdersProps) {
  const { onUpdate } = props;
  const { t } = useGlobals();
  const { processOrders } = useSelector(processOrdersRetriever);

  if (!processOrders.length) return <EmptyState text={t("noOrders")} />;

  return (
    <Stack spacing={2.5}>
      {processOrders.map((order) => (
        <OrderCard
          key={order._id}
          order={order}
          contact={order.sellerData}
          contactLabel="seller"
          actions={
            <Button variant="contained" color="secondary" onClick={() => onUpdate(order._id, OrderStatus.FINISH)}>
              {t("received")}
            </Button>
          }
        />
      ))}
    </Stack>
  );
}
