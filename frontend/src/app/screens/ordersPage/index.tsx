import React, { useEffect, useState } from "react";
import { Container, Tab, Tabs, Typography } from "@mui/material";
import { Navigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { setFinishedOrders, setPausedOrders, setProcessOrders } from "./slice";
import { Order, OrderInquiry } from "../../../lib/types/order";
import { OrderStatus } from "../../../lib/enums/order.enum";
import OrderService from "../../services/OrderService";
import { useGlobals } from "../../hooks/useGlobals";
import { sweetConfirm, sweetErrorHandling } from "../../../lib/sweetAlert";
import PausedOrders from "./PausedOrders";
import ProcessOrders from "./ProcessOrders";
import FinishedOrders from "./FinishedOrders";

/** REDUX SLICE **/
const actionDispatch = (dispatch: Dispatch) => ({
  setPausedOrders: (data: Order[]) => dispatch(setPausedOrders(data)),
  setProcessOrders: (data: Order[]) => dispatch(setProcessOrders(data)),
  setFinishedOrders: (data: Order[]) => dispatch(setFinishedOrders(data)),
});

const orderInquiry: OrderInquiry = { page: 1, limit: 20 };

export default function OrdersPage() {
  const { setPausedOrders, setProcessOrders, setFinishedOrders } = actionDispatch(useDispatch());
  const { orderBuilder, setOrderBuilder, authMember, t } = useGlobals();
  const [value, setValue] = useState<OrderStatus>(OrderStatus.PAUSE);

  useEffect(() => {
    if (!authMember) return;
    const order = new OrderService();

    order
      .getMyOrders({ ...orderInquiry, orderStatus: OrderStatus.PAUSE })
      .then((data) => setPausedOrders(data))
      .catch((err) => console.log(err));
    order
      .getMyOrders({ ...orderInquiry, orderStatus: OrderStatus.PROCESS })
      .then((data) => setProcessOrders(data))
      .catch((err) => console.log(err));
    order
      .getMyOrders({ ...orderInquiry, orderStatus: OrderStatus.FINISH })
      .then((data) => setFinishedOrders(data))
      .catch((err) => console.log(err));
  }, [orderBuilder, authMember]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!authMember) return <Navigate to="/" replace />;

  /** HANDLERS **/
  const updateOrderHandler = async (orderId: string, orderStatus: OrderStatus) => {
    try {
      if (orderStatus === OrderStatus.DELETE && !(await sweetConfirm(t("confirmCancel"), t("cancelOrder"), t("back"))))
        return;
      await new OrderService().updateOrder({ orderId, orderStatus });
      setOrderBuilder(new Date());
      if (orderStatus !== OrderStatus.DELETE) setValue(orderStatus); // follow the order to its new tab
    } catch (err) {
      sweetErrorHandling(err);
    }
  };

  return (
    <Container sx={{ py: { xs: 4, md: 6 } }}>
      <Typography variant="h1" sx={{ fontSize: { xs: "2rem", md: "2.5rem" } }}>{t("orders")}</Typography>
      <Tabs
        value={value}
        onChange={(_, next) => setValue(next)}
        variant="scrollable"
        allowScrollButtonsMobile
        sx={{ mt: 3, mb: 3, borderBottom: 1, borderColor: "divider" }}
      >
        <Tab value={OrderStatus.PAUSE} label={t("order_PAUSE")} />
        <Tab value={OrderStatus.PROCESS} label={t("order_PROCESS")} />
        <Tab value={OrderStatus.FINISH} label={t("order_FINISH")} />
      </Tabs>

      {value === OrderStatus.PAUSE && <PausedOrders onUpdate={updateOrderHandler} />}
      {value === OrderStatus.PROCESS && <ProcessOrders onUpdate={updateOrderHandler} />}
      {value === OrderStatus.FINISH && <FinishedOrders />}
    </Container>
  );
}
