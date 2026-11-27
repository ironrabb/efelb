import React from "react";
import { Box } from "@mui/material";
import { useSelector } from "react-redux";
import { createSelector } from "@reduxjs/toolkit";
import { retrieveNewProducts } from "./selector";
import { useGlobals } from "../../hooks/useGlobals";
import ProductGrid from "../../components/product/ProductGrid";
import SectionHeader from "./SectionHeader";

/** REDUX SELECTOR **/
const newProductsRetriever = createSelector(retrieveNewProducts, (newProducts) => ({ newProducts }));

export default function NewFlowers(props: { loading: boolean }) {
  const { t } = useGlobals();
  const { newProducts } = useSelector(newProductsRetriever);
  if (!props.loading && !newProducts.length) return null;

  return (
    <Box component="section">
      <SectionHeader title={t("newArrivals")} linkText={t("seeAll")} to="/products" />
      <ProductGrid products={newProducts} loading={props.loading} emptyText={t("noFlowers")} />
    </Box>
  );
}
