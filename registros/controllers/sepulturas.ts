import { v4 } from "uuid";
import db from "../db/connection";
import Sepultura from "../models/sepultura";
import Fallecido from "../models/fallecido";
import Usuario, { IUser } from "../models/usuario";
import { Request, Response } from "express";
import fs from "fs";
import path from "path";
import { actualizarFileCloudinary } from "./uploads";
import { validarExtensionCorte } from "../helpers/validarExtensionCorte";
import { isAdminRole, ROLE_TITULAR } from "../helpers/roles";
import { v2 as cloudinary } from "cloudinary";
import { Op } from "sequelize";
import { FindOptions } from 'sequelize';

export const obtenerSepulturaCribada = async (req: Request, res: Response) => {
  const busqueda = req.params.termino;
  const [calle, numero] = busqueda.split(",");

  const sepulturas = await Sepultura.findAll({
    limit: 10,
    where: {
      calle: {
        [Op.like]: "%" + calle.trim() + "%",
      },
      numero: numero
        ? {
            [Op.like]: "%" + numero.trim() + "%",
          }
        : "",
    }
  });

  console.log(sepulturas)

  res.json(sepulturas);

  /* res.status(400).json({
            msg: `Hable con el Administrador`
        }) */
};

export const crearSepulturaCloudinary = async (req: Request, res: Response) => {
  const body = req.body;
  const tipo = req.params.tipo;

  // Procesar la carga de la imagen
  const file: any = req.files?.file;

  const validando = validarExtensionCorte(file);
  if (!validando) {
    console.log("llego hasta aqui");
    res.status(404).json({
      ok: true,
      msg: "La extension no es válida",
    });
  } else {
    //actualizarImagenCloudinary(id, tipo, nombreArchivo, body)

    try {
      //Cloudinary comprobar path y nombre
      const tempFilePath: any = req.files?.file;
      console.log(tempFilePath.tempFilePath);
      const { secure_url } = await cloudinary.uploader.upload(
        tempFilePath.tempFilePath
      );
      body.avatar = secure_url;

      const sepultura = Sepultura.build(body);
      await sepultura.save();
      console.log("Sepultura creada en base de datos y archivo en Cloudinary");
      res.json(sepultura);
    } catch (error) {
      console.log(error);
      res.status(500).json({
        msg: `Hable con el Administrador`,
      });
    }
  }
};

/* export const obtenerFallecidosPorSepultura = async (
  req: Request,
  res: Response
) => {
  const { id } = req.params;

  // Validación básica del ID
  if (!id || isNaN(Number(id))) {
    return res.status(400).json({
      ok: false,
      msg: 'El ID de la sepultura debe ser un número válido',
    });
  }

  try {
    // Opciones de la consulta
    options:Findoptions = {
      where: { sepulturaId: id },
      attributes: [
        'id',
        'nombre',
        'apellidos',
        'fechaFallecimiento',
        'avatar',
        'sepult',
        'sepulturaId',
        // Agrega otros campos que necesites
      ],
      order: [
        ['fechaFallecimiento', 'DESC'], // Ordenar por fecha de fallecimiento (más reciente primero)
      ],
    };

    const fallecidos = await Fallecido.findAll(options);

    if (fallecidos.length === 0) {
      return res.status(404).json({
        ok: false,
        msg: 'No se encontraron fallecidos para esta sepultura',
      });
    }

    return res.json({
      ok: true,
      count: fallecidos.length,
      fallecidos,
    });

  } catch (error) {
    console.error('Error en obtenerFallecidosPorSepultura:', error);
    return res.status(500).json({
      ok: false,
      msg: 'Error interno del servidor al obtener los fallecidos',
      error: process.env.NODE_ENV === 'development' ? error : null,
    });
  }
}; */


export const obtenerFallecidosPorSepultura = async (
  req: Request,
  res: Response
) => {
  const { id } = req.params;

  if (!id || isNaN(Number(id))) {
    return res.status(400).json({
      ok: false,
      msg: 'El ID de la sepultura debe ser un número válido',
    });
  }

  try {
    // Opciones sin tipo explícito pero con sintaxis correcta
    const options = {
      where: { sepulturaId: id },
      attributes: ['id', 'nombre', 'apellidos', 'fechaFallecimiento', 'avatar'],
      order: [['fechaFallecimiento', 'DESC']] as [string, string][], // Tipo explícito para order
    };

    const fallecidos = await Fallecido.findAll(options);

    // Resto del código...
  } catch (error) {
    // Manejo de errores
  }
};


export const obtenerFallecidosSepultura = async (
  req: Request,
  res: Response
) => {
  const { id } = req.params;

  try {
    const fallecidossepultura = await Fallecido.findAll({
      where: { sepulturaId: id },
    });
    return res.json(fallecidossepultura);
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      msg: `Hable con el Administrador`,
    });
  }
};

