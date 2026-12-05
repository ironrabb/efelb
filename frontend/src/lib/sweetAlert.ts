import Swal from "sweetalert2";
import axios from "axios";
import { Messages } from "./config";
import { translateError } from "./data/i18n";

const ACCENT = "#bb5420";

/** Shows the backend Errors message ({code, message}) or a fallback. */
export const sweetErrorHandling = async (err: unknown) => {
  const message = axios.isAxiosError(err)
    ? err.response?.data?.message ?? Messages.error1
    : err instanceof Error
      ? err.message
      : Messages.error1;
  await Swal.fire({
    icon: "error",
    text: translateError(message),
    confirmButtonColor: ACCENT,
  });
};

export const sweetTopSuccessAlert = async (msg: string, duration = 2000) => {
  await Swal.fire({
    position: "top-end",
    icon: "success",
    title: msg,
    showConfirmButton: false,
    timer: duration,
  });
};

export const sweetConfirm = async (msg: string, confirm: string, cancel: string) => {
  const result = await Swal.fire({
    icon: "warning",
    text: msg,
    showCancelButton: true,
    confirmButtonText: confirm,
    cancelButtonText: cancel,
    confirmButtonColor: ACCENT,
  });
  return result.isConfirmed;
};
