import React, { useEffect, useRef, useState } from "react";
import { Box, Button, Tooltip } from "@mui/material";
import { useGlobals } from "../../hooks/useGlobals";
import { loadScript } from "../../../lib/config";
import { PaymentMethod } from "../../../lib/enums/payment.enum";
import { sweetErrorHandling } from "../../../lib/sweetAlert";
import PaymentService from "../../services/PaymentService";

interface PaypalButtonProps {
  orderId: string;
  clientId: string;
  onPaid: () => void;
}

/** PayPal Smart Button: the order is created and captured on our backend, never in the browser. */
export default function PaypalButton(props: PaypalButtonProps) {
  const { orderId, clientId, onPaid } = props;
  const { t } = useGlobals();
  const [failed, setFailed] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const paidRef = useRef(onPaid);
  paidRef.current = onPaid;

  useEffect(() => {
    let cancelled = false;
    let paymentId = "";
    const src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(clientId)}&currency=USD&intent=capture&components=buttons`;
    loadScript(src)
      .then(() => {
        if (cancelled || !container.current) return;
        container.current.innerHTML = "";
        (window as any).paypal
          .Buttons({
            fundingSource: (window as any).paypal.FUNDING.PAYPAL,
            style: { layout: "horizontal", height: 40, tagline: false, label: "pay" },
            createOrder: async () => {
              const start = await new PaymentService().createPayment(orderId, PaymentMethod.PAYPAL);
              paymentId = start.paymentId;
              return start.paypalOrderId;
            },
            onApprove: async () => {
              await new PaymentService().capturePaypal(paymentId);
              paidRef.current();
            },
            onError: (err: unknown) => sweetErrorHandling(err),
          })
          .render(container.current);
      })
      .catch((err) => {
        console.log(err);
        if (!cancelled) setFailed(true); // wrong client-id or offline: show a disabled button, not an empty gap
      });
    return () => {
      cancelled = true;
    };
  }, [orderId, clientId]);

  if (failed)
    return (
      <Tooltip title={t("notConfigured")}>
        <span><Button variant="outlined" color="inherit" disabled>PayPal</Button></span>
      </Tooltip>
    );
  return <Box ref={container} sx={{ minWidth: 180, minHeight: 40 }} />;
}
