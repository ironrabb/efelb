import type { ThemeOptions } from "@mui/material/styles";

const body = 'Inter, "Noto Sans KR", -apple-system, "Segoe UI", sans-serif';
// Tall, narrow serif for headings (only weight 400 exists, so sizes are a bit larger).
export const display = '"Instrument Serif", "Noto Sans KR", Georgia, serif';

const typography: ThemeOptions["typography"] = {
  fontFamily: body,
  h1: { fontFamily: display, fontWeight: 400, fontSize: "3.25rem", lineHeight: 1.05, letterSpacing: "-0.01em" },
  h2: { fontFamily: display, fontWeight: 400, fontSize: "2.4rem", lineHeight: 1.1, letterSpacing: "-0.01em" },
  h3: { fontFamily: display, fontWeight: 400, fontSize: "1.8rem", lineHeight: 1.2 },
  h4: { fontFamily: display, fontWeight: 400, fontSize: "1.5rem", lineHeight: 1.25 },
  h5: { fontWeight: 600, fontSize: "1.0625rem" },
  h6: { fontWeight: 600, fontSize: "1rem" },
  subtitle1: { fontWeight: 600 },
  body1: { lineHeight: 1.65 },
  body2: { lineHeight: 1.6 },
  overline: { fontWeight: 600, letterSpacing: "0.08em", lineHeight: 1.6 },
  button: { fontWeight: 500, textTransform: "none" },
};

export default typography;