export const obtenerMisSepulturas = async (req: Request, res: Response) => {
  const userId = Number(req.user?.id);
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    return res.status(401).json({ ok: false, msg: "No autenticado" });
  }

  try {
    const sepulturas = await Sepultura.findAll({
      where: { titularId: userId },
      order: [["id", "ASC"]],
    });
    return res.json(sepulturas);
  } catch (error) {
    console.error("Error al obtener sepulturas del titular:", error);
    return res.status(500).json({ ok: false, msg: "No se pudieron obtener tus sepulturas" });
  }
};

export const asignarTitularSepultura = async (req: Request, res: Response) => {
  const sepulturaId = Number(req.params.id);
  const rawTitularId = req.body?.titularId;
  const titularId = rawTitularId === null ? null : Number(rawTitularId);

  if (!Number.isSafeInteger(sepulturaId) || sepulturaId <= 0) {
    return res.status(400).json({ ok: false, msg: "Identificador de sepultura no válido" });
  }
  if (titularId !== null && (!Number.isSafeInteger(titularId) || titularId <= 0)) {
    return res.status(400).json({ ok: false, msg: "Identificador de usuario titular no válido" });
  }

  try {
    const result = await db.transaction(async (transaction) => {
      const sepultura = await Sepultura.findByPk(sepulturaId, { transaction });
      if (!sepultura) {
        return { status: 404 as const, msg: "No existe la sepultura indicada" };
      }

      let titularUsuario: IUser | null = null;
      if (titularId !== null) {
        const usuario = await Usuario.findByPk(titularId, { transaction });
        if (!usuario) {
          return { status: 404 as const, msg: "No existe el usuario indicado" };
        }
        if (String(usuario.estado) === "0") {
          return { status: 400 as const, msg: "El usuario seleccionado está desactivado" };
        }
        const currentRole = usuario.rol?.trim().toLowerCase() ?? "";
        if (!currentRole || currentRole === "rolusuario") {
          await usuario.update({ rol: ROLE_TITULAR }, { transaction });
        }
        titularUsuario = usuario;
      }

      await sepultura.update({ titularId }, { transaction });
      return {
        status: 200 as const,
        sepultura: {
          id: String(sepultura.id),
          mapFid: sepultura.mapFid ?? null,
          titularId: sepultura.titularId ?? null,
          calle: sepultura.calle,
          numero: sepultura.numero,
          avatar: sepultura.avatar,
          tipo: sepultura.tipo,
        },
        titular: titularUsuario
          ? {
              id: titularUsuario.id,
              usuario: titularUsuario.usuario,
              email: titularUsuario.email,
              rol: titularUsuario.rol,
            }
          : null,
      };
    });

    if (result.status !== 200) {
      return res.status(result.status).json({ ok: false, msg: result.msg });
    }

    return res.json({
      ok: true,
      sepultura: result.sepultura,
      titular: result.titular,
    });
  } catch (error) {
    console.error("Error al asignar titular a la sepultura:", error);
    return res.status(500).json({ ok: false, msg: "No se pudo asignar el titular a la sepultura" });
  }
};

export const actualizarSepultura = async (req: Request, res: Response) => {
  const sepulturaId = Number(req.params.id);
  if (!Number.isSafeInteger(sepulturaId) || sepulturaId <= 0) {
    return res.status(400).json({ ok: false, msg: "Identificador de sepultura no válido" });
  }

  try {
    const sepultura = await Sepultura.findByPk(sepulturaId);
    if (!sepultura) {
      return res.status(404).json({
        ok: false,
        msg: "No existe sepultura con el ID",
      });
    }

    const updates: Record<string, unknown> = {};
    if (typeof req.body?.tipo === "string" && req.body.tipo.trim()) {
      updates.tipo = req.body.tipo.trim();
    }
    if (isAdminRole(req.user?.rol)) {
      if (typeof req.body?.calle === "string") updates.calle = req.body.calle.trim();
      if (typeof req.body?.numero === "string") updates.numero = req.body.numero.trim();
    }

    const rawFile = req.files?.file;
    const file = Array.isArray(rawFile) ? rawFile[0] : rawFile;
    if (file) {
      if (!validarExtensionCorte(file)) {
        return res.status(400).json({
          ok: false,
          msg: "Extensión de archivo no permitida",
        });
      }

      const cloudName = process.env.CLOUD_NAME?.trim();
      const apiKey = process.env.CLOUD_KEY?.trim() || process.env.API_KEY?.trim();
      const apiSecret = process.env.CLOUD_SECRET?.trim() || process.env.API_SECRET?.trim();
      if (cloudName && apiKey && apiSecret) {
        cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret });
        const { secure_url } = await cloudinary.uploader.upload(file.tempFilePath, {
          folder: "cementerio/sepulturas",
        });
        updates.avatar = secure_url;
      } else {
        const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
        const nombreArchivo = `${v4()}.${ext}`;
        const destDir = path.resolve("./uploads/sepulturas");
        fs.mkdirSync(destDir, { recursive: true });
        await file.mv(path.join(destDir, nombreArchivo));
        updates.avatar = nombreArchivo;
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ ok: false, msg: "No se enviaron cambios válidos para la sepultura" });
    }

    await sepultura.update(updates);
    return res.json({ ok: true, sepultura });
  } catch (error) {
    console.error("Error al actualizar sepultura:", error);
    return res.status(500).json({
      ok: false,
      msg: "No se pudo actualizar la sepultura",
    });
  }
};

