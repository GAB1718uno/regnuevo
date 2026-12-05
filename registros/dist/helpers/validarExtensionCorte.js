"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validarExtensionCorte = void 0;
const path_1 = __importDefault(require("path"));
const allowedTypes = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
};
const validarExtensionCorte = (file) => {
    if (!file || Array.isArray(file))
        return false;
    const extension = path_1.default.extname(file.name).toLowerCase();
    return allowedTypes[extension] === file.mimetype;
};
exports.validarExtensionCorte = validarExtensionCorte;
//# sourceMappingURL=validarExtensionCorte.js.map