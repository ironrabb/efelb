import React from "react";
import { Box, Container, Link, Stack, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { useGlobals } from "../../hooks/useGlobals";

export default function Footer() {
  const { t } = useGlobals();

  return (
    <Box component="footer" sx={{ borderTop: 1, borderColor: "divider", mt: 10, py: 5, bgcolor: "background.paper" }}>
      <Container>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={3} justifyContent="space-between">
          <Box>
            <Stack direction="row" spacing={1} alignItems="center">
              <Box component="img" src="/favicon.svg" alt="" sx={{ width: 30, height: 30 }} />
              <Typography variant="h4" component="p">{t("brand")}</Typography>
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {t("footerNote")}
            </Typography>
          </Box>
          <Stack direction="row" spacing={3} component="nav">
            <Link component={RouterLink} to="/products" color="text.secondary" underline="hover">{t("flowers")}</Link>
            <Link component={RouterLink} to="/help" color="text.secondary" underline="hover">{t("help")}</Link>
          </Stack>
        </Stack>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 4 }}>
          © {new Date().getFullYear()} {t("brand")}
        </Typography>
      </Container>
    </Box>
  );
}
