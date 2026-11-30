import React, { useEffect, useRef, useState } from "react";
import { Alert, Button, Chip, Container, Link, Stack, Tooltip, Typography } from "@mui/material";
import CreditCardIcon from "@mui/icons-material/CreditCard";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { createSelector, Dispatch } from "@reduxjs/toolkit";
import { setPaidOrders, setUnpaidOrders } from "./slice";
import { retrievePaidOrders, retrieveUnpaidOrders } from "./selector";
import { Order } from "../../../lib/types/order";
import { PaymentConfig } from "../../../lib/types/payment";
import { OrderStatus } from "../../../lib/enums/order.enum";
import { PaymentMethod } from "../../../lib/enums/payment.enum";
import { loadScript } from "../../../lib/config";
import { sweetErrorHandling, sweetTopSuccessAlert } from "../../../lib/sweetAlert";
import OrderService from "../../services/OrderService";
import PaymentService from "../../services/PaymentService";
import { useGlobals } from "../../hooks/useGlobals";
import EmptyState from "../../components/product/EmptyState";
import OrderCard from "../ordersPage/OrderCard";
import PaypalButton from "./PaypalButton";

/** REDUX SLICE & SELECTOR **/
const actionDispatch = (dispatch: Dispatch) => ({
  setUnpaidOrders: (data: Order[]) => dispatch(setUnpaidOrders(data)),
  setPaidOrders: (data: Order[]) => dispatch(setPaidOrders(data)),
});
const paymentsRetriever = createSelector(retrieveUnpaidOrders, retrievePaidOrders, (unpaidOrders, paidOrders) => ({
  unpaidOrders,
  paidOrders,
}));

const TOSS_SDK = "https://js.tosspayments.com/v2/standard";

