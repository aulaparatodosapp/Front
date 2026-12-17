import Swal from "sweetalert2";

const customClass = {
  popup: "aula-alert-popup",
  title: "aula-alert-title",
  htmlContainer: "aula-alert-message",
  confirmButton: "aula-alert-confirm",
  cancelButton: "aula-alert-cancel",
};

export async function confirmAlert({
  title,
  text,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
}: {
  title: string;
  text?: string;
  confirmText?: string;
  cancelText?: string;
}): Promise<boolean> {
  const result = await Swal.fire({
    title,
    text,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    reverseButtons: true,
    buttonsStyling: false,
    customClass,
  });

  return result.isConfirmed;
}

function showMessage(icon: "success" | "error" | "info", title: string, text?: string) {
  return Swal.fire({
    icon,
    title,
    text,
    confirmButtonText: "Entendido",
    buttonsStyling: false,
    customClass,
  });
}

export const successAlert = (title: string, text?: string) => showMessage("success", title, text);
export const errorAlert = (title: string, text?: string) => showMessage("error", title, text);
export const infoAlert = (title: string, text?: string) => showMessage("info", title, text);
