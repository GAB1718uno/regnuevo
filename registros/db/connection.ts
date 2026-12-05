import { Sequelize } from "sequelize";

const requiredEnv = (name: string): string => {
  const value = process.env[name];
  if (!value?.trim()) {
    throw new Error(`La variable de entorno ${name} es obligatoria`);
  }
  return value;
};

const portValue = requiredEnv("DB_PORT");
const port = Number(portValue);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("La variable de entorno DB_PORT debe ser un puerto válido");
}

const dbPassword = process.env.DB_PASSWORD?.trim() ?? "";
const db = new Sequelize(requiredEnv("DB_NAME"), requiredEnv("DB_USER"), dbPassword, {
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

export default db;
