import React from "react";
import { Avatar, Box, Chip, Stack, Typography } from "@mui/material";
import { useSelector } from "react-redux";
import { createSelector } from "@reduxjs/toolkit";
import { retrieveTopUsers } from "./selector";
import { useGlobals } from "../../hooks/useGlobals";
import { MemberType } from "../../../lib/enums/member.enum";
import { imageUrl } from "../../../lib/config";
import { display } from "../../MaterialTheme/typography";

/** REDUX SELECTOR **/
const topUsersRetriever = createSelector(retrieveTopUsers, (topUsers) => ({ topUsers }));

export default function ActiveUsers() {
  const { t } = useGlobals();
  const { topUsers } = useSelector(topUsersRetriever);

  if (!topUsers.length) return null;

  return (
    <Box component="section">
      <Typography variant="h2" sx={{ fontSize: { xs: "1.625rem", md: "2rem" } }}>
        {t("activeUsers")}
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 0.5, mb: 3 }}>
        {t("activeUsersNote")}
      </Typography>

      <Box
        component="ol"
        sx={{
          listStyle: "none",
          p: 0,
          m: 0,
          display: "grid",
          gap: { xs: 1.5, md: 2.5 },
          gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", sm: "repeat(3, minmax(0, 1fr))", md: "repeat(5, minmax(0, 1fr))" },
        }}
      >
        {topUsers.map((user, index) => (
          <Stack
            component="li"
            key={user._id}
            alignItems="center"
            spacing={1.25}
            sx={{
              position: "relative",
              p: { xs: 2, md: 2.5 },
              borderRadius: 4,
              bgcolor: "background.paper",
              border: index === 0 ? 2 : 1,
              borderColor: index === 0 ? "primary.main" : "divider",
              textAlign: "center",
            }}
          >
            <Typography
              aria-label={`#${index + 1}`}
              sx={{ position: "absolute", top: 10, left: 14, fontFamily: display, fontSize: 24, color: index === 0 ? "primary.main" : "text.secondary" }}
            >
              {index + 1}
            </Typography>
            <Avatar
              src={user.memberImage ? imageUrl(user.memberImage) : undefined}
              alt={user.memberNick}
              sx={{ width: 72, height: 72, fontSize: 28, bgcolor: index === 0 ? "primary.main" : "secondary.main", color: "#1f2a22" }}
            >
              {user.memberNick[0]?.toUpperCase()}
            </Avatar>
            <Typography variant="subtitle1" noWrap sx={{ maxWidth: "100%" }} title={user.memberNick}>
              {user.memberNick}
            </Typography>
            <Chip
              size="small"
              variant="outlined"
              label={user.memberType === MemberType.USER ? t("buyer") : t("seller")}
            />
            <Typography variant="body2" color="text.secondary">
              {t("ordersCount").replace("{n}", String(user.orderCount))}
            </Typography>
          </Stack>
        ))}
      </Box>
    </Box>
  );
}
