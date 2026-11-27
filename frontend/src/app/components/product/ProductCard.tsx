import React from "react";
import { Box, Card, CardActionArea, IconButton, Stack, Tooltip, Typography } from "@mui/material";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import { Link as RouterLink } from "react-router-dom";
import { Product } from "../../../lib/types/product";
import { formatPrice, imageUrl } from "../../../lib/config";
import { useGlobals } from "../../hooks/useGlobals";
import { useFavorite } from "../../hooks/useFavorite";
import { cardShadow } from "../../MaterialTheme";
import useBasket, { toCartItem } from "../../hooks/useBasket";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard(props: ProductCardProps) {
  const { product } = props;
  const { t, lang } = useGlobals();
  const { favoriteIds, toggleFavorite } = useFavorite();
  const isFavorite = favoriteIds.includes(product._id);
  const soldOut = product.productLeftCount <= 0;
  const { cartItems, onAdd } = useBasket();
  const inBasket = cartItems.find((item) => item._id === product._id)?.quantity ?? 0;
  const canAdd = !soldOut && inBasket < product.productLeftCount;

  return (
    <Card
      sx={{
        position: "relative",
        height: "100%",
        "&:hover": { boxShadow: cardShadow, transform: "translateY(-2px)" },
      }}
    >
      <CardActionArea
        component={RouterLink}
        to={`/products/${product._id}`}
        sx={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "stretch" }}
      >
        <Box sx={{ aspectRatio: "4 / 5", bgcolor: "background.default", overflow: "hidden" }}>
          <Box
            component="img"
            src={imageUrl(product.productImages[0])}
            alt={product.productName}
            loading="lazy"
            sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block", opacity: soldOut ? 0.6 : 1 }}
          />
        </Box>
        <Stack spacing={0.5} sx={{ p: 2, flexGrow: 1 }}>
          <Typography variant="overline" color="secondary.main">
            {t(`col_${product.productCollection}`)}
          </Typography>
          <Typography variant="h6" component="h3" noWrap title={product.productName}>
            {product.productName}
          </Typography>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ pt: 0.5 }}>
            <Typography fontWeight={700}>{formatPrice(product.productPrice, lang)}</Typography>
            <Stack direction="row" spacing={0.5} alignItems="center" color="text.secondary">
              <VisibilityOutlinedIcon sx={{ fontSize: 16 }} aria-hidden />
              <Typography variant="body2">{product.productViews}</Typography>
            </Stack>
          </Stack>
          <Typography variant="body2" color={soldOut ? "error.main" : "text.secondary"}>
            {soldOut ? t("outOfStock") : product.memberData?.memberNick}
          </Typography>
        </Stack>
      </CardActionArea>
      <Tooltip title={isFavorite ? t("removeFavorite") : t("addFavorite")}>
        <IconButton
          aria-label={isFavorite ? t("removeFavorite") : t("addFavorite")}
          aria-pressed={isFavorite}
          onClick={() => toggleFavorite(product._id)}
          sx={{
            position: "absolute",
            top: 10,
            right: 10,
            bgcolor: "rgba(255,255,255,0.92)",
            "&:hover": { bgcolor: "background.paper" },
          }}
        >
          {isFavorite ? <FavoriteIcon color="primary" /> : <FavoriteBorderIcon />}
        </IconButton>
      </Tooltip>
      {!soldOut && (
        <Tooltip title={t("addToBasket")}>
          <span style={{ position: "absolute", top: 58, right: 10 }}>
            <IconButton
              aria-label={`${t("addToBasket")}: ${product.productName}`}
              onClick={() => onAdd(toCartItem(product))}
              disabled={!canAdd}
              sx={{
                bgcolor: "primary.main",
                color: "primary.contrastText",
                "&:hover": { bgcolor: "primary.dark" },
                "&.Mui-disabled": { bgcolor: "rgba(255,255,255,0.92)" },
              }}
            >
              <AddShoppingCartIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
      )}
    </Card>
  );
}
