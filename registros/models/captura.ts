import { DataTypes, Model } from "sequelize";
import db from "../db/connection";
import Fallecido from "./fallecido";
import Sepultura from "./sepultura";

export interface ICaptura extends Model {
  id?: number;
  clientId?: string;
  sepulturaId?: number;
  sharedEpitaph?: string | null;
  rawInscription?: string | null;
  uncertainties?: string[];
  primaryPhotoUrl?: string | null;
  portraitPhotoUrls?: string[];
  createdAt?: string;
  updatedAt?: string;
}

const Captura = db.define<ICaptura>(
  "Captura",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    clientId: {
      type: DataTypes.STRING(36),
      allowNull: false,
      unique: true,
    },
    sepulturaId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    sharedEpitaph: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    rawInscription: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    uncertainties: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    primaryPhotoUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    portraitPhotoUrls: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
  },
  {
    tableName: "capturas",
    timestamps: true,
  }
);

Captura.belongsTo(Sepultura, { foreignKey: "sepulturaId" });
Captura.hasMany(Fallecido, { foreignKey: "capturaId" });

export default Captura;
