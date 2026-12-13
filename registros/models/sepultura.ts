import { DataTypes, Model } from 'sequelize';
import db from '../db/connection';
import Fallecido from './fallecido';
import Usuario from './usuario';

export interface ISepultura extends Model {
    id?: string | number;
    mapFid?: number | null;
    titularId?: number | null;
    calle?: string;
    numero?: string | number;
    avatar?: string;
    tipo?: string;
    createdAt?: string;
    updateAt?: string;
}

const Sepultura = db.define<ISepultura>('Sepultura', {
    mapFid: {
        type: DataTypes.INTEGER,
        allowNull: true,
        unique: true,
    },
    titularId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'usuarios',
            key: 'id',
        },
    },
    calle: {
        type: DataTypes.STRING,
    },
    numero: {
        type: DataTypes.STRING,
    },
    avatar: {
        type: DataTypes.STRING,
    },
    tipo: {
        type: DataTypes.STRING,
    },
}, {
    tableName: 'sepulturas',
});

Sepultura.hasMany(Fallecido, {
    foreignKey: 'sepulturaId',
    sourceKey: 'id',
});

Fallecido.belongsTo(Sepultura, {
    foreignKey: 'sepulturaId',
    targetKey: 'id',
});

Sepultura.belongsTo(Usuario, {
    foreignKey: 'titularId',
    targetKey: 'id',
    as: 'titular',
});

Usuario.hasMany(Sepultura, {
    foreignKey: 'titularId',
    sourceKey: 'id',
    as: 'sepulturasTitular',
});

export default Sepultura;
