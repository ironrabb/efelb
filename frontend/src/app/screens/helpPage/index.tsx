import React, { useState } from "react";
import { Accordion, AccordionDetails, AccordionSummary, Box, Container, Stack, Tab, Tabs, Typography } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useGlobals } from "../../hooks/useGlobals";
import { TextKey } from "../../../lib/data/i18n";

const FAQ: [TextKey, TextKey][] = [
  ["faqQ1", "faqA1"],
  ["faqQ2", "faqA2"],
  ["faqQ3", "faqA3"],
  ["faqQ4", "faqA4"],
];
const TERMS: TextKey[] = ["term1", "term2", "term3", "term4"];

export default function HelpPage() {
  const { t } = useGlobals();
  const [tab, setTab] = useState<"faq" | "terms">("faq");

  return (
    <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 } }}>
      <Typography variant="h1" sx={{ fontSize: { xs: "2rem", md: "2.5rem" } }}>{t("help")}</Typography>
      <Tabs value={tab} onChange={(_, value) => setTab(value)} sx={{ mt: 3, mb: 3, borderBottom: 1, borderColor: "divider" }}>
        <Tab value="faq" label={t("faq")} />
        <Tab value="terms" label={t("terms")} />
      </Tabs>

      {tab === "faq" ? (
        <Box>
          {FAQ.map(([question, answer]) => (
            <Accordion key={question} disableGutters elevation={0} sx={{ border: 1, borderColor: "divider", "&:not(:last-of-type)": { borderBottom: 0 }, "&::before": { display: "none" } }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="subtitle1">{t(question)}</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography color="text.secondary">{t(answer)}</Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      ) : (
        <Stack component="ol" spacing={1.5} sx={{ pl: 3, m: 0 }}>
          {TERMS.map((key) => (
            <Typography component="li" key={key} color="text.secondary">{t(key)}</Typography>
          ))}
        </Stack>
      )}
    </Container>
  );
}
