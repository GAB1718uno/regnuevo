"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validarCampos = void 0;
const express_validator_1 = require("express-validator");
const validarCampos = (req, res, next) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            ok: false,
            msg: errors.array().map(({ msg, param, location }) => ({ msg, param, location }))
        });
    }
    next();
};
exports.validarCampos = validarCampos;
//# sourceMappingURL=validarCampos.js.map