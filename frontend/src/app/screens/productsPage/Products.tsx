import React, { ChangeEvent, FormEvent, useEffect, useState } from "react";
import {
  Box,
  Button,
  Chip,
  Container,
  InputAdornment,
  MenuItem,
  Pagination,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { createSelector, Dispatch } from "@reduxjs/toolkit";
import { setProducts } from "./slice";
import { retrieveProducts } from "./selector";
import { Product, ProductInquiry } from "../../../lib/types/product";
import { ProductCollection } from "../../../lib/enums/product.enum";
import { PRODUCTS_LIMIT } from "../../../lib/config";
import ProductService from "../../services/ProductService";
import ProductGrid from "../../components/product/ProductGrid";
import { useGlobals } from "../../hooks/useGlobals";
import { TextKey } from "../../../lib/data/i18n";

/** REDUX SLICE & SELECTOR **/
const actionDispatch = (dispatch: Dispatch) => ({
  setProducts: (data: Product[]) => dispatch(setProducts(data)),
});
const productsRetriever = createSelector(retrieveProducts, (products) => ({ products }));

const ORDERS: [string, TextKey][] = [
  ["createdAt", "newest"],
  ["productViews", "mostViewed"],
  ["productPrice", "priceLow"],
];

export default function Products() {
  const { t } = useGlobals();
  const { setProducts } = actionDispatch(useDispatch());
  const { products } = useSelector(productsRetriever);
  const [params, setParams] = useSearchParams();
  const [loading, setLoading] = useState(true);

  // URL is the single source of truth, so filters survive refresh and share links.
  const collection = params.get("collection") as ProductCollection | null;
  const productSearch: ProductInquiry = {
    page: Math.max(1, Number(params.get("page")) || 1),
    limit: PRODUCTS_LIMIT,
    order: params.get("order") ?? "createdAt",
    productCollection: collection && Object.values(ProductCollection).includes(collection) ? collection : undefined,
    search: params.get("search") ?? "",
  };
  const [searchText, setSearchText] = useState(productSearch.search ?? "");
  const queryKey = params.toString();

  useEffect(() => {
    setLoading(true);
    new ProductService()
      .getProducts(productSearch)
      .then((data) => setProducts(data))
      .catch((err) => console.log(err))
      .finally(() => setLoading(false));
  }, [queryKey]); // eslint-disable-line react-hooks/exhaustive-deps

  /** HANDLERS **/
  const updateParams = (changes: Record<string, string | undefined>) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    if (!("page" in changes)) next.delete("page");
    setParams(next);
  };
  const searchProductHandler = (e: FormEvent) => {
    e.preventDefault();
    updateParams({ search: searchText.trim() || undefined });
  };
  const paginationHandler = (_: ChangeEvent<unknown>, value: number) => {
    updateParams({ page: value > 1 ? String(value) : undefined });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const collectionChips = (bottom: boolean) => {
    const select = (collection?: ProductCollection) => {
      updateParams({ collection });
      if (bottom) window.scrollTo({ top: 0, behavior: "smooth" });
    };
    return (
      <Stack
        direction="row"
        spacing={1}
        useFlexGap
        flexWrap="wrap"
        role="group"
        aria-label={t("collection")}
        sx={bottom ? { mt: 5, pt: 4, borderTop: 1, borderColor: "divider", justifyContent: "center" } : { mb: 4 }}
      >
        <Chip
          label={t("allCollections")}
          color={!productSearch.productCollection ? "primary" : "default"}
          variant={!productSearch.productCollection ? "filled" : "outlined"}
          onClick={() => select(undefined)}
          aria-pressed={!productSearch.productCollection}
        />
        {Object.values(ProductCollection).map((col) => (
          <Chip
            key={col}
            label={t(`col_${col}`)}
            color={productSearch.productCollection === col ? "primary" : "default"}
            variant={productSearch.productCollection === col ? "filled" : "outlined"}
            onClick={() => select(col)}
            aria-pressed={productSearch.productCollection === col}
          />
        ))}
      </Stack>
    );
  };

  // Backend returns a page without a total: another page exists if this one is full.
  const pageCount = products.length === PRODUCTS_LIMIT ? productSearch.page + 1 : productSearch.page;

  return (
    <Container sx={{ py: { xs: 4, md: 6 } }}>
      <Typography variant="h1" sx={{ fontSize: { xs: "2rem", md: "2.5rem" }, mb: 3 }}>
        {t("results")}
      </Typography>

      <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ mb: 2.5 }}>
        <Stack component="form" direction="row" spacing={1} onSubmit={searchProductHandler} role="search" sx={{ flexGrow: 1 }}>
          <TextField
            fullWidth
            size="small"
            type="search"
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              if (!e.target.value && productSearch.search) updateParams({ search: undefined });
            }}
            placeholder={t("searchPlaceholder")}
            slotProps={{
              htmlInput: { "aria-label": t("search"), maxLength: 60 },
              input: { startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> },
            }}
          />
          <Button type="submit" variant="contained">{t("search")}</Button>
        </Stack>
        <TextField
          select
          size="small"
          label={t("sort")}
          value={productSearch.order}
          onChange={(e) => updateParams({ order: e.target.value === "createdAt" ? undefined : e.target.value })}
          sx={{ minWidth: 200 }}
        >
          {ORDERS.map(([value, key]) => (
            <MenuItem key={value} value={value}>{t(key)}</MenuItem>
          ))}
        </TextField>
      </Stack>

      {collectionChips(false)}

      <ProductGrid products={products} loading={loading} emptyText={t("noFlowers")} skeletons={8} />

      {pageCount > 1 && (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 5 }}>
          <Pagination count={pageCount} page={productSearch.page} onChange={paginationHandler} color="primary" shape="rounded" />
        </Box>
      )}

      {/* Same filter under the list, so a long scroll doesn't mean scrolling back up. */}
      {!loading && products.length > 0 && collectionChips(true)}
    </Container>
  );
}
