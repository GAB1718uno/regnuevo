import Usuario from "../models/usuario"
import { NextFunction, Request, Response } from "express";

export const validarEmail = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const email = req.body?.email;
        if (email === undefined && req.params.id) {
            return next();
        }
        if (typeof email !== "string") {
            return res.status(400).json({ ok: false, msg: "Email no válido" });
        }

        const existingUser = await Usuario.findOne({ where: { email } });
        if (existingUser && String(existingUser.id) !== req.params.id) {
            return res.status(400).json({ ok: false, msg: "El email no está disponible" });
        }

        return next();
    } catch {
        return res.status(500).json({ ok: false, msg: "No se pudo validar el email" });
    }
}