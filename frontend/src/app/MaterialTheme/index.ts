import { createTheme } from "@mui/material/styles";
import typography from "./typography";
import { cardShadow, dialogShadow } from "./shadow";

/**
 * LIGHT THEME — warm paper surfaces, ink text, terracotta accent, sage secondary.
 */
const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#c2410c", dark: "#9a3412", light: "#fb923c", contrastText: "#ffffff" },
    secondary: { main: "#4d6b57", dark: "#3a5242", light: "#e3ebe5", contrastText: "#ffffff" },
    background: { default: "#faf6f2", paper: "#ffffff" },
    text: { primary: "#1f1a17", secondary: "#6f6660" },
    divider: "#ebe3dc",
    success: { main: "#15803d" },
    warning: { main: "#b45309" },
    error: { main: "#b91c1c" },
  },
  typography,
  shape: { borderRadius: 4 }, // sx borderRadius: 3/4/5 → 12/16/20px
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { minWidth: 320 },
        "::selection": { backgroundColor: "#fed7aa" },
        "@media (prefers-reduced-motion: reduce)": {
          "*": { transition: "none !important", animation: "none !important" },
        },
      },
    },
    MuiContainer: { defaultProps: { maxWidth: "lg" } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 999, paddingInline: 20 } },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          border: "1px solid #ebe3dc",
          borderRadius: 16,
          transition: "box-shadow 180ms ease, transform 180ms ease",
        },
      },
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 500 } } },
    MuiOutlinedInput: {
      styleOverrides: { root: { backgroundColor: "#ffffff", borderRadius: 12 } },
    },
    MuiDialog: {
      styleOverrides: { paper: { borderRadius: 20, boxShadow: dialogShadow } },
    },
    MuiTab: { styleOverrides: { root: { textTransform: "none", fontWeight: 600 } } },
  },
});

export { cardShadow };
export default theme;
