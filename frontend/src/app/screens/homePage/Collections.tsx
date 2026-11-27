import React from "react";
import { Box, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { useGlobals } from "../../hooks/useGlobals";
import { ProductCollection } from "../../../lib/enums/product.enum";

const COLLECTIONS: [ProductCollection, string][] = [
  [ProductCollection.BOUQUET, "/img/col-bouquet.jpg"],
  [ProductCollection.ROSE, "/img/col-rose.jpg"],
  [ProductCollection.TULIP, "/img/col-tulip.jpg"],
  [ProductCollection.PEONY, "/img/col-peony.jpg"],
  [ProductCollection.ORCHID, "/img/col-orchid.jpg"],
  [ProductCollection.PLANT, "/img/col-plant.jpg"],
];

export default function Collections() {
  const { t } = useGlobals();

  return (
    <Box component="section">
      <Typography variant="h2" sx={{ fontSize: { xs: "1.625rem", md: "2rem" }, mb: 3 }}>
        {t("shopByCollection")}
      </Typography>
      <Box
        sx={{
          display: "grid",
          gap: { xs: 1.5, md: 2.5 },
          gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", sm: "repeat(3, minmax(0, 1fr))", lg: "repeat(6, minmax(0, 1fr))" },
        }}
      >
        {COLLECTIONS.map(([col, src]) => (
          <Box
            key={col}
            component={RouterLink}
            to={`/products?collection=${col}`}
            sx={{
              position: "relative",
              display: "block",
              aspectRatio: "4 / 5",
              borderRadius: 4,
              overflow: "hidden",
              color: "common.white",
              textDecoration: "none",
              bgcolor: "divider",
              "& img": { transition: "transform 300ms ease" },
              "&:hover img": { transform: "scale(1.04)" },
              "&:focus-visible": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: 3 },
            }}
          >
            <Box component="img" src={src} alt="" loading="lazy" sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "flex-end",
                p: 2,
                background: "linear-gradient(to top, rgba(31,26,23,0.62), rgba(31,26,23,0) 55%)",
              }}
            >
              <Typography variant="h5" component="span" sx={{ fontWeight: 600 }}>
                {t(`col_${col}`)}
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
