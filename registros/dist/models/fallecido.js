"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const connection_1 = __importDefault(require("../db/connection"));
const Fallecido = connection_1.default.define('Fallecido', {
    id: {
        type: sequelize_1.DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    name: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: true,
    },
    apellidos: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: true,
    },
    nacio: {
        type: sequelize_1.DataTypes.STRING,
    },
    fallecio: {
        type: sequelize_1.DataTypes.STRING,
    },
    mote: {
        type: sequelize_1.DataTypes.STRING,
    },
    url: {
        type: sequelize_1.DataTypes.STRING,
    },
    url2: {
        type: sequelize_1.DataTypes.STRING,
    },
    sepult: {
        type: sequelize_1.DataTypes.STRING,
    },
    birthDateIso: {
        type: sequelize_1.DataTypes.STRING(10),
        allowNull: true,
    },
    deathDateIso: {
        type: sequelize_1.DataTypes.STRING(10),
        allowNull: true,
    },
    age: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: true,
    },
    ageYears: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: true,
    },
    epitaph: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
    orderIndex: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: true,
    },
    capturaId: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: true,
    },
    favorito: {
        type: sequelize_1.DataTypes.TINYINT,
        allowNull: false,
        defaultValue: 0,
    },
}, {
    tableName: 'muertos',
    timestamps: true,
});
exports.default = Fallecido;
//# sourceMappingURL=fallecido.js.map