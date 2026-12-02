import React from "react";
import { Box, Container, Stack, Typography } from "@mui/material";
import { useGlobals } from "../../hooks/useGlobals";
import { PillSearch } from "../../components/headers/Navbar";
import { HEADING_SAGE } from "../../MaterialTheme";

/** Thin outline flowers drawn for the background (decorative only). */
function LineFlowers(props: { sx?: object }) {
  const flower = (x: number, y: number, r: number) => (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy={-r} rx={r * 0.55} ry={r} transform={`rotate(${a})`} />
      ))}
      <circle r={r * 0.22} />
    </g>
  );
  return (
    <Box
      component="svg"
      viewBox="0 0 360 320"
      aria-hidden
      sx={{ position: "absolute", pointerEvents: "none", fill: "none", stroke: "#cdc3b1", strokeWidth: 1.1, ...props.sx }}
    >
      <path d="M95 140 C 110 210, 90 260, 60 318 M95 200 C 130 190, 150 205, 160 230 C 130 232, 110 222, 95 200" />
      <path d="M230 175 C 240 230, 230 270, 215 318 M232 235 C 205 228, 190 238, 182 258 C 205 262, 222 254, 232 235" />
      {flower(95, 120, 26)}
      {flower(232, 152, 22)}
      {flower(170, 60, 15)}
    </Box>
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
        minHeight: { md: "min(calc(100vh - 80px), 760px)" },
        display: "flex",
        flexDirection: { xs: "column", md: "row" }, // phones: text first, photo below
        alignItems: { md: "center" },
        // soft window light from the left + shadow falling on the wall at the top right
        background:
          "radial-gradient(ellipse 60% 70% at 88% 8%, rgba(120,104,78,0.16), transparent 60%)," +
          "linear-gradient(112deg, rgba(255,255,255,0.65) 0%, rgba(255,255,255,0) 42%)," +
          "#efe9de",
      }}
    >
      {/* Photo: flipped so the vase stands on the right; white background melts into the cream (multiply). */}
      <Box
        component="img"
        src="/img/hero-vase.jpg"
        alt=""
        sx={{
          position: { xs: "relative", md: "absolute" },
          right: 0,
          bottom: 0,
          order: 2,
          width: { xs: "100%", md: "62%" },
          height: { xs: 320, md: "100%" },
          objectFit: "cover",
          objectPosition: "22% 72%",
          transform: "scaleX(-1)",
          filter: "brightness(1.07)", // photo backdrop → near white, so multiply turns it into the cream
          mixBlendMode: "multiply",
          // the mask flips with the image: "to right" here fades the visible LEFT edge
          maskImage: { md: "linear-gradient(to right, #000 55%, transparent 100%)" },
          WebkitMaskImage: { md: "linear-gradient(to right, #000 55%, transparent 100%)" },
        }}
      />
      <LineFlowers sx={{ left: { xs: -40, md: 0 }, bottom: { xs: -40, md: -70 }, width: { xs: 240, md: 360 }, opacity: 0.8 }} />
      <LineFlowers sx={{ right: -60, bottom: -90, width: 220, opacity: 0.5, display: { xs: "none", md: "block" } }} />

      <Container sx={{ position: "relative", py: { xs: 7, md: 10 } }}>
        <Stack spacing={3.5} sx={{ maxWidth: 560 }}>
          <Typography
            variant="h1"
            sx={{ color: HEADING_SAGE, fontSize: { xs: "3rem", sm: "3.75rem", md: "5rem" }, lineHeight: 1 }}
          >
            {t("heroTitle")}
            <br />
            {t("heroTitle2")}
          </Typography>
          <Typography sx={{ color: "text.primary", fontSize: 16, maxWidth: 420, lineHeight: 1.6 }}>
            {t("heroBody")}
          </Typography>
          <PillSearch placeholder={t("heroCta")} label={t("search")} width={{ xs: "100%", sm: 320 }} />
        </Stack>
      </Container>
    </Box>
  );
}
