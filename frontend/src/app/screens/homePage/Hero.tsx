import React from "react";
import { Box, Button, Container, Stack, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { useGlobals } from "../../hooks/useGlobals";
import { script } from "../../MaterialTheme/typography";

/** "Give *flowers*" → the starred word in the handwritten accent font. */
function withScript(text: string) {
  return text.split("*").map((part, i) =>
    i % 2 ? (
      <Box key={i} component="span" sx={{ fontFamily: script, fontSize: "1.3em", lineHeight: 0.8 }}>
        {part}
      </Box>
    ) : (
      part
    ),
  );
}

export default function Hero() {
  const { t } = useGlobals();

  return (
    <Box
      component="section"
      sx={{
        position: "relative",
        overflow: "hidden",
        minHeight: { xs: 520, md: "min(calc(100vh - 80px), 640px)" },
        display: "flex",
        alignItems: "center",
        // full-bleed photo, darkened on the left so the text reads, fading into the page at the bottom
        backgroundImage: {
          // phones: the text spans the whole photo, so darken all of it
          xs: "linear-gradient(180deg, rgba(38,50,40,0.6) 0%, rgba(38,50,40,0.7) 70%, #34453a 100%), url(/img/hero-bouquet.jpg)",
          md:
            "linear-gradient(90deg, rgba(38,50,40,0.85) 0%, rgba(38,50,40,0.5) 45%, rgba(38,50,40,0.05) 75%)," +
            "linear-gradient(180deg, transparent 70%, #34453a 100%)," +
            "url(/img/hero-bouquet.jpg)",
        },
        backgroundSize: "cover",
        backgroundPosition: { xs: "62% 40%", md: "50% 42%" },
      }}
    >
      <Container sx={{ position: "relative", py: { xs: 8, md: 10 } }}>
        <Stack spacing={3.5} sx={{ maxWidth: 560 }}>
          <Typography variant="h1" sx={{ fontSize: { xs: "2.25rem", sm: "2.75rem", md: "3.4rem" }, color: "#fff" }}>
            {withScript(t("heroTitle"))}
            <br />
            {withScript(t("heroTitle2"))}
          </Typography>
          <Typography sx={{ color: "rgba(255,255,255,0.88)", maxWidth: 420 }}>{t("heroBody")}</Typography>
          <Box>
            <Button component={RouterLink} to="/products" variant="contained" size="large" sx={{ px: 4, py: 1.5 }}>
              {t("heroCta")}
            </Button>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}
