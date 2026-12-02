import { createTheme } from "@mui/material/styles";
import typography from "./typography";
import { cardShadow, dialogShadow } from "./shadow";

/**
 * LIGHT THEME — warm cream surfaces, soft ink text, sage green accent, deep olive secondary.
 * primary.main on white text = 5.4:1 (AA); the lighter heading sage is used only for large text.
 */
export const HEADING_SAGE = "#6f7c55";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#5c6b42", dark: "#4a5735", light: "#a9b48f", contrastText: "#ffffff" },
    secondary: { main: "#3f4a31", dark: "#2f3825", light: "#e7eadf", contrastText: "#ffffff" },
    background: { default: "#f4f0e8", paper: "#fbf9f4" },
    text: { primary: "#2a2a24", secondary: "#6d6a5f" },
    divider: "#e3ddd0",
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
        "::selection": { backgroundColor: "#dfe4d2" },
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
          border: "1px solid #e3ddd0",
          borderRadius: 16,
          transition: "box-shadow 180ms ease, transform 180ms ease",
        },
      },
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 500 } } },
    MuiOutlinedInput: {
      styleOverrides: { root: { backgroundColor: "#fbf9f4", borderRadius: 999 } }, // pill fields like the design
    },
    MuiDialog: {
      styleOverrides: { paper: { borderRadius: 20, boxShadow: dialogShadow } },
    },
    MuiTab: { styleOverrides: { root: { textTransform: "none", fontWeight: 600 } } },
  },
});

export { cardShadow };
export default theme;
