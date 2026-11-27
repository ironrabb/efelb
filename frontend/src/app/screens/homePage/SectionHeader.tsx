import React from "react";
import { Button, Stack, Typography } from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Link as RouterLink } from "react-router-dom";

interface SectionHeaderProps {
  title: string;
  linkText: string;
  to: string;
}

export default function SectionHeader(props: SectionHeaderProps) {
  const { title, linkText, to } = props;
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mb: 3 }}>
      <Typography variant="h2" sx={{ fontSize: { xs: "1.625rem", md: "2rem" } }}>
        {title}
      </Typography>
      <Button component={RouterLink} to={to} endIcon={<ArrowForwardIcon />} sx={{ flexShrink: 0 }}>
        {linkText}
      </Button>
    </Stack>
  );
}
