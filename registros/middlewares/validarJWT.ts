import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import Usuario from "../models/usuario";

export const validarJWT = async (req: Request, res: Response, next: NextFunction) => {
  const authorization = req.get("authorization");
  const bearerToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  const token = bearerToken || req.get("x-token");

  if (!token) {
    return res.status(401).json({ ok: false, msg: "No autenticado" });
  }

  const secret = process.env.SECRET_JWT_SEED;
  if (!secret) {
    return res.status(500).json({ ok: false, msg: "Error de configuración de autenticación" });
  }

  let decoded: string | jwt.JwtPayload;
  try {
    decoded = jwt.verify(token, secret, { algorithms: ["HS256"] });
  } catch {
    return res.status(401).json({ ok: false, msg: "Token inválido" });
  }
  if (typeof decoded === "string") {
    return res.status(401).json({ ok: false, msg: "Token inválido" });
  }

  const subject = decoded.sub;
  if (
    (typeof subject !== "string" &&
      !(typeof subject === "number" && Number.isSafeInteger(subject))) ||
    !String(subject).trim()
  ) {
    return res.status(401).json({ ok: false, msg: "Token inválido" });
  }
  const userId = String(subject);

  try {
    const usuario = await Usuario.findByPk(userId, {
      attributes: ["id", "estado"],
    });
    if (!usuario || String(usuario.estado) === "0") {
      return res.status(401).json({ ok: false, msg: "Token inválido" });
    }

    req.user = { id: userId };
    req.uid = userId;
    return next();
  } catch {
    return res.status(500).json({ ok: false, msg: "Error al validar la sesión" });
  }
};