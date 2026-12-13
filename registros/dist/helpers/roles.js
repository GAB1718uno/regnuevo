"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.canManageSepultura = exports.isTitularRole = exports.isAdminRole = exports.normalizeRole = exports.VALID_ROLES = exports.ROLE_USUARIO = exports.ROLE_TITULAR = exports.ROLE_ADMIN_VALUES = void 0;
exports.ROLE_ADMIN_VALUES = [
    "admin",
    "rolAdministrador",
    "usuarioAdministrador",
];
exports.ROLE_TITULAR = "usuarioTitular";
exports.ROLE_USUARIO = "usuario";
exports.VALID_ROLES = [
    "admin",
    "rolAdministrador",
    "usuarioAdministrador",
    "usuarioTitular",
    "usuario",
    "rolUsuario",
];
function normalizeRole(role) {
    var _a;
    return (_a = role === null || role === void 0 ? void 0 : role.trim().toLowerCase()) !== null && _a !== void 0 ? _a : "";
}
exports.normalizeRole = normalizeRole;
function isAdminRole(role) {
    const normalized = normalizeRole(role);
    return (normalized === "admin" ||
        normalized === "roladministrador" ||
        normalized === "usuarioadministrador");
}
exports.isAdminRole = isAdminRole;
function isTitularRole(role) {
    return normalizeRole(role) === "usuariotitular";
}
exports.isTitularRole = isTitularRole;
function canManageSepultura(user, sepultura) {
    if (isAdminRole(user.rol))
        return true;
    if (!isTitularRole(user.rol) || !sepultura || sepultura.titularId == null) {
        return false;
    }
    return Number(sepultura.titularId) === Number(user.id);
}
exports.canManageSepultura = canManageSepultura;
//# sourceMappingURL=roles.js.map