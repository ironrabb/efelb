import React, { useEffect, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Container,
  Divider,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import useBasket, { toCartItem } from "../../hooks/useBasket";
import { Link as RouterLink, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { createSelector, Dispatch } from "@reduxjs/toolkit";
import { setChosenProduct } from "./slice";
import { retrieveChosenProduct } from "./selector";
import { Product } from "../../../lib/types/product";
import { formatPrice, imageUrl } from "../../../lib/config";
import ProductService from "../../services/ProductService";
import { useGlobals } from "../../hooks/useGlobals";
import { useFavorite } from "../../hooks/useFavorite";

/** REDUX SLICE & SELECTOR **/
const actionDispatch = (dispatch: Dispatch) => ({
  setChosenProduct: (data: Product | null) => dispatch(setChosenProduct(data)),
});
const chosenProductRetriever = createSelector(retrieveChosenProduct, (chosenProduct) => ({ chosenProduct }));

export default function ChosenProduct() {
  const { productId } = useParams<{ productId: string }>();
  const { t, lang } = useGlobals();
  const { favoriteIds, toggleFavorite } = useFavorite();
  const { cartItems, onAdd } = useBasket();
  const { setChosenProduct } = actionDispatch(useDispatch());
  const { chosenProduct } = useSelector(chosenProductRetriever);
  const [activeImage, setActiveImage] = useState(0);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!productId) return;
    setChosenProduct(null);
    setNotFound(false);
    setActiveImage(0);
    new ProductService()
      .getProduct(productId)
      .then((data) => setChosenProduct(data))
      .catch(() => setNotFound(true));
  }, [productId]); // eslint-disable-line react-hooks/exhaustive-deps

  const backLink = (
    <Button component={RouterLink} to="/products" startIcon={<ArrowBackIcon />} sx={{ mb: 3, ml: -1 }}>
      {t("back")}
    </Button>
  );

  if (notFound)
    return (
      <Container sx={{ py: 8 }}>
        {backLink}
        <Typography variant="h2">{t("notFound")}</Typography>
      </Container>
    );

  if (!chosenProduct || chosenProduct._id !== productId)
    return (
      <Container sx={{ py: { xs: 4, md: 6 } }} aria-busy="true">
        {backLink}
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1.1fr 1fr" }, gap: 6 }}>
          <Skeleton variant="rounded" sx={{ aspectRatio: "4 / 5", height: "auto", borderRadius: 5 }} />
          <Box>
            <Skeleton width="30%" />
            <Skeleton height={56} width="80%" />
            <Skeleton width="40%" height={40} />
            <Skeleton variant="rounded" height={120} sx={{ mt: 3 }} />
          </Box>
        </Box>
      </Container>
    );

  const product = chosenProduct;
  const seller = product.memberData;
  const isFavorite = favoriteIds.includes(product._id);
  const soldOut = product.productLeftCount <= 0;
  const inBasket = cartItems.find((item) => item._id === product._id)?.quantity ?? 0;

  return (
    <Container sx={{ py: { xs: 4, md: 6 } }}>
      {backLink}
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1.1fr 1fr" }, gap: { xs: 4, md: 7 }, alignItems: "start" }}>
        {/* GALLERY */}
        <Stack spacing={1.5}>
          <Box sx={{ aspectRatio: "4 / 5", borderRadius: 5, overflow: "hidden", bgcolor: "background.default" }}>
            <Box
              component="img"
              src={imageUrl(product.productImages[activeImage])}
              alt={product.productName}
              sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          </Box>
          {product.productImages.length > 1 && (
            <Stack direction="row" spacing={1.25} role="group" aria-label={t("images")}>
              {product.productImages.map((path, index) => (
                <Box
                  key={path}
                  component="button"
                  type="button"
                  onClick={() => setActiveImage(index)}
                  aria-label={`${product.productName} ${index + 1}`}
                  aria-pressed={index === activeImage}
                  sx={{
                    p: 0,
                    width: 72,
                    height: 72,
                    borderRadius: 3,
                    overflow: "hidden",
                    cursor: "pointer",
                    border: 2,
                    borderColor: index === activeImage ? "primary.main" : "transparent",
                    bgcolor: "transparent",
                    "&:focus-visible": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: 2 },
                  }}
                >
                  <Box component="img" src={imageUrl(path)} alt="" sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                </Box>
              ))}
            </Stack>
          )}
        </Stack>

        {/* DETAILS */}
        <Stack spacing={2.5} sx={{ position: { md: "sticky" }, top: { md: 96 } }}>
          <Stack direction="row" spacing={1}>
            <Chip label={t(`col_${product.productCollection}`)} color="secondary" variant="outlined" />
            <Chip label={`${t("size")}: ${t(`size_${product.productSize}`)}`} variant="outlined" />
          </Stack>
          <Typography variant="h1" sx={{ fontSize: { xs: "2rem", md: "2.5rem" } }}>
            {product.productName}
          </Typography>
          <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap" useFlexGap>
            <Typography variant="h3" component="p" sx={{ fontFamily: "inherit", fontWeight: 700 }}>
              {formatPrice(product.productPrice, lang)}
            </Typography>
            <Typography color={soldOut ? "error.main" : "success.main"} fontWeight={600}>
              {soldOut ? t("outOfStock") : `${product.productLeftCount} ${t("inStock")}`}
            </Typography>
            <Stack direction="row" spacing={0.5} alignItems="center" color="text.secondary">
              <VisibilityOutlinedIcon sx={{ fontSize: 18 }} aria-hidden />
              <Typography variant="body2">{product.productViews} {t("views")}</Typography>
            </Stack>
          </Stack>

          <Button
            variant="contained"
            size="large"
            startIcon={<AddShoppingCartIcon />}
            onClick={() => onAdd(toCartItem(product))}
            disabled={soldOut || inBasket >= product.productLeftCount}
          >
            {t("addToBasket")}{inBasket > 0 ? ` (${inBasket})` : ""}
          </Button>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
            <Button
              variant="outlined"
              size="large"
              color="inherit"
              startIcon={<PhoneOutlinedIcon />}
              href={seller ? `tel:${seller.memberPhone}` : undefined}
              disabled={!seller}
              sx={{ flexGrow: 1, borderColor: "divider" }}
            >
              {t("contactSeller")}
            </Button>
            <Button
              variant="outlined"
              size="large"
              color="inherit"
              onClick={() => toggleFavorite(product._id)}
              aria-pressed={isFavorite}
              startIcon={isFavorite ? <FavoriteIcon color="primary" /> : <FavoriteBorderIcon />}
              sx={{ flexGrow: 1, borderColor: "divider" }}
            >
              {isFavorite ? t("removeFavorite") : t("addFavorite")}
            </Button>
          </Stack>

          {product.productDesc && (
            <Box>
              <Typography variant="h5" component="h2" sx={{ mb: 1 }}>{t("description")}</Typography>
              <Typography color="text.secondary" sx={{ whiteSpace: "pre-line" }}>{product.productDesc}</Typography>
            </Box>
          )}

          {seller && (
            <>
              <Divider />
              <Stack direction="row" spacing={2} alignItems="center">
                <Avatar
                  src={seller.memberImage ? imageUrl(seller.memberImage) : undefined}
                  alt={seller.memberNick}
                  sx={{ width: 52, height: 52, bgcolor: "secondary.main" }}
                >
                  {seller.memberNick[0]?.toUpperCase()}
                </Avatar>
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="overline" color="text.secondary">{t("seller")}</Typography>
                  <Typography variant="subtitle1">{seller.memberNick}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {[seller.memberAddress, seller.memberPhone].filter(Boolean).join(" · ")}
                  </Typography>
                </Box>
              </Stack>
            </>
          )}
        </Stack>
      </Box>
    </Container>
  );
}
