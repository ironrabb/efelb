import React, { FormEvent, useEffect, useState } from "react";
import { Avatar, Box, Button, Stack, TextField } from "@mui/material";
import { useGlobals } from "../../hooks/useGlobals";
import { MemberUpdateInput } from "../../../lib/types/member";
import { imageUrl, Messages } from "../../../lib/config";
import MemberService from "../../services/MemberService";
import { sweetErrorHandling, sweetTopSuccessAlert } from "../../../lib/sweetAlert";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function Settings() {
  const { authMember, setAuthMember, t } = useGlobals();
  const [memberUpdateInput, setMemberUpdateInput] = useState<MemberUpdateInput>({
    memberNick: authMember?.memberNick,
    memberPhone: authMember?.memberPhone,
    memberAddress: authMember?.memberAddress,
    memberDesc: authMember?.memberDesc,
    memberImage: authMember?.memberImage,
  });
  const [preview, setPreview] = useState<string>(
    authMember?.memberImage ? imageUrl(authMember.memberImage) : "",
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => () => {
    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
  }, [preview]);

  /** HANDLERS **/
  const changeHandler = (field: keyof MemberUpdateInput) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setMemberUpdateInput({ ...memberUpdateInput, [field]: e.target.value });

  const imageHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) return sweetErrorHandling(new Error(Messages.error5));
    setMemberUpdateInput({ ...memberUpdateInput, memberImage: file });
    setPreview(URL.createObjectURL(file));
  };

  const submitHandler = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await new MemberService().updateMember(memberUpdateInput);
      setAuthMember(result);
      sweetTopSuccessAlert(t("saved"), 900);
    } catch (err) {
      sweetErrorHandling(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Stack component="form" spacing={2.25} onSubmit={submitHandler} sx={{ maxWidth: 560 }}>
      <Stack direction="row" spacing={2} alignItems="center">
        <Avatar src={preview || undefined} sx={{ width: 72, height: 72, bgcolor: "secondary.main" }}>
          {authMember?.memberNick[0]?.toUpperCase()}
        </Avatar>
        <Button component="label" variant="outlined" color="inherit" sx={{ borderColor: "divider" }}>
          {t("choosePhoto")}
          <input hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={imageHandler} />
        </Button>
      </Stack>
      <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
        <TextField label={t("nick")} value={memberUpdateInput.memberNick ?? ""} onChange={changeHandler("memberNick")} required slotProps={{ htmlInput: { maxLength: 40 } }} />
        <TextField label={t("phone")} value={memberUpdateInput.memberPhone ?? ""} onChange={changeHandler("memberPhone")} required type="tel" slotProps={{ htmlInput: { maxLength: 30 } }} />
      </Box>
      <TextField label={t("address")} value={memberUpdateInput.memberAddress ?? ""} onChange={changeHandler("memberAddress")} slotProps={{ htmlInput: { maxLength: 200 } }} />
      <TextField label={t("aboutMe")} value={memberUpdateInput.memberDesc ?? ""} onChange={changeHandler("memberDesc")} multiline minRows={3} slotProps={{ htmlInput: { maxLength: 500 } }} />
      <Box>
        <Button type="submit" variant="contained" size="large" disabled={loading}>{t("save")}</Button>
      </Box>
    </Stack>
  );
}
