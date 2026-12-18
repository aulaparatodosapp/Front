import Swal, { type SweetAlertOptions } from "sweetalert2";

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

export function showSuccess(title: string, text?: string) {
  return fire({ icon: "success", titleText: title, text });
}

export function showError(title: string, text?: string) {
  return fire({ icon: "error", titleText: title, text });
}

export function showWarning(title: string, text?: string) {
  return fire({ icon: "warning", titleText: title, text });
}

export function showInfo(title: string, text?: string) {
  return fire({ icon: "info", titleText: title, text });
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
