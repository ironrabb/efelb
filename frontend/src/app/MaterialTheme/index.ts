import { createTheme } from "@mui/material/styles";
import typography from "./typography";
import { cardShadow, dialogShadow } from "./shadow";

/**
 * FOREST THEME — deep olive-green surfaces, warm off-white text, orange accent.
 * primary.main (light orange) is the accent for text/icons on the dark surfaces (≥4.6:1);
 * filled buttons use the deeper ORANGE_FILL with white text (4.8:1), like the design.
 */
export const ORANGE_FILL = "#bb5420";
const ORANGE_FILL_HOVER = "#a3461a";
const LINE = "rgba(255,255,255,0.16)";

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#f39a6a", dark: ORANGE_FILL, light: "#f7c3a5", contrastText: "#1f2a22" },
    secondary: { main: "#e9c8a8", dark: "#cfa882", light: "#f4e2d0", contrastText: "#1f2a22" },
    background: { default: "#2b3a2f", paper: "#34453a" },
    text: { primary: "#f1efe8", secondary: "#b9c0b2" },
    divider: LINE,
    success: { main: "#9fd38a" },
    warning: { main: "#f0cf7a" },
    error: { main: "#f4a08c" },
  },
  typography,
  shape: { borderRadius: 4 }, // sx borderRadius: 3/4/5 → 12/16/20px
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          minWidth: 320,
          background: "radial-gradient(ellipse 70% 40% at 25% 35%, #46584a 0%, transparent 70%), linear-gradient(180deg, #34453a 0%, #2b3a2f 60%) fixed",
        },
        "::selection": { backgroundColor: "rgba(243,154,106,0.35)" },
        "@media (prefers-reduced-motion: reduce)": {
          "*": { transition: "none !important", animation: "none !important" },
        },
      },
    },
    MuiContainer: { defaultProps: { maxWidth: "lg" } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 999, paddingInline: 20 },
        containedPrimary: {
          backgroundColor: ORANGE_FILL,
          color: "#fff",
          boxShadow: "0 6px 20px rgba(187,84,32,0.35)",
          "&:hover": { backgroundColor: ORANGE_FILL_HOVER, boxShadow: "0 6px 20px rgba(187,84,32,0.35)" },
        },
        outlined: { borderColor: "rgba(255,255,255,0.45)" },
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          border: `1px solid ${LINE}`,
          borderRadius: 22,
          backgroundColor: "rgba(255,255,255,0.04)",
          transition: "box-shadow 180ms ease, transform 180ms ease",
        },
      },
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 500 } } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { backgroundColor: "rgba(255,255,255,0.06)", borderRadius: 999 }, // pill fields like the design
        notchedOutline: { borderColor: LINE },
      },
    },
    MuiDialog: {
      styleOverrides: { paper: { borderRadius: 22, boxShadow: dialogShadow, border: `1px solid ${LINE}` } },
    },
    MuiMenu: { styleOverrides: { paper: { border: `1px solid ${LINE}` } } },
    MuiTab: { styleOverrides: { root: { textTransform: "none", fontWeight: 600 } } },
  },
});

export { cardShadow };
export default theme;
