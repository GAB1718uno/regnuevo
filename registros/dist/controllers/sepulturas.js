"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.obtenerSepultura = exports.obtenerSepulturas = exports.deleteSepultura = exports.crearSepultura = exports.actualizarSepulturaCloudinary = exports.asignarSepulturaMapa = exports.actualizarUbicacionSepultura = exports.actualizarSepultura = exports.asignarTitularSepultura = exports.obtenerMisSepulturas = exports.obtenerFallecidosSepultura = exports.obtenerFallecidosPorSepultura = exports.crearSepulturaCloudinary = exports.obtenerSepulturaCribada = void 0;
const uuid_1 = require("uuid");
const connection_1 = __importDefault(require("../db/connection"));
const sepultura_1 = __importDefault(require("../models/sepultura"));
const fallecido_1 = __importDefault(require("../models/fallecido"));
const usuario_1 = __importDefault(require("../models/usuario"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const validarExtensionCorte_1 = require("../helpers/validarExtensionCorte");
const roles_1 = require("../helpers/roles");
const cloudinary_1 = require("cloudinary");
const sequelize_1 = require("sequelize");
const obtenerSepulturaCribada = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const busqueda = req.params.termino;
    const [calle, numero] = busqueda.split(",");
    const sepulturas = yield sepultura_1.default.findAll({
        limit: 10,
        where: {
            calle: {
                [sequelize_1.Op.like]: "%" + calle.trim() + "%",
            },
            numero: numero
                ? {
                    [sequelize_1.Op.like]: "%" + numero.trim() + "%",
                }
                : "",
        }
    });
    console.log(sepulturas);
    res.json(sepulturas);
    /* res.status(400).json({
              msg: `Hable con el Administrador`
          }) */
});
exports.obtenerSepulturaCribada = obtenerSepulturaCribada;
const crearSepulturaCloudinary = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const body = req.body;
    const tipo = req.params.tipo;
    // Procesar la carga de la imagen
    const file = (_a = req.files) === null || _a === void 0 ? void 0 : _a.file;
    const validando = (0, validarExtensionCorte_1.validarExtensionCorte)(file);
    if (!validando) {
        console.log("llego hasta aqui");
        res.status(404).json({
            ok: true,
            msg: "La extension no es válida",
        });
    }
    else {
        //actualizarImagenCloudinary(id, tipo, nombreArchivo, body)
        try {
            //Cloudinary comprobar path y nombre
            const tempFilePath = (_b = req.files) === null || _b === void 0 ? void 0 : _b.file;
            console.log(tempFilePath.tempFilePath);
            const { secure_url } = yield cloudinary_1.v2.uploader.upload(tempFilePath.tempFilePath);
            body.avatar = secure_url;
            const sepultura = sepultura_1.default.build(body);
            yield sepultura.save();
            console.log("Sepultura creada en base de datos y archivo en Cloudinary");
            res.json(sepultura);
        }
        catch (error) {
            console.log(error);
            res.status(500).json({
                msg: `Hable con el Administrador`,
            });
        }
    }
});
exports.crearSepulturaCloudinary = crearSepulturaCloudinary;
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
const obtenerFallecidosPorSepultura = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
            order: [['fechaFallecimiento', 'DESC']], // Tipo explícito para order
        };
        const fallecidos = yield fallecido_1.default.findAll(options);
        // Resto del código...
    }
    catch (error) {
        // Manejo de errores
    }
});
exports.obtenerFallecidosPorSepultura = obtenerFallecidosPorSepultura;
const obtenerFallecidosSepultura = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    try {
        const fallecidossepultura = yield fallecido_1.default.findAll({
            where: { sepulturaId: id },
        });
        return res.json(fallecidossepultura);
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({
            msg: `Hable con el Administrador`,
        });
    }
});
exports.obtenerFallecidosSepultura = obtenerFallecidosSepultura;
const obtenerMisSepulturas = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _c;
    const userId = Number((_c = req.user) === null || _c === void 0 ? void 0 : _c.id);
    if (!Number.isSafeInteger(userId) || userId <= 0) {
        return res.status(401).json({ ok: false, msg: "No autenticado" });
    }
    try {
        const sepulturas = yield sepultura_1.default.findAll({
            where: { titularId: userId },
            order: [["id", "ASC"]],
        });
        return res.json(sepulturas);
    }
    catch (error) {
        console.error("Error al obtener sepulturas del titular:", error);
        return res.status(500).json({ ok: false, msg: "No se pudieron obtener tus sepulturas" });
    }
});
exports.obtenerMisSepulturas = obtenerMisSepulturas;
const asignarTitularSepultura = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _d;
    const sepulturaId = Number(req.params.id);
    const rawTitularId = (_d = req.body) === null || _d === void 0 ? void 0 : _d.titularId;
    const titularId = rawTitularId === null ? null : Number(rawTitularId);
    if (!Number.isSafeInteger(sepulturaId) || sepulturaId <= 0) {
        return res.status(400).json({ ok: false, msg: "Identificador de sepultura no válido" });
    }
    if (titularId !== null && (!Number.isSafeInteger(titularId) || titularId <= 0)) {
        return res.status(400).json({ ok: false, msg: "Identificador de usuario titular no válido" });
    }
    try {
        const result = yield connection_1.default.transaction((transaction) => __awaiter(void 0, void 0, void 0, function* () {
            var _e, _f, _g, _h;
            const sepultura = yield sepultura_1.default.findByPk(sepulturaId, { transaction });
            if (!sepultura) {
                return { status: 404, msg: "No existe la sepultura indicada" };
            }
            let titularUsuario = null;
            if (titularId !== null) {
                const usuario = yield usuario_1.default.findByPk(titularId, { transaction });
                if (!usuario) {
                    return { status: 404, msg: "No existe el usuario indicado" };
                }
                if (String(usuario.estado) === "0") {
                    return { status: 400, msg: "El usuario seleccionado está desactivado" };
                }
                const currentRole = (_f = (_e = usuario.rol) === null || _e === void 0 ? void 0 : _e.trim().toLowerCase()) !== null && _f !== void 0 ? _f : "";
                if (!currentRole || currentRole === "rolusuario") {
                    yield usuario.update({ rol: roles_1.ROLE_TITULAR }, { transaction });
                }
                titularUsuario = usuario;
            }
            yield sepultura.update({ titularId }, { transaction });
            return {
                status: 200,
                sepultura: {
                    id: String(sepultura.id),
                    mapFid: (_g = sepultura.mapFid) !== null && _g !== void 0 ? _g : null,
                    titularId: (_h = sepultura.titularId) !== null && _h !== void 0 ? _h : null,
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
        }));
        if (result.status !== 200) {
            return res.status(result.status).json({ ok: false, msg: result.msg });
        }
        return res.json({
            ok: true,
            sepultura: result.sepultura,
            titular: result.titular,
        });
    }
    catch (error) {
        console.error("Error al asignar titular a la sepultura:", error);
        return res.status(500).json({ ok: false, msg: "No se pudo asignar el titular a la sepultura" });
    }
});
exports.asignarTitularSepultura = asignarTitularSepultura;
const actualizarSepultura = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u;
    const sepulturaId = Number(req.params.id);
    if (!Number.isSafeInteger(sepulturaId) || sepulturaId <= 0) {
        return res.status(400).json({ ok: false, msg: "Identificador de sepultura no válido" });
    }
    try {
        const sepultura = yield sepultura_1.default.findByPk(sepulturaId);
        if (!sepultura) {
            return res.status(404).json({
                ok: false,
                msg: "No existe sepultura con el ID",
            });
        }
        const updates = {};
        if (typeof ((_j = req.body) === null || _j === void 0 ? void 0 : _j.tipo) === "string" && req.body.tipo.trim()) {
            updates.tipo = req.body.tipo.trim();
        }
        if ((0, roles_1.isAdminRole)((_k = req.user) === null || _k === void 0 ? void 0 : _k.rol)) {
            if (typeof ((_l = req.body) === null || _l === void 0 ? void 0 : _l.calle) === "string")
                updates.calle = req.body.calle.trim();
            if (typeof ((_m = req.body) === null || _m === void 0 ? void 0 : _m.numero) === "string")
                updates.numero = req.body.numero.trim();
        }
        const rawFile = (_o = req.files) === null || _o === void 0 ? void 0 : _o.file;
        const file = Array.isArray(rawFile) ? rawFile[0] : rawFile;
        if (file) {
            if (!(0, validarExtensionCorte_1.validarExtensionCorte)(file)) {
                return res.status(400).json({
                    ok: false,
                    msg: "Extensión de archivo no permitida",
                });
            }
            const cloudName = (_p = process.env.CLOUD_NAME) === null || _p === void 0 ? void 0 : _p.trim();
            const apiKey = ((_q = process.env.CLOUD_KEY) === null || _q === void 0 ? void 0 : _q.trim()) || ((_r = process.env.API_KEY) === null || _r === void 0 ? void 0 : _r.trim());
            const apiSecret = ((_s = process.env.CLOUD_SECRET) === null || _s === void 0 ? void 0 : _s.trim()) || ((_t = process.env.API_SECRET) === null || _t === void 0 ? void 0 : _t.trim());
            if (cloudName && apiKey && apiSecret) {
                cloudinary_1.v2.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret });
                const { secure_url } = yield cloudinary_1.v2.uploader.upload(file.tempFilePath, {
                    folder: "cementerio/sepulturas",
                });
                updates.avatar = secure_url;
            }
            else {
                const ext = ((_u = file.name.split(".").pop()) === null || _u === void 0 ? void 0 : _u.toLowerCase()) || "jpg";
                const nombreArchivo = `${(0, uuid_1.v4)()}.${ext}`;
                const destDir = path_1.default.resolve("./uploads/sepulturas");
                fs_1.default.mkdirSync(destDir, { recursive: true });
                yield file.mv(path_1.default.join(destDir, nombreArchivo));
                updates.avatar = nombreArchivo;
            }
        }
        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ ok: false, msg: "No se enviaron cambios válidos para la sepultura" });
        }
        yield sepultura.update(updates);
        return res.json({ ok: true, sepultura });
    }
    catch (error) {
        console.error("Error al actualizar sepultura:", error);
        return res.status(500).json({
            ok: false,
            msg: "No se pudo actualizar la sepultura",
        });
    }
});
exports.actualizarSepultura = actualizarSepultura;
const actualizarUbicacionSepultura = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _v, _w;
    const sepulturaId = Number(req.params.id);
    const calle = typeof ((_v = req.body) === null || _v === void 0 ? void 0 : _v.calle) === "string" ? req.body.calle.trim() : "";
    const numero = typeof ((_w = req.body) === null || _w === void 0 ? void 0 : _w.numero) === "string" ? req.body.numero.trim() : "";
    if (!Number.isSafeInteger(sepulturaId) || sepulturaId <= 0) {
        return res.status(400).json({ ok: false, msg: "Identificador de sepultura no válido" });
    }
    if (!calle || calle.length > 150 || !numero || numero.length > 50) {
        return res.status(400).json({ ok: false, msg: "La calle y el número no son válidos" });
    }
    try {
        const result = yield connection_1.default.transaction((transaction) => __awaiter(void 0, void 0, void 0, function* () {
            var _x;
            const sepultura = yield sepultura_1.default.findByPk(sepulturaId, { transaction });
            if (!sepultura) {
                return { status: 404 };
            }
            yield sepultura.update({ calle, numero }, { transaction });
            yield fallecido_1.default.update({ sepult: `${calle}, ${numero}` }, { where: { sepulturaId }, transaction });
            return {
                status: 200,
                sepultura: {
                    id: String(sepultura.id),
                    mapFid: sepultura.mapFid,
                    titularId: (_x = sepultura.titularId) !== null && _x !== void 0 ? _x : null,
                    calle: sepultura.calle,
                    numero: sepultura.numero,
                },
            };
        }));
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
    }
    catch (error) {
        console.error("Error al actualizar la ubicación de la sepultura:", error);
        return res.status(500).json({ ok: false, msg: "No se pudo guardar la ubicación de la sepultura" });
    }
});
exports.actualizarUbicacionSepultura = actualizarUbicacionSepultura;
const asignarSepulturaMapa = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _y, _z, _0;
    const sepulturaId = Number(req.params.id);
    const mapFid = ((_y = req.body) === null || _y === void 0 ? void 0 : _y.mapFid) === null ? null : Number((_z = req.body) === null || _z === void 0 ? void 0 : _z.mapFid);
    if (!Number.isSafeInteger(sepulturaId) || sepulturaId <= 0) {
        return res.status(400).json({ ok: false, msg: "Identificador de sepultura no válido" });
    }
    if (mapFid !== null && (!Number.isSafeInteger(mapFid) || mapFid <= 0)) {
        return res.status(400).json({ ok: false, msg: "Identificador de polígono no válido" });
    }
    try {
        const sepultura = yield sepultura_1.default.findByPk(sepulturaId);
        if (!sepultura) {
            return res.status(404).json({ ok: false, msg: "No existe la sepultura indicada" });
        }
        if (mapFid !== null) {
            const existingLink = yield sepultura_1.default.findOne({
                where: { mapFid, id: { [sequelize_1.Op.ne]: sepulturaId } },
            });
            if (existingLink) {
                return res.status(409).json({
                    ok: false,
                    msg: "Este polígono ya está vinculado a otro registro. Desvincúlelo primero.",
                });
            }
        }
        yield sepultura.update({ mapFid });
        return res.json({
            ok: true,
            sepultura: {
                id: String(sepultura.id),
                mapFid: sepultura.mapFid,
                titularId: (_0 = sepultura.titularId) !== null && _0 !== void 0 ? _0 : null,
                calle: sepultura.calle,
                numero: sepultura.numero,
                avatar: sepultura.avatar,
            },
        });
    }
    catch (error) {
        if (error instanceof Error && error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({
                ok: false,
                msg: "Este polígono ya está vinculado a otro registro.",
            });
        }
        console.error("Error al vincular la sepultura al mapa:", error);
        return res.status(500).json({ ok: false, msg: "No se pudo vincular la sepultura al mapa" });
    }
});
exports.asignarSepulturaMapa = asignarSepulturaMapa;
const actualizarSepulturaCloudinary = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
    const file = req.files.file;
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
    const nombreArchivo = `${(0, uuid_1.v4)()}.${extensionArchivo}`;
    console.log(file);
    console.log(nombreArchivo);
    const filename = nombreArchivo;
    //path de archivo
    const tipo = req.body.tipo;
    const path = `./uploads/${tipo}/${nombreArchivo}`;
    //Mover
    // Use the mv() method to place the file somewhere on your server
    file.mv(path, (err) => {
        if (err) {
            return res.status(500).json({
                ok: false,
                err,
            });
        }
    });
    try {
        const sepultura = yield sepultura_1.default.findByPk(id);
        console.log(sepultura);
        if (!sepultura) {
            return res.status(404).json({
                ok: false,
                msg: "No existe sepultura con el ID",
            });
        }
        body.avatar = nombreArchivo;
        yield sepultura.update(body);
        return res.json(sepultura);
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({
            msg: `Hable con el Administrador`,
        });
    }
});
exports.actualizarSepulturaCloudinary = actualizarSepulturaCloudinary;
const crearSepultura = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
    const file = req.files.file;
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
    const nombreArchivo = `${(0, uuid_1.v4)()}.${extensionArchivo}`;
    console.log(file);
    console.log(nombreArchivo);
    //path de archivo
    const tipo = req.body.tipo;
    const path = `./uploads/${tipo}/${nombreArchivo}`;
    //const path = `http://167.71.36.17:3000/uploads/${tipo}/${nombreArchivo}`;
    console.log(path);
    //Mover
    // Use the mv() method to place the file somewhere on your server
    file.mv(path, (err) => {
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
        const sepultura = sepultura_1.default.build(body);
        yield sepultura.save();
        console.log("Sepultura creada con exito");
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({
            msg: `Hable con el Administrador`,
        });
    }
});
exports.crearSepultura = crearSepultura;
const deleteSepultura = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    try {
        const sepultura = yield sepultura_1.default.findByPk(id);
        if (!sepultura) {
            return res.status(404).json({
                ok: false,
                msg: "No existe sepultura con el ID: " + id,
            });
        }
        let tipo = sepultura.tipo;
        let avatar = sepultura.avatar;
        //eliminar la imagen de la BD
        const path = `./uploads/${tipo}/${avatar}`;
        console.log(path);
        if (fs_1.default.existsSync(path)) {
            fs_1.default.unlinkSync(path);
        }
        yield sepultura.destroy();
        return res.json({
            ok: true,
            msg: "Se ha eliminado de la Base de Datos lo abajo especificado: ",
            sepultura,
        });
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({
            msg: `Hable con el Administrador`,
        });
    }
});
exports.deleteSepultura = deleteSepultura;
const obtenerSepulturas = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const sepultura = yield sepultura_1.default.findAll();
        if (sepultura.length === 0) {
            return res.status(404).json({
                ok: false,
                msg: "No existe sepulturas en la Base de Datos",
            });
        }
        return res.json(sepultura);
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({
            msg: `Hable con el Administrador`,
        });
    }
});
exports.obtenerSepulturas = obtenerSepulturas;
const obtenerSepultura = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    try {
        const sepultura = yield sepultura_1.default.findByPk(id);
        if (!sepultura) {
            return res.status(404).json({
                ok: false,
                msg: "No existe usuario con el ID: " + id,
            });
        }
        return res.json(sepultura);
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({
            msg: `Hable con el Administrador`,
        });
    }
});
exports.obtenerSepultura = obtenerSepultura;
//# sourceMappingURL=sepulturas.js.map