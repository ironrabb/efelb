import React, { FormEvent, useEffect, useState } from "react";
import {
  Button,
  Dialog,
  DialogContent,
  IconButton,
  Link,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useGlobals } from "../../hooks/useGlobals";
import MemberService from "../../services/MemberService";
import { MemberType } from "../../../lib/enums/member.enum";
import { sweetErrorHandling, sweetTopSuccessAlert } from "../../../lib/sweetAlert";

export default function AuthenticationModal() {
  const { authOpen, setAuthOpen, setAuthMember, t } = useGlobals();
  const [memberNick, setMemberNick] = useState("");
  const [memberPhone, setMemberPhone] = useState("");
  const [memberPassword, setMemberPassword] = useState("");
  const [memberType, setMemberType] = useState<MemberType>(MemberType.USER);
  const [loading, setLoading] = useState(false);
  const isSignup = authOpen === "signup";

  useEffect(() => {
    if (authOpen) setMemberPassword("");
  }, [authOpen]);

  /** HANDLERS **/
  const handleClose = () => setAuthOpen(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const member = new MemberService();
      const result = isSignup
        ? await member.signup({ memberNick, memberPhone, memberPassword, memberType })
        : await member.login({ memberNick, memberPassword });

      setAuthMember(result);
      handleClose();
      sweetTopSuccessAlert(t("welcome"), 900);
    } catch (err) {
      sweetErrorHandling(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={Boolean(authOpen)} onClose={handleClose} fullWidth maxWidth="xs" aria-labelledby="auth-title">
      <IconButton aria-label={t("cancel")} onClick={handleClose} sx={{ position: "absolute", right: 12, top: 12 }}>
        <CloseIcon />
      </IconButton>
      <DialogContent sx={{ p: { xs: 3, sm: 4 } }}>
        <Stack component="form" spacing={2.25} onSubmit={handleSubmit}>
          <Typography id="auth-title" variant="h3" component="h2">
            {isSignup ? t("signup") : t("login")}
          </Typography>
          <TextField
            label={t("nick")}
            value={memberNick}
            onChange={(e) => setMemberNick(e.target.value)}
            required
            autoComplete="username"
            slotProps={{ htmlInput: { maxLength: 40 } }}
          />
          {isSignup && (
            <TextField
              label={t("phone")}
              value={memberPhone}
              onChange={(e) => setMemberPhone(e.target.value)}
              required
              type="tel"
              autoComplete="tel"
              slotProps={{ htmlInput: { maxLength: 30 } }}
            />
          )}
          <TextField
            label={t("password")}
            value={memberPassword}
            onChange={(e) => setMemberPassword(e.target.value)}
            required
            type="password"
            autoComplete={isSignup ? "new-password" : "current-password"}
            helperText={isSignup ? t("passwordHint") : undefined}
            slotProps={{ htmlInput: { minLength: isSignup ? 8 : undefined } }}
          />
          {isSignup && (
            <Stack spacing={1}>
              <Typography variant="body2" color="text.secondary" id="account-type">
                {t("accountType")}
              </Typography>
              <ToggleButtonGroup
                exclusive
                fullWidth
                color="primary"
                value={memberType}
                onChange={(_, value: MemberType | null) => value && setMemberType(value)}
                aria-labelledby="account-type"
              >
                <ToggleButton value={MemberType.USER}>{t("buyer")}</ToggleButton>
                <ToggleButton value={MemberType.SELLER}>{t("sellerAccount")}</ToggleButton>
              </ToggleButtonGroup>
            </Stack>
          )}
          <Button type="submit" variant="contained" size="large" disabled={loading}>
            {isSignup ? t("signup") : t("login")}
          </Button>
          <Typography variant="body2" color="text.secondary" textAlign="center">
            {isSignup ? t("haveAccount") : t("noAccount")}{" "}
            <Link component="button" type="button" onClick={() => setAuthOpen(isSignup ? "login" : "signup")}>
              {isSignup ? t("login") : t("signup")}
            </Link>
          </Typography>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
