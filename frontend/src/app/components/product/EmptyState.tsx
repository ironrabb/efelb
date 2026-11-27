import React from "react";
import { Box, Typography } from "@mui/material";
import { cardShadow } from "../../MaterialTheme";

/** Empty list: a framed, softly blurred bouquet photo with the message on top. */
export default function EmptyState(props: { text: string }) {
  return (
    <Box
      sx={{
        p: { xs: 1, md: 1.5 },
        bgcolor: "background.paper",
        border: 1,
        borderColor: "divider",
        borderRadius: 5,
        boxShadow: cardShadow,
      }}
    >
      <Box
        sx={{
          position: "relative",
          overflow: "hidden",
          borderRadius: 4,
          minHeight: { xs: 260, md: 360 },
          display: "grid",
          placeItems: "center",
          bgcolor: "divider",
        }}
      >
        <Box
          component="img"
          src="/img/col-bouquet.jpg"
          alt=""
          loading="lazy"
          sx={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "blur(4px) saturate(1.1)",
            transform: "scale(1.08)", // hides the soft edges blur leaves at the border
          }}
        />
        <Box sx={{ position: "absolute", inset: 0, bgcolor: "rgba(31, 26, 23, 0.42)" }} />
        <Typography
          variant="h2"
          component="p"
          sx={{
            position: "relative",
            px: 3,
            color: "common.white",
            textAlign: "center",
            fontSize: { xs: "1.5rem", md: "2.25rem" },
            textShadow: "0 2px 16px rgba(0, 0, 0, 0.35)",
          }}
        >
          {props.text}
        </Typography>
      </Box>
    </Box>
  );
}
