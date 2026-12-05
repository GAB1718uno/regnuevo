import { Request, Response } from 'express';
import Usuario from '../models/usuario';
import * as bcrypt from 'bcrypt'
import generarJwt from '../helpers/jwt';

export const comprobarLogin = async (req:Request, res:Response) => {
    const { email, password } = req.body ?? {};
    if (typeof email !== "string" || typeof password !== "string") {
        return res.status(400).json({ ok: false, msg: "Credenciales no válidas" });
    }

    try {
        const usuario = await Usuario.findOne({ where: { email: email.trim().toLowerCase() } });
        const validPassword = usuario?.password
            ? await bcrypt.compare(password, usuario.password)
            : false;

        if (!usuario || !validPassword || String(usuario.estado) === "0") {
            return res.status(401).json({ ok: false, msg: "Credenciales no válidas" });
        }

        const token = await generarJwt(
            usuario.id!,
            usuario.usuario!,
            usuario.email!,
            usuario.avatar || ""
        );

        return res.status(200).json({
            ok: true,
            uid: usuario.id,
            name: usuario.usuario,
            email: usuario.email,
            avatar: usuario.avatar,
            token,
        });
    } catch (error) {
        console.error("Error al autenticar usuario:", error);
        return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
    }
}


export const revalidarToken = async (req: Request, res: Response) => {
    const uid = req.user?.id;
    if (!uid) {
        return res.status(401).json({ ok: false, msg: "No autenticado" });
    }

    try {
        const usuario = await Usuario.findByPk(uid);
        if (!usuario || String(usuario.estado) === "0") {
            return res.status(401).json({ ok: false, msg: "Sesión no válida" });
        }

        const token = await generarJwt(
            usuario.id!,
            usuario.usuario!,
            usuario.email!,
            usuario.avatar || ""
        );

        return res.status(200).json({
            ok: true,
            uid: usuario.id,
            name: usuario.usuario,
            email: usuario.email,
            avatar: usuario.avatar,
            token,
        });
    } catch (error) {
        console.error("Error al renovar sesión:", error);
        return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
    }
}



export const obtenerUsuarios = async (req: Request, res: Response) => {

const usuarios = await Usuario.findAll({ attributes: { exclude: ["password"] } });

    res.json(usuarios)

}

export const obtenerUsuario = async (req: Request, res: Response) => {

    const { id } = req.params;

    const usuario = await Usuario.findByPk(id, {
        attributes: { exclude: ["password"] },
    });

     try {
    if(usuario) {
       

            res.json(usuario)
            /* res.status(200).json({ 
                ok:true,
                usuario
                }) */
            
        
        
    } else {
        res.status(404).json({
            msg: `No existe un usuario con este ID`
        })
    }
} catch (error) {
        
            res.status(500).json({
                msg: `Hable con administrador`
            })
        }

}

export const crearUsuario = async (req: Request, res: Response) => {
    const { usuario: nombreUsuario, email, password } = req.body ?? {};
    if (
        typeof nombreUsuario !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string"
    ) {
        return res.status(400).json({ ok: false, msg: "Datos de registro no válidos" });
    }

    try {
        const usuario = await Usuario.create({
            usuario: nombreUsuario.trim(),
            email: email.trim().toLowerCase(),
            password: await bcrypt.hash(password, 10),
            rol: "rolUsuario",
            estado: "1",
        });
        const token = await generarJwt(
            usuario.id!,
            usuario.usuario!,
            usuario.email!,
            usuario.avatar || ""
        );

        return res.status(201).json({
            ok: true,
            msg: "Usuario creado con éxito",
            uid: usuario.id,
            name: usuario.usuario,
            email: usuario.email,
            avatar: usuario.avatar,
            token,
        });
    } catch (error) {
        console.error("Error al crear usuario:", error);
        return res.status(500).json({
            ok: false,
            msg: "No se pudo completar el registro",
        });
    }
}

export const actualizarUsuario = async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
        const usuario = await Usuario.findByPk(id);
        if (!usuario) {
            return res.status(404).json({ ok: false, msg: "No existe usuario con el ID" });
        }

        const updates: {
            usuario?: string;
            email?: string;
            password?: string;
            rol?: string;
            estado?: string;
        } = {};
        const { usuario: nombreUsuario, email, password, rol, estado } = req.body;

        if (nombreUsuario !== undefined) updates.usuario = nombreUsuario.trim();
        if (email !== undefined) updates.email = email.trim().toLowerCase();
        if (password) updates.password = await bcrypt.hash(password, 10);
        if (rol !== undefined) updates.rol = rol;
        if (estado !== undefined) updates.estado = String(estado);

        await usuario.update(updates);
        usuario.password = undefined;
        return res.json(usuario);
    } catch (error) {
        console.error("Error al actualizar usuario:", error);
        return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
    }
}

export const actualizarAvatar = async (req: Request, res: Response) => {
    const userId = req.user?.id;
    const { avatar } = req.body ?? {};
    if (!userId || typeof avatar !== "string") {
        return res.status(400).json({ ok: false, msg: "Avatar no válido" });
    }

    try {
        const usuario = await Usuario.findByPk(userId);
        if (!usuario) {
            return res.status(404).json({ ok: false, msg: "No existe el usuario" });
        }

        await usuario.update({ avatar });
        return res.json({ ok: true, avatar: usuario.avatar });
    } catch (error) {
        console.error("Error al actualizar avatar:", error);
        return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
    }
}

export const actualizarPassword = async (req: Request, res: Response) => {
    const userId = req.user?.id;
    const { password } = req.body ?? {};
    if (!userId || typeof password !== "string") {
        return res.status(400).json({ ok: false, msg: "Contraseña no válida" });
    }

    try {
        const usuario = await Usuario.findByPk(userId);
        if (!usuario) {
            return res.status(404).json({ ok: false, msg: "No existe el usuario" });
        }

        await usuario.update({ password: await bcrypt.hash(password, 10) });
        return res.json({ ok: true });
    } catch (error) {
        console.error("Error al actualizar contraseña:", error);
        return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
    }
}

export const deleteUsuario = async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
        const usuario = await Usuario.findByPk(id);
        if (!usuario) {
            return res.status(404).json({ ok: false, msg: "No existe el usuario" });
        }

        const deletedUser = {
            id: usuario.id,
            usuario: usuario.usuario,
            email: usuario.email,
        };
        await usuario.destroy();
        return res.json(deletedUser);
    } catch (error) {
        console.error("Error al eliminar usuario:", error);
        return res.status(500).json({ ok: false, msg: "Error interno del servidor" });
    }
}
