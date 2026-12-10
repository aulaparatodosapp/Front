/** Reglas de una contraseña nueva: las comparten el registro y el restablecimiento. */
export const NEW_PASSWORD_MIN = 10;
export const NEW_PASSWORD_MAX = 20;

export function newPasswordError(pw: string): string | undefined {
  if (!pw) return "La contraseña es obligatoria.";
  if (pw.length < NEW_PASSWORD_MIN || pw.length > NEW_PASSWORD_MAX) return `La contraseña debe tener entre ${NEW_PASSWORD_MIN} y ${NEW_PASSWORD_MAX} caracteres.`;
  if (!/\d/.test(pw)) return "La contraseña debe incluir al menos un número.";
  if (!/[^A-Za-z0-9\s]/.test(pw)) return "La contraseña debe incluir al menos un carácter especial (ej. ! @ # $ %).";
  if (/\s/.test(pw)) return "La contraseña no puede contener espacios.";
}

export function confirmPasswordError(pw: string, confirmation: string): string | undefined {
  if (!confirmation) return "Confirmá tu contraseña.";
  if (confirmation !== pw) return "Las contraseñas no coinciden.";
}
