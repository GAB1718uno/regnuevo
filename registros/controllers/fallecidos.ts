import { Request, Response } from "express";
import { Op } from "sequelize";
import { validarExtensionCorte } from "../helpers/validarExtensionCorte";
import { isAdminRole } from "../helpers/roles";
import Fallecido from "../models/fallecido";
import Favorito from "../models/favoritos";
import Sepultura from "../models/sepultura";
import db from "../db/connection";
import { v2 as cloudinary } from "cloudinary";
import actualizarImagenCloudinary from "../helpers/actualizar-imagen-cloudinary";



export const obtenerFallecidosPorSepulturaReserva = async (
  req: Request,
  res: Response
) => {
  const { id } = req.params;
  console.log(JSON.stringify(req.params))

  try {
    const fallecidos = await Fallecido.findAll({
      where: { sepulturaId: Number(id) }, // Asegurar que es número
      /* attributes: ['id', 'nombre', 'apellidos', 'fechaFallecimiento', 'avatar'], */
      order: [
        ['name', 'DESC'] // Formato correcto para order
      ],
    });

    console.log(fallecidos)
    return res.json({
      success: true,
      data: fallecidos,
      count: fallecidos.length
    
    });

  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener fallecidos'
    });
  }
};


export const obtenerFallecidosPorSepultura = async (req: Request, res: Response) => {
  const calle = decodeURIComponent(req.params.calle);
  const numero = decodeURIComponent(req.params.numero);
  console.log(calle, numero)

  const sepult = calle + ", " + numero;

  try {
    const fallecidos = await Fallecido.findAll({
      where: { sepult: sepult},
      order: [['name', 'DESC']],
    });

    // Enviar directamente el array sin envolverlo en otro objeto
    return res.json(fallecidos);

  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({ error: 'Error al obtener fallecidos' });
  }
};



export const obtenerRelacionado = async (req: Request, res: Response) => {
  const { sepult } = req.params;
  const { sepulturaId } = req.params;

  console.log("LA SEPULTURA ES LA DE LA CALLE: " + sepult);

  const muerto = await Fallecido.findAll({
    where: {
      //sepulturaId:sepulturaId
      sepult: sepult,
    },
  });

  try {
    if (!sepult) {
      res.json(muerto);
    }
    return res.json(muerto);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      msg: `Hable con el Administrador`,
    });
  }
};


export const getFallecidosCribaNyA = async (req: Request, res: Response) => {
  // Supongamos que recibes los parámetros como params query strings
  // Ejemplo: /api/fallecidos?nombre=Geronimo&apellido=alc
  const nombreRecogido = decodeURIComponent(req.params.nombre);
  const apellidos = decodeURIComponent(req.params.apellidos);
  console.log(nombreRecogido, apellidos)

  // Se arma la cláusula where en base a los parámetros recibidos
  let whereClause = {};

  if (nombreRecogido !== "todos" && apellidos !== "todos") {
    console.log("Estamos en la "+nombreRecogido,apellidos)
    // Si se pasan ambos, se filtra en ambos campos
    whereClause = {
      name: { [Op.like]: "%" + nombreRecogido + "%" },
      apellidos: { [Op.like]: "%" + apellidos + "%" },
    };
  } else if (nombreRecogido !== "todos") {
    // Si solo se pasa nombre, se filtra solo en nombres
    
    console.log(nombreRecogido)
    whereClause = {
      name: { [Op.like]: "%" + nombreRecogido + "%" },
      
    };
  } else if (apellidos !== "todos") {
    // Si solo se pasa apellido, se filtra solo en apellidos
    whereClause = {
      apellidos: { [Op.like]: "%" + apellidos + "%" },
    };
  }

  const fallecidos = await Fallecido.findAll({
    limit: 10,
       where: whereClause,
  });

  res.json(fallecidos);
};





















export const getFallecidosCriba = async (req: Request, res: Response) => {
  const tipo = req.params.tipo;
  const busqueda = req.params.termino;
  console.log(tipo, busqueda)

  switch (tipo) {
    case "apellido":
      const fallecidos = await Fallecido.findAll({
        limit: 10,
        where: {
          apellidos: {
            [Op.like]: "%" + busqueda + "%",
          },
        },
      });

      res.json(fallecidos);

      break;
    case "sepultura":
      const fallecidosSep = await Fallecido.findAll({
        limit: 10,
        where: {
          sepult: {
            [Op.like]: "%" + busqueda + "%",
          },
        },
      });
      res.json(fallecidosSep);

      break;

    default:
      res.status(400).json({
        msg: `Hable con el Administrador`,
      });
  }
};