export const actualizarUbicacionSepultura = async (req: Request, res: Response) => {
  const sepulturaId = Number(req.params.id);
  const calle = typeof req.body?.calle === "string" ? req.body.calle.trim() : "";
  const numero = typeof req.body?.numero === "string" ? req.body.numero.trim() : "";

  if (!Number.isSafeInteger(sepulturaId) || sepulturaId <= 0) {
    return res.status(400).json({ ok: false, msg: "Identificador de sepultura no válido" });
  }
  if (!calle || calle.length > 150 || !numero || numero.length > 50) {
    return res.status(400).json({ ok: false, msg: "La calle y el número no son válidos" });
  }

  try {
    const result = await db.transaction(async (transaction) => {
      const sepultura = await Sepultura.findByPk(sepulturaId, { transaction });
      if (!sepultura) {
        return { status: 404 as const };
      }

      await sepultura.update({ calle, numero }, { transaction });
      await Fallecido.update(
        { sepult: `${calle}, ${numero}` },
        { where: { sepulturaId }, transaction }
      );

      return {
        status: 200 as const,
        sepultura: {
          id: String(sepultura.id),
          mapFid: sepultura.mapFid,
          titularId: sepultura.titularId ?? null,
          calle: sepultura.calle,
          numero: sepultura.numero,
        },
      };
    });

    if (result.status === 404) {
      return res.status(404).json({
        ok: false,
        msg: "No existe un registro de sepultura vinculado a este polígono",
      });
    }

    return res.json({
      ok: true,
      sepultura: result.sepultura,
    });
  } catch (error) {
    console.error("Error al actualizar la ubicación de la sepultura:", error);
    return res.status(500).json({ ok: false, msg: "No se pudo guardar la ubicación de la sepultura" });
  }
};

export const asignarSepulturaMapa = async (req: Request, res: Response) => {
  const sepulturaId = Number(req.params.id);
  const mapFid = req.body?.mapFid === null ? null : Number(req.body?.mapFid);

  if (!Number.isSafeInteger(sepulturaId) || sepulturaId <= 0) {
    return res.status(400).json({ ok: false, msg: "Identificador de sepultura no válido" });
  }
  if (mapFid !== null && (!Number.isSafeInteger(mapFid) || mapFid <= 0)) {
    return res.status(400).json({ ok: false, msg: "Identificador de polígono no válido" });
  }

  try {
    const sepultura = await Sepultura.findByPk(sepulturaId);
    if (!sepultura) {
      return res.status(404).json({ ok: false, msg: "No existe la sepultura indicada" });
    }

    if (mapFid !== null) {
      const existingLink = await Sepultura.findOne({
        where: { mapFid, id: { [Op.ne]: sepulturaId } },
      });
      if (existingLink) {
        return res.status(409).json({
          ok: false,
          msg: "Este polígono ya está vinculado a otro registro. Desvincúlelo primero.",
        });
      }
    }

    await sepultura.update({ mapFid });
    return res.json({
      ok: true,
      sepultura: {
        id: String(sepultura.id),
        mapFid: sepultura.mapFid,
        titularId: sepultura.titularId ?? null,
        calle: sepultura.calle,
        numero: sepultura.numero,
        avatar: sepultura.avatar,
      },
    });
  } catch (error) {
    if (error instanceof Error && error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        ok: false,
        msg: "Este polígono ya está vinculado a otro registro.",
      });
    }
    console.error("Error al vincular la sepultura al mapa:", error);
    return res.status(500).json({ ok: false, msg: "No se pudo vincular la sepultura al mapa" });
  }
};

