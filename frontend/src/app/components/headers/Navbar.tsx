import React, { FormEvent, useState } from "react";
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Container,
  Divider,
  IconButton,
  InputBase,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Tooltip,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import { Link as RouterLink, NavLink, useNavigate } from "react-router-dom";
import { useGlobals } from "../../hooks/useGlobals";
import { MemberType } from "../../../lib/enums/member.enum";
import { imageUrl } from "../../../lib/config";
import { TextKey } from "../../../lib/data/i18n";
import MemberService from "../../services/MemberService";
import { sweetErrorHandling, sweetTopSuccessAlert } from "../../../lib/sweetAlert";
import { display } from "../../MaterialTheme/typography";
import Basket from "./Basket";

/** Pill search with a round sage arrow button (used in the navbar and the hero). */
export function PillSearch(props: { placeholder: string; label: string; width?: object | number }) {
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const query = text.trim();
    navigate(query ? `/products?search=${encodeURIComponent(query)}` : "/products");
  };
  return (
    <Box
      component="form"
      role="search"
      onSubmit={submit}
      sx={{
        display: "flex",
        alignItems: "center",
        width: props.width ?? 260,
        pl: 2.25,
        pr: 0.5,
        py: 0.5,
        borderRadius: 999,
        bgcolor: "background.paper",
        border: 1,
        borderColor: "divider",
        "&:focus-within": { borderColor: "primary.main" },
      }}
    >
      <InputBase
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={props.placeholder}
        inputProps={{ "aria-label": props.label, maxLength: 60 }}
        sx={{ flexGrow: 1, fontSize: 15, "& input::placeholder": { color: "text.secondary", opacity: 1 } }}
      />
      <IconButton
        type="submit"
        aria-label={props.label}
        sx={{ width: 34, height: 34, bgcolor: "primary.main", color: "primary.contrastText", "&:hover": { bgcolor: "primary.dark" } }}
      >
        <ArrowForwardIcon sx={{ fontSize: 18 }} />
      </IconButton>
    </Box>
  );
}

export default function Navbar() {
  const { authMember, setAuthMember, t, lang, setLang, setAuthOpen } = useGlobals();
  const navigate = useNavigate();
  const [userAnchor, setUserAnchor] = useState<HTMLElement | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

  const isSeller =
    authMember?.memberType === MemberType.SELLER ||
    authMember?.memberType === MemberType.ADMIN;
  // Home is the logo, like the design.
  const links: [string, TextKey][] = [
    ["/products", "flowers"],
    ...(authMember ? ([["/orders", "orders"], ["/payments", "payments"]] as [string, TextKey][]) : []),
    ...(isSeller ? ([["/seller", "sellerShop"]] as [string, TextKey][]) : []),
    ...(authMember ? ([["/member-page", "myPage"]] as [string, TextKey][]) : []),
    ["/help", "help"],
  ];
  const nextLang = lang === "en" ? "ko" : "en";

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
      sx={{ bgcolor: "rgba(244,240,232,0.88)", backdropFilter: "blur(10px)" }}
    >
      <Container>
        <Toolbar disableGutters sx={{ gap: { xs: 1, sm: 1.5 }, minHeight: { xs: 64, md: 80 } }}>
          <Box
            component={RouterLink}
            to="/"
            aria-label={`${t("brand")} — ${t("home")}`}
            sx={{ display: "flex", alignItems: "center", gap: 1, color: "text.primary", textDecoration: "none", mr: { xs: 0, lg: 3 } }}
          >
            <Box component="img" src="/favicon.svg" alt="" sx={{ width: 34, height: 34 }} />
            <Box component="span" sx={{ fontFamily: display, fontSize: { xs: 24, sm: 28 }, lineHeight: 1, whiteSpace: "nowrap" }}>
              {t("brand")}
            </Box>
          </Box>

          {/* Links separated by dots, like the design */}
          <Stack
            component="nav"
            direction="row"
            alignItems="center"
            sx={{ display: { xs: "none", lg: "flex" }, flexGrow: 1, justifyContent: "center" }}
          >
            {links.map(([to, key], index) => (
              <React.Fragment key={to}>
                {index > 0 && <Box component="span" aria-hidden sx={{ width: 4, height: 4, borderRadius: "50%", bgcolor: "text.primary", mx: 1.25 }} />}
                <Box
                  component={NavLink}
                  to={to}
                  sx={{
                    color: "text.primary",
                    textDecoration: "none",
                    fontSize: 15.5,
                    py: 0.5,
                    borderBottom: "1.5px solid transparent",
                    "&:hover": { color: "primary.main" },
                    "&.active": { color: "primary.main", borderBottomColor: "primary.main" },
                  }}
                >
                  {t(key)}
                </Box>
              </React.Fragment>
            ))}
          </Stack>
          <Box sx={{ flexGrow: { xs: 1, lg: 0 } }} />

          <Box sx={{ display: { xs: "none", md: "block" } }}>
            <PillSearch placeholder={t("navSearch")} label={t("search")} width={{ md: 220, xl: 260 }} />
          </Box>

          <Basket />

          {authMember ? (
            <IconButton
              onClick={(e) => setUserAnchor(e.currentTarget)}
              aria-label={t("myPage")}
              sx={{ p: 0.25, display: { xs: "none", sm: "inline-flex" } }}
            >
              <Avatar
                src={authMember.memberImage ? imageUrl(authMember.memberImage) : undefined}
                alt={authMember.memberNick}
                sx={{ width: 34, height: 34, bgcolor: "secondary.main" }}
              >
                {authMember.memberNick[0]?.toUpperCase()}
              </Avatar>
            </IconButton>
          ) : (
            <Tooltip title={t("login")}>
              <IconButton aria-label={t("login")} onClick={() => setAuthOpen("login")} sx={{ color: "text.primary" }}>
                <PersonOutlineIcon sx={{ fontSize: 30 }} />
              </IconButton>
            </Tooltip>
          )}

          <Button
            size="small"
            color="inherit"
            onClick={() => setLang(nextLang)}
            lang={nextLang}
            aria-label={nextLang === "ko" ? "한국어로 보기" : "View in English"}
            sx={{ minWidth: 0, px: 1.25, color: "text.secondary", border: 1, borderColor: "divider" }}
          >
            {nextLang === "ko" ? "한국어" : "EN"}
          </Button>

          <IconButton
            aria-label={t("menu")}
            onClick={(e) => setMenuAnchor(e.currentTarget)}
            sx={{ display: { xs: "inline-flex", lg: "none" } }}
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
        <MenuItem component={RouterLink} to="/" onClick={() => setMenuAnchor(null)}>
          {t("home")}
        </MenuItem>
        {links.map(([to, key]) => (
          <MenuItem key={to} component={RouterLink} to={to} onClick={() => setMenuAnchor(null)}>
            {t(key)}
          </MenuItem>
        ))}
        <Divider />
        {authMember
          ? [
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