export default function PaymentsPage() {
  const { authMember, orderBuilder, setOrderBuilder, t, lang } = useGlobals();
  const { setUnpaidOrders, setPaidOrders } = actionDispatch(useDispatch());
  const { unpaidOrders, paidOrders } = useSelector(paymentsRetriever);
  const [config, setConfig] = useState<PaymentConfig | null>(null);
  const [busy, setBusy] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const handledReturn = useRef(false);

  useEffect(() => {
    new PaymentService().getConfig().then(setConfig).catch((err) => console.log(err));
  }, []);

  useEffect(() => {
    if (!authMember) return;
    new OrderService()
      .getMyOrders({ page: 1, limit: 50 })
      .then((orders) => {
        setUnpaidOrders(orders.filter((o) => o.orderStatus === OrderStatus.PROCESS && !o.paymentData?.length));
        setPaidOrders(orders.filter((o) => o.paymentData?.length));
      })
      .catch((err) => console.log(err));
  }, [orderBuilder, authMember]); // eslint-disable-line react-hooks/exhaustive-deps

  // Back from the Toss window: /payments/toss-success?paymentKey&orderId&amount or /payments/toss-fail?code&message
  useEffect(() => {
    if (handledReturn.current) return; // StrictMode runs effects twice; confirm must run once
    const query = new URLSearchParams(location.search);
    if (location.pathname.endsWith("/toss-success")) {
      handledReturn.current = true;
      new PaymentService()
        .confirmToss({
          paymentKey: query.get("paymentKey") ?? "",
          orderId: query.get("orderId") ?? "",
          amount: Number(query.get("amount")),
        })
        .then(() => sweetTopSuccessAlert(t("paymentDone"), 1500))
        .catch((err) => sweetErrorHandling(err))
        .finally(() => {
          setOrderBuilder(new Date());
          navigate("/payments", { replace: true });
        });
    } else if (location.pathname.endsWith("/toss-fail")) {
      handledReturn.current = true;
      if (query.get("code") !== "PAY_PROCESS_CANCELED") sweetErrorHandling(new Error(query.get("message") ?? t("paymentCanceled")));
      navigate("/payments", { replace: true });
    }
  }, [location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!authMember) return <Navigate to="/" replace />;

  /** HANDLERS **/
  const onPaid = () => {
    sweetTopSuccessAlert(t("paymentDone"), 1500);
    setOrderBuilder(new Date());
  };

  const payWithToss = async (order: Order) => {
    if (!config?.toss) return;
    setBusy(order._id + PaymentMethod.TOSS);
    try {
      const start = await new PaymentService().createPayment(order._id, PaymentMethod.TOSS);
      await loadScript(TOSS_SDK);
      const TossPayments = (window as any).TossPayments;
      const payment = TossPayments(config.toss.clientKey).payment({ customerKey: TossPayments.ANONYMOUS });
      await payment.requestPayment({
        method: "CARD",
        amount: { currency: "KRW", value: start.amount },
        orderId: start.paymentId,
        orderName: start.orderName,
        successUrl: `${window.location.origin}/payments/toss-success`,
        failUrl: `${window.location.origin}/payments/toss-fail`,
        customerName: authMember.memberNick,
        card: { useEscrow: false, flowMode: "DEFAULT", useCardPoint: false, useAppCardOnly: false },
      });
    } catch (err: any) {
      if (err?.code !== "USER_CANCEL") sweetErrorHandling(err);
    } finally {
      setBusy("");
    }
  };

  const payWithPayme = async (order: Order) => {
    setBusy(order._id + PaymentMethod.PAYME);
    try {
      const start = await new PaymentService().createPayment(order._id, PaymentMethod.PAYME);
      window.location.href = start.checkoutUrl!; // Payme's own checkout page; Payme then notifies our backend
    } catch (err) {
      sweetErrorHandling(err);
      setBusy("");
    }
  };

  const money = (value: number, currency: string) =>
    new Intl.NumberFormat(lang === "ko" ? "ko-KR" : "en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: currency === "USD" ? 2 : 0,
    }).format(currency === "UZS" ? value / 100 : value); // Payme amounts are stored in tiyin

  const notSetUp = (enabled: boolean, button: React.ReactElement) =>
    enabled ? button : (
      <Tooltip title={t("notConfigured")}>
        <span>{React.cloneElement(button, { disabled: true })}</span>
      </Tooltip>
    );

  return (
    <Container sx={{ py: { xs: 4, md: 6 } }}>
      <Typography variant="h1" sx={{ fontSize: { xs: "2rem", md: "2.5rem" } }}>{t("payments")}</Typography>
      <Typography color="text.secondary" sx={{ mt: 1 }}>{t("paymentsIntro")}</Typography>
      <Alert severity="info" sx={{ mt: 2 }}>{t("testMode")}</Alert>

      <Typography variant="h3" component="h2" sx={{ mt: 5, mb: 2 }}>{t("toPay")}</Typography>
      {!unpaidOrders.length ? (
        <EmptyState text={t("noUnpaid")} />
      ) : (
        <Stack spacing={2.5}>
          {unpaidOrders.map((order) => (
            <OrderCard
              key={order._id}
              order={order}
              contact={order.sellerData}
              contactLabel="seller"
              footer={<>
                {config?.rates && (
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                    PayPal ≈ {money(Math.round(order.orderTotal * config.rates.USD * 100) / 100, "USD")} · Payme ≈ {money(Math.round(order.orderTotal * config.rates.UZS * 100), "UZS")}
                  </Typography>
                )}
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems={{ sm: "center" }} flexWrap="wrap" useFlexGap>
                  {notSetUp(
                    Boolean(config?.toss),
                    <Button variant="contained" startIcon={<CreditCardIcon />} onClick={() => payWithToss(order)} disabled={busy === order._id + PaymentMethod.TOSS}
                      sx={{ bgcolor: "#0064ff", "&:hover": { bgcolor: "#0050cc" } }}>
                      {t("payWithToss")}
                    </Button>,
                  )}
                  {config?.paypal ? (
                    <PaypalButton orderId={order._id} clientId={config.paypal.clientId} onPaid={onPaid} />
                  ) : (
                    notSetUp(false, <Button variant="outlined" color="inherit">PayPal</Button>)
                  )}
                  {notSetUp(
                    Boolean(config?.payme),
                    <Button variant="contained" startIcon={<AccountBalanceWalletOutlinedIcon />} onClick={() => payWithPayme(order)} disabled={busy === order._id + PaymentMethod.PAYME}
                      sx={{ bgcolor: "#00a5b5", "&:hover": { bgcolor: "#008896" } }}>
                      {t("payWithPayme")}
                    </Button>,
                  )}
                </Stack>
              </>}
            />
          ))}
        </Stack>
      )}

      <Typography variant="h3" component="h2" sx={{ mt: 6, mb: 2 }}>{t("paidOrders")}</Typography>
      {!paidOrders.length ? (
        <Typography color="text.secondary">{t("noPaid")}</Typography>
      ) : (
        <Stack spacing={2.5}>
          {paidOrders.map((order) => {
            const p = order.paymentData![0];
            return (
              <OrderCard
                key={order._id}
                order={order}
                contact={order.sellerData}
                contactLabel="seller"
                actions={<Chip color="success" label={`${t("paidWith").replace("{method}", p.paymentMethod)} · ${money(p.paymentAmount, p.paymentCurrency)}`} />}
              />
            );
          })}
        </Stack>
      )}

      {config?.rates && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 4 }}>
          <Link href="https://www.exchangerate-api.com" target="_blank" rel="noopener" color="inherit">Rates By Exchange Rate API</Link>
        </Typography>
      )}
    </Container>
  );
}