export const getFallecidos = async (req: Request, res: Response) => {
console.log("Paramnetros recibidos: "+ JSON.stringify(req.params, null, 2))

  console.log("El valor de pageSize es actualmente: " + req.params.pageSize);

  let pageSize = parseInt(req.params.pageSize) || 20;

  console.log("El valor de pageSize es ahora: " + pageSize);

  let page = parseInt(req.params.page) || 1;

  if (isNaN(pageSize) || pageSize <= 0) {
    return res
      .status(400)
      .json({
        error:
          'El parámetro "pageSize" debe ser un número entero mayor que cero',
      });
  }

  if (isNaN(page) || page <= 0) {
    page = 1;
  }

  const offset = (page - 1) * pageSize;
  console.log(page);

  const fallecidos = await Fallecido.findAndCountAll({
    order: [["fallecio", "DESC"]],
    limit: pageSize,
    offset,
  });

  res.json(fallecidos);
};

//Obtener fallecidos por limite
/* export const getFallecidos = async (req: Request, res: Response) => {
    const limit = parseInt(req.params.limit);
    const offset = parseInt(req.params.offset);

    
    const fallecidos = await Fallecido.findAll({
        order: [['fallecio', 'DESC']],
        limit,
        offset
    });

    res.json(fallecidos)

} */

// Obtener fallecidos de forma normal
export const getFallecidosTodos = async (req: Request, res: Response) => {
  const fallecidos = await Fallecido.findAll();
  res.json(fallecidos);
};

export const getFallecido = async (req: Request, res: Response) => {
  const { id } = req.params;
  const fallecidos = await Fallecido.findByPk(id);
  res.json(fallecidos);
};

function configureCloudinaryIfPresent(): boolean {
  const cloudName = process.env.CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUD_KEY?.trim() || process.env.API_KEY?.trim();
  const apiSecret = process.env.CLOUD_SECRET?.trim() || process.env.API_SECRET?.trim();
  if (!cloudName || !apiKey || !apiSecret) return false;
  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret });
  return true;
}

export const crearFallecidoCloudinary = async (req: Request, res: Response) => {
  const body = req.body ?? {};
  const name = typeof body.name === "string" ? body.name.trim() || null : null;
  const apellidos = typeof body.apellidos === "string" ? body.apellidos.trim() || null : null;
  if (!name && !apellidos) {
    return res.status(400).json({ ok: false, msg: "Debe indicar al menos nombre o apellidos" });
  }

  const rawFile = req.files?.file;
  const file = Array.isArray(rawFile) ? rawFile[0] : rawFile;

  try {
    let photoUrl: string | null = typeof body.url === "string" ? body.url.trim() || null : null;
    if (file) {
      if (!validarExtensionCorte(file)) {
        return res.status(400).json({ ok: false, msg: "La extensión de imagen no es válida" });
      }
      if (!configureCloudinaryIfPresent()) {
        return res.status(503).json({ ok: false, msg: "El almacenamiento de imágenes no está configurado" });
      }
      const { secure_url } = await cloudinary.uploader.upload(file.tempFilePath, {
        folder: "cementerio/fallecidos",
      });
      photoUrl = secure_url;
    }

    const parsedSepulturaId =
      body.sepulturaId !== undefined && body.sepulturaId !== null && String(body.sepulturaId).trim() !== ""
        ? Number(body.sepulturaId)
        : null;
    if (parsedSepulturaId !== null && (!Number.isSafeInteger(parsedSepulturaId) || parsedSepulturaId <= 0)) {
      return res.status(400).json({ ok: false, msg: "Identificador de sepultura no válido" });
    }

    let sepult = typeof body.sepult === "string" ? body.sepult.trim() || null : null;
    if (parsedSepulturaId && !sepult) {
      const sepultura = await Sepultura.findByPk(parsedSepulturaId, {
        attributes: ["id", "calle", "numero"],
      });
      if (sepultura) {
        sepult = [sepultura.calle, sepultura.numero].filter(Boolean).join(", ") || null;
      }
    }

    const rawAgeYears = body.ageYears;
    const ageYears =
      rawAgeYears !== undefined && rawAgeYears !== null && String(rawAgeYears).trim() !== ""
        ? Number(rawAgeYears)
        : null;

    const fallecido = await Fallecido.create({
      name,
      apellidos,
      nacio: typeof body.nacio === "string" ? body.nacio.trim() || null : null,
      birthDateIso: typeof body.birthDateIso === "string" ? body.birthDateIso.trim() || null : null,
      fallecio: typeof body.fallecio === "string" ? body.fallecio.trim() || null : null,
      deathDateIso: typeof body.deathDateIso === "string" ? body.deathDateIso.trim() || null : null,
      age: typeof body.age === "string" ? body.age.trim() || null : null,
      ageYears: ageYears !== null && Number.isInteger(ageYears) && ageYears >= 0 ? ageYears : null,
      epitaph: typeof body.epitaph === "string" ? body.epitaph.trim() || null : null,
      mote: typeof body.mote === "string" ? body.mote.trim() || null : null,
      url: photoUrl,
      url2: typeof body.url2 === "string" ? body.url2.trim() || null : null,
      sepult,
      sepulturaId: parsedSepulturaId,
    });

    return res.status(201).json(fallecido);
  } catch (error) {
    console.error("Error al crear fallecido:", error);
    return res.status(500).json({ ok: false, msg: "No se pudo crear el fallecido" });
  }
};

