import React, { useEffect, useState } from "react";
import { Avatar, Box, Chip, Container, Stack, Tab, Tabs, Typography } from "@mui/material";
import { Navigate } from "react-router-dom";
import { useGlobals } from "../../hooks/useGlobals";
import { Product } from "../../../lib/types/product";
import { MemberType } from "../../../lib/enums/member.enum";
import { imageUrl } from "../../../lib/config";
import ProductService from "../../services/ProductService";
import ProductGrid from "../../components/product/ProductGrid";
import { Settings } from "./Settings";

export default function UserPage() {
  const { authMember, favoriteIds, t } = useGlobals();
  const [tab, setTab] = useState<"favorites" | "settings">("favorites");
  const [favorites, setFavorites] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Refetch when a favorite is toggled anywhere on the page.
  useEffect(() => {
    if (!authMember) return;
    new ProductService()
      .getFavorites()
      .then(setFavorites)
      .catch((err) => console.log(err))
      .finally(() => setLoading(false));
  }, [authMember, favoriteIds.length]);

  if (!authMember) return <Navigate to="/" replace />;

  const typeLabel =
    authMember.memberType === MemberType.USER ? t("buyer") : t("sellerAccount");

  return (
    <Container sx={{ py: { xs: 4, md: 6 } }}>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "280px 1fr" }, gap: { xs: 4, md: 6 }, alignItems: "start" }}>
        <Stack spacing={1.5} alignItems={{ xs: "center", md: "flex-start" }} textAlign={{ xs: "center", md: "left" }}
          sx={{ p: 3, border: 1, borderColor: "divider", borderRadius: 4, bgcolor: "background.paper" }}>
          <Avatar
            src={authMember.memberImage ? imageUrl(authMember.memberImage) : undefined}
            alt={authMember.memberNick}
            sx={{ width: 96, height: 96, bgcolor: "secondary.main", fontSize: 36 }}
          >
            {authMember.memberNick[0]?.toUpperCase()}
          </Avatar>
          <Typography variant="h3" component="h1">{authMember.memberNick}</Typography>
          <Chip label={typeLabel} size="small" color="secondary" variant="outlined" />
          <Typography variant="body2" color="text.secondary">{authMember.memberPhone}</Typography>
          {authMember.memberAddress && (
            <Typography variant="body2" color="text.secondary">{authMember.memberAddress}</Typography>
          )}
          {authMember.memberDesc && <Typography variant="body2">{authMember.memberDesc}</Typography>}
        </Stack>

        <Box sx={{ minWidth: 0 }}>
          <Tabs value={tab} onChange={(_, value) => setTab(value)} sx={{ mb: 3, borderBottom: 1, borderColor: "divider" }}>
            <Tab value="favorites" label={`${t("favorites")} (${favorites.length})`} />
            <Tab value="settings" label={t("settings")} />
          </Tabs>
          {tab === "favorites" ? (
            <ProductGrid products={favorites} loading={loading} emptyText={t("noFavorites")} skeletons={3} />
          ) : (
            <Settings />
          )}
        </Box>
      </Box>
    </Container>
  );
}
