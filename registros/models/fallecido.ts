import { DataTypes, Model } from 'sequelize';
import db from '../db/connection';
import Favorito from './favoritos';

export interface IFallecido extends Model {
    id?: number;
    name?: string;
    apellidos?: string;
    nacio?: string;
    mote?: string;
    fallecio?: string;
    url?: string;
    url2?: string;
    sepult?: string;
    sepulturaId?: number | null;
    capturaId?: number | null;
    birthDateIso?: string | null;
    deathDateIso?: string | null;
    age?: string | null;
    ageYears?: number | null;
    epitaph?: string | null;
    orderIndex?: number;
    favorito?: number;
    likes?: number;
    createdAt?: string;
    updatedAt?: string;
}

const Fallecido = db.define<IFallecido>('Fallecido', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    name: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    apellidos: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    nacio: {
        type: DataTypes.STRING,
    },
    fallecio: {
        type: DataTypes.STRING,
    },
    mote: {
        type: DataTypes.STRING,
    },
    url: {
        type: DataTypes.STRING,
    },
    url2: {
        type: DataTypes.STRING,
    },
    sepult: {
        type: DataTypes.STRING,
    },
    birthDateIso: {
        type: DataTypes.STRING(10),
        allowNull: true,
    },
    deathDateIso: {
        type: DataTypes.STRING(10),
        allowNull: true,
    },
    age: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    ageYears: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    epitaph: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    orderIndex: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    capturaId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    favorito: {
        type: DataTypes.TINYINT,
        allowNull: false,
        defaultValue: 0,
    },
}, {
    tableName: 'muertos',
    timestamps: true,
});

export default Fallecido;
