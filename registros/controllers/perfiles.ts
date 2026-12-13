import { Request, Response } from 'express';
import { v2 as cloudinary } from 'cloudinary'
import { validarExtensionCorte } from '../helpers/validarExtensionCorte';
import Perfil from '../models/perfiles';

function configureCloudinary(): boolean {
    const cloudName = process.env.CLOUD_NAME?.trim();
    const apiKey = process.env.CLOUD_KEY?.trim() || process.env.API_KEY?.trim();
    const apiSecret = process.env.CLOUD_SECRET?.trim() || process.env.API_SECRET?.trim();
    if (!cloudName || !apiKey || !apiSecret) return false;
    cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret });
    return true;
}

type ProfileData = {
    nombreUsuario?: string;
    nombre?: string;
    apellidos?: string;
    identidad?: string;
    nacimiento?: Date;
    direccion?: string;
    genero?: string;
    avatar?: string;
    usuarioId?: string;
};

const profileDataFrom = (body: Record<string, unknown>): ProfileData => {
    const data: ProfileData = {};
    for (const field of ["nombreUsuario", "nombre", "apellidos", "identidad", "direccion", "genero"] as const) {
        if (typeof body[field] === "string") {
            data[field] = (body[field] as string).trim();
        }
    }
    if (typeof body.nacimiento === "string") {
        const date = new Date(body.nacimiento);
        if (!Number.isNaN(date.getTime())) data.nacimiento = date;
    }

    return data;
};

export const obtenerPerfiles = async (req: Request, res: Response) => {

const perfiles = await Perfil.findAll();

    res.json(perfiles)

}

export const obtenerPerfilPorId = async (req: Request, res: Response) => {

    const { id } = req.params;

    const perfil = await Perfil.findByPk( id );

     try {
    if(perfil) {
       

            res.json(perfil)
            /* res.status(200).json({ 
                ok:true,
                usuario
                }) */
            
        
        
    } else {
        res.status(404).json({
            msg: `No existe perfil para el usuario con este ID`
        })
    }
} catch (error) {
        
            res.status(500).json({
                msg: `Hable con administrador`
            })
        }

}

export const actualizarPerfilCloudinary = async (req: Request, res: Response) => {
    try {
        const perfilUsuario = await Perfil.findByPk(req.params.id);
        if (!perfilUsuario) {
            return res.status(404).json({ ok: false, msg: "No existe perfil del usuario" });
        }

        const profileData = profileDataFrom(req.body ?? {});
        const file: any = req.files?.file;
        if (file) {
            if (!validarExtensionCorte(file)) {
                return res.status(400).json({ ok: false, msg: "La imagen no es válida" });
            }
            if (!configureCloudinary()) {
                return res.status(503).json({ ok: false, msg: "El almacenamiento de imágenes no está configurado" });
            }
            const { secure_url } = await cloudinary.uploader.upload(file.tempFilePath);
            profileData.avatar = secure_url;
        }

        await perfilUsuario.update(profileData);
        return res.json({
            ok: true,
            uid: perfilUsuario.id,
            usuario: perfilUsuario.nombreUsuario,
            nombre: perfilUsuario.nombre,
            avatar: perfilUsuario.avatar,
        });
    } catch (error) {
        console.error("Error al actualizar perfil:", error);
        return res.status(500).json({ ok: false, msg: "No se pudo actualizar el perfil" });
    }
}

export const crearPerfilCloudinary = async (req: Request, res: Response) => {
    const userId = req.user?.id;
    if (!userId) {
        return res.status(401).json({ ok: false, msg: "No autenticado" });
    }

    try {
        const existingProfile = await Perfil.findOne({ where: { usuarioId: userId } });
        if (existingProfile) {
            return res.status(409).json({ ok: false, msg: "El perfil ya existe" });
        }

        const profileData = profileDataFrom(req.body ?? {});
        const file: any = req.files?.file;
        if (file) {
            if (!validarExtensionCorte(file)) {
                return res.status(400).json({ ok: false, msg: "La imagen no es válida" });
            }
            if (!configureCloudinary()) {
                return res.status(503).json({ ok: false, msg: "El almacenamiento de imágenes no está configurado" });
            }
            const { secure_url } = await cloudinary.uploader.upload(file.tempFilePath);
            profileData.avatar = secure_url;
        }

        profileData.usuarioId = userId;
        const perfil = await Perfil.create(profileData);
        return res.status(201).json({ ok: true, perfil });
    } catch (error) {
        console.error("Error al crear perfil:", error);
        return res.status(500).json({ ok: false, msg: "No se pudo crear el perfil" });
    }
}

