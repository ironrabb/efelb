import React from "react";
import { Box, Skeleton } from "@mui/material";
import { Product } from "../../../lib/types/product";
import ProductCard from "./ProductCard";
import EmptyState from "./EmptyState";

interface ProductGridProps {
  products: Product[];
  loading?: boolean;
  emptyText: string;
  skeletons?: number;
}

export default function ProductGrid(props: ProductGridProps) {
  const { products, loading, emptyText, skeletons = 4 } = props;

  const grid = {
    display: "grid",
    gap: { xs: 2, md: 3 },
    gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", md: "repeat(3, minmax(0, 1fr))", lg: "repeat(4, minmax(0, 1fr))" },
  };

  if (loading)
    return (
      <Box sx={grid} aria-busy="true">
        {Array.from({ length: skeletons }).map((_, i) => (
          <Box key={i}>
            <Skeleton variant="rounded" sx={{ aspectRatio: "4 / 5", height: "auto", borderRadius: 4 }} />
            <Skeleton width="60%" sx={{ mt: 1.5 }} />
            <Skeleton width="40%" />
          </Box>
        ))}
      </Box>
    );

  if (!products.length) return <EmptyState text={emptyText} />;

  return (
    <Box sx={grid}>
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </Box>
  );
}
