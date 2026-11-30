import React, { ReactNode } from "react";
import { Avatar, Box, Chip, Divider, Stack, Typography } from "@mui/material";
import { Order, OrderItem } from "../../../lib/types/order";
import { Member } from "../../../lib/types/member";
import { formatPrice, imageUrl } from "../../../lib/config";
import { useGlobals } from "../../hooks/useGlobals";
import { TextKey } from "../../../lib/data/i18n";

interface OrderCardProps {
  order: Order;
  contact?: Member; // florist for the buyer, customer for the florist
  contactLabel: TextKey;
  actions?: ReactNode;
  footer?: ReactNode; // extra row under the card (e.g. payment buttons)
}

const STATUS_COLOR = { PAUSE: "warning", PROCESS: "info", FINISH: "success", DELETE: "default" } as const;

export default function OrderCard(props: OrderCardProps) {
  const { order, contact, contactLabel, actions, footer } = props;
  const { t, lang } = useGlobals();

  return (
    <Box sx={{ border: 1, borderColor: "divider", borderRadius: 4, bgcolor: "background.paper", overflow: "hidden" }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 2.5, py: 1.5, bgcolor: "background.default" }}>
        <Typography variant="body2" color="text.secondary">
          #{order._id.slice(-6).toUpperCase()} · {new Date(order.createdAt).toLocaleDateString(lang === "ko" ? "ko-KR" : "en-US")}
        </Typography>
        <Chip size="small" variant="outlined" color={STATUS_COLOR[order.orderStatus]} label={t(`order_${order.orderStatus}`)} />
      </Stack>
      <Divider />

      <Stack divider={<Divider flexItem />} sx={{ px: 2.5 }}>
        {order.orderItems.map((item: OrderItem) => {
          const product = order.productData.find((ele) => ele._id === item.productId);
          return (
            <Stack key={item._id} direction="row" spacing={2} alignItems="center" sx={{ py: 1.5 }}>
              <Box component="img" src={imageUrl(product?.productImages[0])} alt="" sx={{ width: 56, height: 56, objectFit: "cover", borderRadius: 2.5, flexShrink: 0 }} />
              <Typography sx={{ flexGrow: 1, minWidth: 0 }} noWrap>{product?.productName ?? "—"}</Typography>
              <Typography color="text.secondary" sx={{ whiteSpace: "nowrap" }}>
                {formatPrice(item.itemPrice, lang)} × {item.itemQuantity}
              </Typography>
              <Typography fontWeight={600} sx={{ minWidth: 90, textAlign: "right", whiteSpace: "nowrap" }}>
                {formatPrice(item.itemPrice * item.itemQuantity, lang)}
              </Typography>
            </Stack>
          );
        })}
      </Stack>
      <Divider />

      <Stack direction={{ xs: "column", md: "row" }} spacing={2} justifyContent="space-between" alignItems={{ md: "center" }} sx={{ px: 2.5, py: 2 }}>
        {contact ? (
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
            <Avatar src={contact.memberImage ? imageUrl(contact.memberImage) : undefined} sx={{ width: 40, height: 40, bgcolor: "secondary.main" }}>
              {contact.memberNick?.[0]?.toUpperCase()}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="body2" color="text.secondary">{t(contactLabel)}</Typography>
              <Typography variant="subtitle1" noWrap>
                {contact.memberNick} · <a href={`tel:${contact.memberPhone}`} style={{ color: "inherit" }}>{contact.memberPhone}</a>
              </Typography>
              {contact.memberAddress && <Typography variant="body2" color="text.secondary" noWrap>{contact.memberAddress}</Typography>}
            </Box>
          </Stack>
        ) : <span />}
        <Stack direction="row" spacing={2} alignItems="center" justifyContent="flex-end" flexWrap="wrap" useFlexGap>
          <Box sx={{ textAlign: "right" }}>
            <Typography variant="body2" color="text.secondary">
              {t("delivery")}: {order.orderDelivery ? formatPrice(order.orderDelivery, lang) : t("freeDelivery")}
            </Typography>
            <Typography variant="h5" component="p">{t("total")}: {formatPrice(order.orderTotal, lang)}</Typography>
          </Box>
          {actions}
        </Stack>
      </Stack>
      {footer && (
        <>
          <Divider />
          <Box sx={{ px: 2.5, py: 2, bgcolor: "background.default" }}>{footer}</Box>
        </>
      )}
    </Box>
  );
}
