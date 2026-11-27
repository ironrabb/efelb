import React, { FormEvent, useState } from "react";
import { Box, Button, Container, InputAdornment, Stack, TextField, Typography } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useGlobals } from "../../hooks/useGlobals";

const HERO_PHOTOS = ["/img/hero-bouquet.jpg", "/img/hero-tulips.jpg", "/img/hero-shop.jpg"];

export default function Hero() {
  const { t } = useGlobals();
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState("");

  /** HANDLERS **/
  const searchHandler = (e: FormEvent) => {
    e.preventDefault();
    const query = searchText.trim();
    navigate(query ? `/products?search=${encodeURIComponent(query)}` : "/products");
  };

  return (
    <Box component="section" sx={{ borderBottom: 1, borderColor: "divider" }}>
      <Container>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1.05fr" },
            gap: { xs: 5, md: 8 },
            alignItems: "center",
            py: { xs: 5, md: 9 },
          }}
        >
          <Stack spacing={3}>
            <Typography variant="overline" color="primary">
              {t("heroEyebrow")}
            </Typography>
            <Typography variant="h1" sx={{ fontSize: { xs: "2.25rem", md: "3.25rem" }, maxWidth: 560 }}>
              {t("heroTitle")}
            </Typography>
            <Typography color="text.secondary" sx={{ maxWidth: 500, fontSize: "1.0625rem" }}>
              {t("heroBody")}
            </Typography>
            <Stack component="form" direction={{ xs: "column", sm: "row" }} spacing={1.5} onSubmit={searchHandler} role="search" sx={{ maxWidth: 520 }}>
              <TextField
                fullWidth
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder={t("searchPlaceholder")}
                slotProps={{
                  htmlInput: { "aria-label": t("search"), maxLength: 60 },
                  input: { startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> },
                }}
              />
              <Button type="submit" variant="contained" size="large" sx={{ flexShrink: 0 }}>
                {t("search")}
              </Button>
            </Stack>
            <Box>
              <Button component={RouterLink} to="/products" endIcon={<ArrowForwardIcon />} sx={{ ml: -1.5 }}>
                {t("browseAll")}
              </Button>
            </Box>
          </Stack>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "1.35fr 1fr",
              gridTemplateRows: "1fr 1fr",
              gap: { xs: 1.25, md: 2 },
              aspectRatio: "6 / 5",
            }}
          >
            {HERO_PHOTOS.map((src, i) => (
              <Box
                key={src}
                component="img"
                src={src}
                alt=""
                sx={{
                  gridRow: i === 0 ? "span 2" : undefined,
                  width: "100%",
                  height: "100%",
                  minHeight: 0,
                  objectFit: "cover",
                  borderRadius: 5,
                  bgcolor: "divider",
                  display: "block",
                }}
              />
            ))}
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
