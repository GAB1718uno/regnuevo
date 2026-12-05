import { NextFunction, Request, Response } from "express";
import Usuario from "../models/usuario";

export const validarAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const usuario = await Usuario.findByPk(req.user?.id, {
      attributes: ["id", "rol"],
    });

    if (!usuario) {
      return res.status(401).json({ ok: false, msg: "No autenticado" });
    }

    if (usuario.rol?.trim().toLowerCase() !== "admin") {
      return res.status(403).json({ ok: false, msg: "Permisos insuficientes" });
    }

    return next();
  } catch {
    return res.status(500).json({ ok: false, msg: "Error al comprobar permisos" });
  }
};
