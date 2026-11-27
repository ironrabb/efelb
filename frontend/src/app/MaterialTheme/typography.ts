import type { ThemeOptions } from "@mui/material/styles";

const body = 'Inter, "Noto Sans KR", -apple-system, "Segoe UI", sans-serif';
const display = 'Fraunces, "Noto Sans KR", Georgia, serif';

const typography: ThemeOptions["typography"] = {
  fontFamily: body,
  h1: { fontFamily: display, fontWeight: 600, fontSize: "2.75rem", lineHeight: 1.1, letterSpacing: "-0.02em" },
  h2: { fontFamily: display, fontWeight: 600, fontSize: "2rem", lineHeight: 1.2, letterSpacing: "-0.01em" },
  h3: { fontFamily: display, fontWeight: 600, fontSize: "1.5rem", lineHeight: 1.25 },
  h4: { fontFamily: display, fontWeight: 600, fontSize: "1.25rem", lineHeight: 1.3 },
  h5: { fontWeight: 600, fontSize: "1.0625rem" },
  h6: { fontWeight: 600, fontSize: "1rem" },
  subtitle1: { fontWeight: 600 },
  body1: { lineHeight: 1.65 },
  body2: { lineHeight: 1.6 },
  overline: { fontWeight: 600, letterSpacing: "0.08em", lineHeight: 1.6 },
  button: { fontWeight: 600, textTransform: "none" },
};

export default typography;
