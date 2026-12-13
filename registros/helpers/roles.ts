export const ROLE_ADMIN_VALUES = [
  "admin",
  "rolAdministrador",
  "usuarioAdministrador",
] as const;
export const ROLE_TITULAR = "usuarioTitular";
export const ROLE_USUARIO = "usuario";

export const VALID_ROLES = [
  "admin",
  "rolAdministrador",
  "usuarioAdministrador",
  "usuarioTitular",
  "usuario",
  "rolUsuario",
] as const;

export function normalizeRole(role: string | null | undefined): string {
  return role?.trim().toLowerCase() ?? "";
}

export function isAdminRole(role: string | null | undefined): boolean {
  const normalized = normalizeRole(role);
  return (
    normalized === "admin" ||
    normalized === "roladministrador" ||
    normalized === "usuarioadministrador"
  );
}

export function isTitularRole(role: string | null | undefined): boolean {
  return normalizeRole(role) === "usuariotitular";
}

export function canManageSepultura(
  user: { id: string | number; rol?: string | null },
  sepultura: { titularId?: string | number | null } | null | undefined
): boolean {
  if (isAdminRole(user.rol)) return true;
  if (!isTitularRole(user.rol) || !sepultura || sepultura.titularId == null) {
    return false;
  }
  return Number(sepultura.titularId) === Number(user.id);
}
