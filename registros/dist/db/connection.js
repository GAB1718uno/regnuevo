"use strict";
var _a, _b;
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const requiredEnv = (name) => {
    const value = process.env[name];
    if (!(value === null || value === void 0 ? void 0 : value.trim())) {
        throw new Error(`La variable de entorno ${name} es obligatoria`);
    }
    return value;
};
const portValue = requiredEnv("DB_PORT");
const port = Number(portValue);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("La variable de entorno DB_PORT debe ser un puerto válido");
}
const dbPassword = (_b = (_a = process.env.DB_PASSWORD) === null || _a === void 0 ? void 0 : _a.trim()) !== null && _b !== void 0 ? _b : "";
const db = new sequelize_1.Sequelize(requiredEnv("DB_NAME"), requiredEnv("DB_USER"), dbPassword, {
    host: requiredEnv("DB_HOST"),
    port,
    dialect: "mariadb",
    pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000,
    },
    dialectOptions: {
        connectTimeout: 10000,
    },
    logging: false,
});
exports.default = db;
//# sourceMappingURL=connection.js.map