export const postFallecidos = async (req: Request, res: Response) => {
  const { body } = req;
  console.log(body);

  try {
    const fallecidos = Fallecido.build(body);
    await fallecidos.save();
    console.log("Fallecido creado en base de datos");
    res.json(fallecidos);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      msg: `Hable con el Administrador`,
    });
  }
};

export const actulizarFallecidoFavorito = async ( req: Request, res: Response) => {
  const body = req.body;
  const id = req.params.id;

  try {
    const fallecido = await Fallecido.findByPk(id);
    if (!fallecido) {
      return res.status(404).json({
        ok: false,
        msg: "No existe ningun fallecido con el id " + id,
      });
    }

    await fallecido.update(body);
    res.json(fallecido);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      msg: `Hable con el Administrador`,
    });
  }

}





export const actualizarFallecidoCloudinary = async (
  req: Request,
  res: Response
) => {
  const body = req.body ?? {};
  const tipo = req.params.tipo;
  const id = req.params.id;

  const rawFile = req.files?.file;
  const file = Array.isArray(rawFile) ? rawFile[0] : rawFile;
  if (!file || !validarExtensionCorte(file)) {
    return res.status(400).json({
      ok: false,
      msg: "La extensión de imagen no es válida",
    });
  }
  if (!configureCloudinaryIfPresent()) {
    return res.status(503).json({
      ok: false,
      msg: "El almacenamiento de imágenes no está configurado",
    });
  }

  try {
    const { secure_url } = await cloudinary.uploader.upload(file.tempFilePath, {
      folder: `cementerio/${tipo.toLowerCase()}`,
    });
    const safeBody: Record<string, unknown> = {};
    if (typeof body.name === "string") safeBody.name = body.name.trim() || null;
    if (typeof body.apellidos === "string") safeBody.apellidos = body.apellidos.trim() || null;
    await actualizarImagenCloudinary(id, tipo, secure_url, safeBody);
    return res.json({ ok: true, url: secure_url });
  } catch (error) {
    console.error("Error al actualizar imagen en Cloudinary:", error);
    return res.status(500).json({ ok: false, msg: "No se pudo actualizar la imagen" });
  }
};

