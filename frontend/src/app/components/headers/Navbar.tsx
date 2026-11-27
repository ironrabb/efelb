import React, { useState } from "react";
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Container,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Toolbar,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import { Link as RouterLink, NavLink, useNavigate } from "react-router-dom";
import { useGlobals } from "../../hooks/useGlobals";
import { MemberType } from "../../../lib/enums/member.enum";
import { imageUrl } from "../../../lib/config";
import { Language, TextKey } from "../../../lib/data/i18n";
import MemberService from "../../services/MemberService";
import { sweetErrorHandling, sweetTopSuccessAlert } from "../../../lib/sweetAlert";
import Basket from "./Basket";

export default function Navbar() {
  const { authMember, setAuthMember, t, lang, setLang, setAuthOpen } = useGlobals();
  const navigate = useNavigate();
  const [userAnchor, setUserAnchor] = useState<HTMLElement | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

  const isSeller =
    authMember?.memberType === MemberType.SELLER ||
    authMember?.memberType === MemberType.ADMIN;
  const links: [string, TextKey][] = [
    ["/", "home"],
    ["/products", "flowers"],
    ...(authMember ? ([["/orders", "orders"]] as [string, TextKey][]) : []),
    ...(isSeller ? ([["/seller", "sellerShop"]] as [string, TextKey][]) : []),
    ["/help", "help"],
  ];

  /** HANDLERS **/
  const handleLogoutRequest = async () => {
    setUserAnchor(null);
    try {
      await new MemberService().logout();
      setAuthMember(null);
      await sweetTopSuccessAlert(t("loggedOut"), 900);
      navigate("/");
    } catch (err) {
      setAuthMember(null);
      sweetErrorHandling(err);
    }
  };

  return (
    <AppBar
      position="sticky"
      color="inherit"
      elevation={0}
      sx={{ borderBottom: 1, borderColor: "divider", bgcolor: "rgba(250,246,242,0.92)", backdropFilter: "blur(8px)" }}
    >
      <Container>
        <Toolbar disableGutters sx={{ gap: { xs: 1, sm: 2 }, minHeight: { xs: 64, md: 72 } }}>
          <Box
            component={RouterLink}
            to="/"
            sx={{ display: "flex", alignItems: "center", gap: 1, color: "text.primary", textDecoration: "none", mr: { xs: 0, md: 2 } }}
          >
            <Box component="img" src="/favicon.svg" alt="" sx={{ width: 36, height: 36 }} />
            <Box component="span" sx={{ fontFamily: "Fraunces, serif", fontWeight: 600, fontSize: { xs: 18, sm: 20 }, whiteSpace: "nowrap" }}>
              {t("brand")}
            </Box>
          </Box>

          <Stack direction="row" spacing={0.5} alignItems="center" component="nav" sx={{ display: { xs: "none", md: "flex" }, flexGrow: 1 }}>
            {links.map(([to, key]) => (
              <Button
                key={to}
                component={NavLink}
                to={to}
                end={to === "/"}
                color="inherit"
                sx={{ color: "text.secondary", "&.active": { color: "text.primary", bgcolor: "rgba(31,26,23,0.06)" } }}
              >
                {t(key)}
              </Button>
            ))}
            <Basket sx={{ ml: 1 }} />
          </Stack>
          <Box sx={{ flexGrow: { xs: 1, md: 0 } }} />

          <ToggleButtonGroup
            size="small"
            exclusive
            value={lang}
            onChange={(_, value: Language | null) => value && setLang(value)}
            aria-label="Language"
            sx={{ "& .MuiToggleButton-root": { px: 1.25, py: 0.25, borderRadius: 999, textTransform: "none" } }}
          >
            <ToggleButton value="en">EN</ToggleButton>
            <ToggleButton value="ko" aria-label="한국어">
              <Box component="span" sx={{ display: { xs: "inline", sm: "none" } }}>KO</Box>
              <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>한국어</Box>
            </ToggleButton>
          </ToggleButtonGroup>

          {/* Phones: nav links live in the hamburger menu, basket stays in the bar. */}
          <Basket sx={{ display: { xs: "inline-flex", md: "none" } }} />

          {authMember ? (
            <IconButton
              onClick={(e) => setUserAnchor(e.currentTarget)}
              aria-label={t("myPage")}
              sx={{ p: 0.25, display: { xs: "none", sm: "inline-flex" } }}
            >
              <Avatar
                src={authMember.memberImage ? imageUrl(authMember.memberImage) : undefined}
                alt={authMember.memberNick}
                sx={{ width: 36, height: 36, bgcolor: "secondary.main" }}
              >
                {authMember.memberNick[0]?.toUpperCase()}
              </Avatar>
            </IconButton>
          ) : (
            <Stack direction="row" spacing={1} sx={{ display: { xs: "none", sm: "flex" } }}>
              <Button color="inherit" onClick={() => setAuthOpen("login")}>
                {t("login")}
              </Button>
              <Button variant="contained" onClick={() => setAuthOpen("signup")}>
                {t("signup")}
              </Button>
            </Stack>
          )}

          <IconButton
            aria-label={t("menu")}
            onClick={(e) => setMenuAnchor(e.currentTarget)}
            sx={{ display: { xs: "inline-flex", md: "none" } }}
          >
            <MenuIcon />
          </IconButton>
        </Toolbar>
      </Container>

      <Menu anchorEl={userAnchor} open={Boolean(userAnchor)} onClose={() => setUserAnchor(null)}>
        <MenuItem component={RouterLink} to="/member-page" onClick={() => setUserAnchor(null)}>
          {t("myPage")}
        </MenuItem>
        <MenuItem component={RouterLink} to="/orders" onClick={() => setUserAnchor(null)}>
          {t("orders")}
        </MenuItem>
        {isSeller && (
          <MenuItem component={RouterLink} to="/seller" onClick={() => setUserAnchor(null)}>
            {t("sellerShop")}
          </MenuItem>
        )}
        <Divider />
        <MenuItem onClick={handleLogoutRequest}>{t("logout")}</MenuItem>
      </Menu>

      <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}>
        {links.map(([to, key]) => (
          <MenuItem key={to} component={RouterLink} to={to} onClick={() => setMenuAnchor(null)}>
            {t(key)}
          </MenuItem>
        ))}
        <Divider />
        {authMember
          ? [
              <MenuItem key="me" component={RouterLink} to="/member-page" onClick={() => setMenuAnchor(null)}>
                {t("myPage")}
              </MenuItem>,
              <MenuItem key="out" onClick={() => { setMenuAnchor(null); handleLogoutRequest(); }}>
                {t("logout")}
              </MenuItem>,
            ]
          : [
              <MenuItem key="in" onClick={() => { setMenuAnchor(null); setAuthOpen("login"); }}>{t("login")}</MenuItem>,
              <MenuItem key="up" onClick={() => { setMenuAnchor(null); setAuthOpen("signup"); }}>{t("signup")}</MenuItem>,
            ]}
      </Menu>
    </AppBar>
  );
}
