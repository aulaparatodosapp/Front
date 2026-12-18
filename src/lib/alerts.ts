import Swal, { type SweetAlertOptions } from "sweetalert2";
import { addNotification, type NotificationKind } from "@/lib/notificationHistory";

const alert = Swal.mixin({
  theme: "light",
  heightAuto: false,
  allowOutsideClick: false,
  buttonsStyling: false,
  reverseButtons: true,
  confirmButtonText: "Aceptar",
  customClass: {
    container: "aula-alert-container",
    popup: "aula-alert",
    confirmButton: "aula-alert-button aula-alert-confirm",
    cancelButton: "aula-alert-button aula-alert-cancel",
  },
});

let pending: Promise<unknown> = Promise.resolve();

function fire(options: SweetAlertOptions) {
  // SweetAlert2 muestra un solo modal a la vez. Conservá el orden de los avisos.
  const result = pending.then(() => alert.fire(options));
  pending = result.catch(() => undefined);
  return result;
}

function showNotification(icon: NotificationKind, title: string, text?: string) {
  addNotification(icon, title, text);
  return fire({ icon, titleText: title, text });
}

export function showSuccess(title: string, text?: string) {
  return showNotification("success", title, text);
}

export function showError(title: string, text?: string) {
  return showNotification("error", title, text);
}

export function showWarning(title: string, text?: string) {
  return showNotification("warning", title, text);
}

export function showInfo(title: string, text?: string) {
  return showNotification("info", title, text);
}

interface ConfirmOptions {
  title: string;
  text?: string;
  confirmText?: string;
  cancelText?: string;
}

export async function showConfirm({
  title,
  text,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
}: ConfirmOptions): Promise<boolean> {
  const { isConfirmed } = await fire({
    icon: "warning",
    titleText: title,
    text,
    showCancelButton: true,
    focusConfirm: false,
    focusCancel: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
  });
  return isConfirmed;
}
