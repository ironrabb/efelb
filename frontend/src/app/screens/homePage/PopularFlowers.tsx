import React from "react";
import { Box } from "@mui/material";
import { useSelector } from "react-redux";
import { createSelector } from "@reduxjs/toolkit";
import { retrievePopularProducts } from "./selector";
import { useGlobals } from "../../hooks/useGlobals";
import ProductGrid from "../../components/product/ProductGrid";
import SectionHeader from "./SectionHeader";

/** REDUX SELECTOR **/
const popularProductsRetriever = createSelector(
  retrievePopularProducts,
  (popularProducts) => ({ popularProducts }),
);

export default function PopularFlowers(props: { loading: boolean }) {
  const { t } = useGlobals();
  const { popularProducts } = useSelector(popularProductsRetriever);
  if (!props.loading && !popularProducts.length) return null;

  return (
    <Box component="section">
      <SectionHeader title={t("popular")} linkText={t("seeAll")} to="/products?order=productViews" />
      <ProductGrid products={popularProducts} loading={props.loading} emptyText={t("noFlowers")} />
    </Box>
  );
}