export const actualizarSepulturaCloudinary = async (req: any, res: any) => {
  const { body } = req;
  const { id } = req.params;

  //Validamos que exista un archivo en envio
  if (!req.files || Object.keys(req.files).length === 0) {
    return res.status(400).json({
      ok: false,
      msg: "No files were uploaded.",
    });
  }

  //Procesar archivo
  const file: any = req.files.file;
  console.log(file);
  const fileCortado = file.name.split(".");
  const extensionArchivo = fileCortado[fileCortado.length - 1];
  const extensionesValidas = ["png", "jpg", "jpeg", "svg", "gif"];

  if (!extensionesValidas.includes(extensionArchivo)) {
    return res.status(400).json({
      ok: false,
      msg: "Extension de archivo no permitida",
    });
  }

  //Generar nombre del archivo
  const nombreArchivo = `${v4()}.${extensionArchivo}`;

  console.log(file);
  console.log(nombreArchivo);
  const filename = nombreArchivo;

  //path de archivo
  const tipo = req.body.tipo;
  const path = `./uploads/${tipo}/${nombreArchivo}`;

  //Mover
  // Use the mv() method to place the file somewhere on your server
  file.mv(path, (err: any) => {
    if (err) {
      return res.status(500).json({
        ok: false,
        err,
      });
    }
  });

  try {
    const sepultura = await Sepultura.findByPk(id);
    console.log(sepultura);
    if (!sepultura) {
      return res.status(404).json({
        ok: false,
        msg: "No existe sepultura con el ID",
      });
    }

    body.avatar = nombreArchivo;

    await sepultura.update(body);
    return res.json(sepultura);
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      msg: `Hable con el Administrador`,
    });
  }
};

export const crearSepultura = async (req: any, res: any) => {
  const body = req.body;
  console.log(body);

  //Validamos que exista un archivo en envio
  if (!req.files || Object.keys(req.files).length === 0) {
    return res.status(400).json({
      ok: false,
      msg: "No files were uploaded.",
    });
  }

  //Procesar archivo
  const file: any = req.files.file;
  console.log(file);
  const fileCortado = file.name.split(".");
  const extensionArchivo = fileCortado[fileCortado.length - 1];
  const extensionesValidas = ["png", "jpg", "jpeg", "svg", "gif"];

  if (!extensionesValidas.includes(extensionArchivo)) {
    return res.status(400).json({
      ok: false,
      msg: "Extension de archivo no permitida",
    });
  }

  //Generar nombre del archivo
  const nombreArchivo = `${v4()}.${extensionArchivo}`;

  console.log(file);
  console.log(nombreArchivo);

  //path de archivo
  const tipo = req.body.tipo;
  const path = `./uploads/${tipo}/${nombreArchivo}`;
  //const path = `http://167.71.36.17:3000/uploads/${tipo}/${nombreArchivo}`;
  console.log(path);

  //Mover
  // Use the mv() method to place the file somewhere on your server
  file.mv(path, (err: any) => {
    if (err) {
      return res.status(500).json({
        ok: false,
        err,
      });
    }

    res.status(200).json({
      ok: true,
      msg: "Archivo Creado con exito",
    });
  });

  body.tipo = tipo;
  body.avatar = nombreArchivo;

  try {
    const sepultura = Sepultura.build(body);
    await sepultura.save();
    console.log("Sepultura creada con exito");
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      msg: `Hable con el Administrador`,
    });
  }
};

export const deleteSepultura = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const sepultura = await Sepultura.findByPk(id);
    if (!sepultura) {
      return res.status(404).json({
        ok: false,
        msg: "No existe sepultura con el ID: " + id,
      });
    }

    let tipo: any = sepultura.tipo;
    let avatar: any = sepultura.avatar;

    //eliminar la imagen de la BD
    const path = `./uploads/${tipo}/${avatar}`;
    console.log(path);

    if (fs.existsSync(path)) {
      fs.unlinkSync(path);
    }

    await sepultura.destroy();
    return res.json({
      ok: true,
      msg: "Se ha eliminado de la Base de Datos lo abajo especificado: ",
      sepultura,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      msg: `Hable con el Administrador`,
    });
  }
};

export const obtenerSepulturas = async (req: Request, res: Response) => {
  try {
    const sepultura = await Sepultura.findAll();
    if (sepultura.length === 0) {
      return res.status(404).json({
        ok: false,
        msg: "No existe sepulturas en la Base de Datos",
      });
    }
    return res.json(sepultura);
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      msg: `Hable con el Administrador`,
    });
  }
};

export const obtenerSepultura = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const sepultura = await Sepultura.findByPk(id);
    if (!sepultura) {
      return res.status(404).json({
        ok: false,
        msg: "No existe usuario con el ID: " + id,
      });
    }

    return res.json(sepultura);
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      msg: `Hable con el Administrador`,
    });
  }
};
