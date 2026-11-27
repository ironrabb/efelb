import React, { useState } from "react";
import { Badge, Box, Button, Divider, IconButton, Popover, Stack, SxProps, Theme, Tooltip, Typography } from "@mui/material";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { useNavigate } from "react-router-dom";
import { CartItem } from "../../../lib/types/search";
import { DELIVERY_FEE, FREE_DELIVERY_FROM, formatPrice, imageUrl } from "../../../lib/config";
import { sweetErrorHandling, sweetTopSuccessAlert } from "../../../lib/sweetAlert";
import OrderService from "../../services/OrderService";
import { useGlobals } from "../../hooks/useGlobals";
import useBasket from "../../hooks/useBasket";

interface BasketProps {
  sx?: SxProps<Theme>; // placement (e.g. desktop nav vs mobile toolbar)
}

export default function Basket(props: BasketProps) {
  const { cartItems, onAdd, onRemove, onDelete, onDeleteAll } = useBasket();
  const { authMember, setAuthOpen, setOrderBuilder, t, lang } = useGlobals();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [loading, setLoading] = useState(false);
  const open = Boolean(anchorEl);

  // One order (and one delivery fee) per florist, same rule as the backend.
  const itemsPrice = cartItems.reduce((a: number, c: CartItem) => a + c.quantity * c.price, 0);
  const sellerTotals = new Map<string, number>();
  cartItems.forEach((c) => sellerTotals.set(c.sellerId, (sellerTotals.get(c.sellerId) ?? 0) + c.quantity * c.price));
  const shippingCost = [...sellerTotals.values()].reduce(
    (a, amount) => a + (amount < FREE_DELIVERY_FROM ? DELIVERY_FEE : 0),
    0,
  );
  const totalPrice = itemsPrice + shippingCost;
  const count = cartItems.reduce((a, c) => a + c.quantity, 0);

  /** HANDLERS **/
  const handleClose = () => setAnchorEl(null);

  const proceedOrderHandler = async () => {
    if (!authMember) {
      handleClose();
      return setAuthOpen("login");
    }
    setLoading(true);
    try {
      await new OrderService().createOrder(cartItems);
      onDeleteAll();
      handleClose();
      setOrderBuilder(new Date());
      navigate("/orders");
      sweetTopSuccessAlert(t("ordered"), 1200);
    } catch (err) {
      sweetErrorHandling(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Tooltip title={t("basket")}>
        <IconButton
          aria-label={`${t("basket")} (${count})`}
          aria-haspopup="true"
          aria-expanded={open ? "true" : undefined}
          onClick={(e) => setAnchorEl(e.currentTarget)}
          sx={props.sx}
        >
          <Badge badgeContent={count} color="primary" max={99}>
            <ShoppingBagOutlinedIcon sx={{ fontSize: 30 }} />
          </Badge>
        </IconButton>
      </Tooltip>

      <Popover
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        slotProps={{ paper: { sx: { mt: 1, width: 380, maxWidth: "calc(100vw - 32px)", borderRadius: 4 } } }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2.5, py: 1.75 }}>
          <Typography variant="h4" component="h2">{t("basket")}</Typography>
          {cartItems.length > 0 && (
            <Button size="small" color="inherit" startIcon={<DeleteOutlineIcon />} onClick={onDeleteAll} sx={{ color: "text.secondary" }}>
              {t("clearBasket")}
            </Button>
          )}
        </Stack>
        <Divider />

        {cartItems.length === 0 ? (
          <Typography color="text.secondary" sx={{ px: 2.5, py: 4, textAlign: "center" }}>
            {t("basketEmpty")}
          </Typography>
        ) : (
          <Box>
            <Stack divider={<Divider />} sx={{ maxHeight: 340, overflowY: "auto" }}>
              {cartItems.map((item: CartItem) => (
                <Stack key={item._id} direction="row" spacing={1.5} alignItems="center" sx={{ px: 2.5, py: 1.5 }}>
                  <Box component="img" src={imageUrl(item.image)} alt="" sx={{ width: 56, height: 56, objectFit: "cover", borderRadius: 2.5, flexShrink: 0 }} />
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography variant="subtitle1" noWrap title={item.name}>{item.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {formatPrice(item.price, lang)} × {item.quantity}
                    </Typography>
                    <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mt: 0.5 }}>
                      <IconButton size="small" aria-label={t("removeOne")} onClick={() => onRemove(item)} sx={{ border: 1, borderColor: "divider" }}>
                        <RemoveIcon fontSize="inherit" />
                      </IconButton>
                      <Typography sx={{ minWidth: 24, textAlign: "center", fontWeight: 600 }}>{item.quantity}</Typography>
                      <IconButton
                        size="small"
                        aria-label={t("addOne")}
                        onClick={() => onAdd(item)}
                        disabled={item.quantity >= item.stock}
                        sx={{ border: 1, borderColor: "divider" }}
                      >
                        <AddIcon fontSize="inherit" />
                      </IconButton>
                    </Stack>
                  </Box>
                  <IconButton aria-label={`${t("delete")} ${item.name}`} onClick={() => onDelete(item)} size="small" sx={{ alignSelf: "flex-start" }}>
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </Stack>
              ))}
            </Stack>
            <Divider />

            <Stack spacing={0.75} sx={{ px: 2.5, py: 2 }}>
              <Stack direction="row" justifyContent="space-between">
                <Typography color="text.secondary">{t("itemsTotal")}</Typography>
                <Typography>{formatPrice(itemsPrice, lang)}</Typography>
              </Stack>
              <Stack direction="row" justifyContent="space-between">
                <Typography color="text.secondary">{t("delivery")}</Typography>
                <Typography>{shippingCost ? formatPrice(shippingCost, lang) : t("freeDelivery")}</Typography>
              </Stack>
              <Typography variant="body2" color="text.secondary">{t("deliveryNote")}</Typography>
              <Stack direction="row" justifyContent="space-between" sx={{ pt: 0.5 }}>
                <Typography variant="h5" component="p">{t("total")}</Typography>
                <Typography variant="h5" component="p">{formatPrice(totalPrice, lang)}</Typography>
              </Stack>
              <Button variant="contained" size="large" startIcon={<ShoppingBagOutlinedIcon />} onClick={proceedOrderHandler} disabled={loading} sx={{ mt: 1 }}>
                {t("order")}
              </Button>
            </Stack>
          </Box>
        )}
      </Popover>
    </>
  );
}
