import { NextFunction, Request, Response } from "express";
import Usuario from "../models/usuario";
import { isAdminRole } from "../helpers/roles";

export const validarAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const usuario = await Usuario.findByPk(req.user?.id, {
      attributes: ["id", "rol", "estado"],
    });

    if (!usuario || String(usuario.estado) === "0") {
      return res.status(401).json({ ok: false, msg: "No autenticado" });
    }

    if (!isAdminRole(usuario.rol)) {
      return res.status(403).json({ ok: false, msg: "Permisos insuficientes" });
    }

    if (req.user) {
      req.user.rol = usuario.rol ?? undefined;
    }

    return next();
  } catch {
    return res.status(500).json({ ok: false, msg: "Error al comprobar permisos" });
  }
};