export const putFallecido = async (req: Request, res: Response) => {
  const fallecidoId = Number(req.params.id);
  if (!Number.isSafeInteger(fallecidoId) || fallecidoId <= 0) {
    return res.status(400).json({ ok: false, msg: "Identificador de fallecido no válido" });
  }

  const body = req.body ?? {};
  try {
    const fallecido = await Fallecido.findByPk(fallecidoId);
    if (!fallecido) {
      return res.status(404).json({
        ok: false,
        msg: "No existe ningún fallecido con el id " + fallecidoId,
      });
    }

    const updates: Record<string, unknown> = {};
    const textFields = [
      "name",
      "apellidos",
      "nacio",
      "birthDateIso",
      "fallecio",
      "deathDateIso",
      "age",
      "epitaph",
      "mote",
    ] as const;
    for (const field of textFields) {
      if (field in body) {
        const val = body[field];
        if (val === null || typeof val === "string") {
          updates[field] = typeof val === "string" ? val.trim() || null : null;
        }
      }
    }
    if ("ageYears" in body) {
      const rawAge = body.ageYears;
      if (rawAge === null || rawAge === "") {
        updates.ageYears = null;
      } else {
        const parsed = Number(rawAge);
        if (!Number.isInteger(parsed) || parsed < 0) {
          return res.status(400).json({ ok: false, msg: "La edad en años debe ser un entero válido" });
        }
        updates.ageYears = parsed;
      }
    }
    if ("sepulturaId" in body) {
      if (!isAdminRole(req.user?.rol)) {
        return res.status(403).json({
          ok: false,
          msg: "Solo un administrador puede cambiar la sepultura vinculada",
        });
      }

      const rawSepulturaId = body.sepulturaId;
      if (rawSepulturaId === null) {
        updates.sepulturaId = null;
        updates.sepult = null;
        updates.url2 = null;
      } else {
        const sepulturaId =
          typeof rawSepulturaId === "number" ||
          (typeof rawSepulturaId === "string" && rawSepulturaId.trim() !== "")
            ? Number(rawSepulturaId)
            : Number.NaN;
        if (!Number.isSafeInteger(sepulturaId) || sepulturaId <= 0) {
          return res.status(400).json({
            ok: false,
            msg: "Identificador de sepultura no válido",
          });
        }

        const sepultura = await Sepultura.findByPk(sepulturaId, {
          attributes: ["id", "calle", "numero", "avatar"],
        });
        if (!sepultura) {
          return res.status(404).json({
            ok: false,
            msg: "La sepultura seleccionada no existe",
          });
        }

        updates.sepulturaId = sepulturaId;
        updates.sepult = [sepultura.calle, sepultura.numero].filter(Boolean).join(", ") || null;
        updates.url2 = sepultura.avatar ?? null;
      }
    }

    const nextName = "name" in updates ? (updates.name as string | null) : fallecido.name;
    const nextApellidos =
      "apellidos" in updates ? (updates.apellidos as string | null) : fallecido.apellidos;
    if (!nextName?.trim() && !nextApellidos?.trim()) {
      return res.status(400).json({
        ok: false,
        msg: "La ficha debe conservar al menos nombre o apellidos",
      });
    }

    await fallecido.update(updates);
    return res.json({ ok: true, fallecido });
  } catch (error) {
    console.error("Error al actualizar fallecido:", error);
    return res.status(500).json({
      ok: false,
      msg: "No se pudo actualizar el fallecido",
    });
  }
};

export const putFallecidoFavorito = async (req: Request, res: Response) => {
  const { body } = req;
  const { id } = req.params;

  try {
    const fallecido = await Fallecido.findByPk(id);
    if (!fallecido) {
      return res.status(404).json({
        ok: false,
        msg: "No existe ningun fallecido con el id " + id,
      });
    }

    await fallecido.update(body);
    res.json(fallecido);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      msg: `Hable con el Administrador`,
    });
  }
};

export const deleteFallecido = async (req: Request, res: Response) => {
  const fallecidoId = Number(req.params.id);
  if (!Number.isSafeInteger(fallecidoId) || fallecidoId <= 0) {
    return res.status(400).json({ ok: false, msg: "Identificador de fallecido no válido" });
  }

  try {
    const fallecido = await db.transaction(async (transaction) => {
      const currentFallecido = await Fallecido.findByPk(fallecidoId, { transaction });
      if (!currentFallecido) return null;

      await Favorito.destroy({
        where: { fallecidoId },
        transaction,
      });
      await currentFallecido.destroy({ transaction });
      return currentFallecido;
    });

    if (!fallecido) {
      return res.status(404).json({
        ok: false,
        msg: "No existe un fallecido con el ID indicado",
      });
    }

    return res.json({ ok: true, id: fallecidoId });
  } catch (error) {
    console.error("Error al eliminar fallecido y sus favoritos:", error);
    return res.status(500).json({
      ok: false,
      msg: "No se pudo eliminar el fallecido",
    });
  }
};
