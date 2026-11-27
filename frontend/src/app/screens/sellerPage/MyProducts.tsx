import React from "react";
import { Box, Button, Chip, Stack, Typography } from "@mui/material";
import EmptyState from "../../components/product/EmptyState";
import { useSelector } from "react-redux";
import { createSelector } from "@reduxjs/toolkit";
import { retrieveMyProducts } from "./selector";
import { Product } from "../../../lib/types/product";
import { ProductStatus } from "../../../lib/enums/product.enum";
import { formatPrice, imageUrl } from "../../../lib/config";
import { useGlobals } from "../../hooks/useGlobals";

/** REDUX SELECTOR **/
const myProductsRetriever = createSelector(retrieveMyProducts, (myProducts) => ({ myProducts }));

const STATUS_COLOR: Record<string, "success" | "warning" | "error" | "default"> = {
  PROCESS: "success",
  PENDING: "warning",
  PAUSE: "default",
  BLOCK: "error",
};

interface MyProductsProps {
  onEdit: (product: Product) => void;
  onStatus: (product: Product, status: ProductStatus) => void;
}

export default function MyProducts(props: MyProductsProps) {
  const { onEdit, onStatus } = props;
  const { t, lang } = useGlobals();
  const { myProducts } = useSelector(myProductsRetriever);

  if (!myProducts.length) return <EmptyState text={t("noMyFlowers")} />;

  return (
    <Stack divider={<Box sx={{ borderTop: 1, borderColor: "divider" }} />} sx={{ border: 1, borderColor: "divider", borderRadius: 4, bgcolor: "background.paper" }}>
      {myProducts.map((product) => {
        const status = product.productStatus;
        return (
          <Stack key={product._id} direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }} sx={{ p: 2 }}>
            <Stack direction="row" spacing={2} alignItems="center" sx={{ flexGrow: 1, minWidth: 0 }}>
              <Box component="img" src={imageUrl(product.productImages[0])} alt="" sx={{ width: 64, height: 64, objectFit: "cover", borderRadius: 3, flexShrink: 0 }} />
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="subtitle1" noWrap>{product.productName}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {formatPrice(product.productPrice, lang)} · {t("stock")}: {product.productLeftCount} · {product.productViews} {t("views")}
                </Typography>
              </Box>
            </Stack>
            <Stack direction="row" spacing={1} alignItems="center" useFlexGap flexWrap="wrap">
              <Chip size="small" label={t(`status_${status}`)} color={STATUS_COLOR[status] ?? "default"} variant="outlined" />
              {status === ProductStatus.PROCESS && (
                <Button size="small" color="inherit" onClick={() => onStatus(product, ProductStatus.PAUSE)}>{t("pause")}</Button>
              )}
              {status === ProductStatus.PAUSE && (
                <Button size="small" color="inherit" onClick={() => onStatus(product, ProductStatus.PROCESS)}>{t("resume")}</Button>
              )}
              {status !== ProductStatus.BLOCK && (
                <Button size="small" color="inherit" onClick={() => onEdit(product)}>{t("edit")}</Button>
              )}
              <Button size="small" color="error" onClick={() => onStatus(product, ProductStatus.DELETE)}>{t("delete")}</Button>
            </Stack>
          </Stack>
        );
      })}
    </Stack>
  );
}
