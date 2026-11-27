import React from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { useGlobals } from "../../hooks/useGlobals";
import { MemberType } from "../../../lib/enums/member.enum";

export default function SellBanner() {
  const { t, authMember, setAuthOpen } = useGlobals();
  const isSeller = authMember?.memberType === MemberType.SELLER || authMember?.memberType === MemberType.ADMIN;

  return (
    <Box
      component="section"
      sx={{ bgcolor: "secondary.main", color: "secondary.contrastText", borderRadius: 5, px: { xs: 3, md: 6 }, py: { xs: 4, md: 6 } }}
    >
      <Stack direction={{ xs: "column", md: "row" }} spacing={3} justifyContent="space-between" alignItems={{ md: "center" }}>
        <Box sx={{ maxWidth: 560 }}>
          <Typography variant="h2" sx={{ fontSize: { xs: "1.625rem", md: "2rem" } }}>
            {t("sellTitle")}
          </Typography>
          <Typography sx={{ mt: 1.5, opacity: 0.88 }}>{t("sellBody")}</Typography>
        </Box>
        {isSeller ? (
          <Button component={RouterLink} to="/seller" variant="contained" size="large" sx={{ bgcolor: "background.paper", color: "secondary.dark", "&:hover": { bgcolor: "secondary.light" }, flexShrink: 0 }}>
            {t("sellerShop")}
          </Button>
        ) : (
          <Button onClick={() => setAuthOpen("signup")} variant="contained" size="large" sx={{ bgcolor: "background.paper", color: "secondary.dark", "&:hover": { bgcolor: "secondary.light" }, flexShrink: 0 }}>
            {t("startSelling")}
          </Button>
        )}
      </Stack>
    </Box>
  );
}
