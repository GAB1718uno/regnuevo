"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const connection_1 = __importDefault(require("../db/connection"));
const fallecido_1 = __importDefault(require("./fallecido"));
const sepultura_1 = __importDefault(require("./sepultura"));
const Captura = connection_1.default.define("Captura", {
    id: {
        type: sequelize_1.DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    clientId: {
        type: sequelize_1.DataTypes.STRING(36),
        allowNull: false,
        unique: true,
    },
    sepulturaId: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
    },
    sharedEpitaph: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
    rawInscription: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
    uncertainties: {
        type: sequelize_1.DataTypes.JSON,
        allowNull: false,
        defaultValue: [],
    },
    primaryPhotoUrl: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: true,
    },
    portraitPhotoUrls: {
        type: sequelize_1.DataTypes.JSON,
        allowNull: false,
        defaultValue: [],
    },
}, {
    tableName: "capturas",
    timestamps: true,
});
Captura.belongsTo(sepultura_1.default, { foreignKey: "sepulturaId" });
Captura.hasMany(fallecido_1.default, { foreignKey: "capturaId" });
exports.default = Captura;
//# sourceMappingURL=captura.js.map