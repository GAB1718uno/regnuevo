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
exports.deleteFallecido = exports.putFallecidoFavorito = exports.putFallecido = exports.actualizarFallecidoCloudinary = exports.actulizarFallecidoFavorito = exports.postFallecidos = exports.crearFallecidoCloudinary = exports.getFallecido = exports.getFallecidosTodos = exports.getFallecidos = exports.getFallecidosCriba = exports.getFallecidosCribaNyA = exports.obtenerRelacionado = exports.obtenerFallecidosPorSepultura = exports.obtenerFallecidosPorSepulturaReserva = void 0;
const sequelize_1 = require("sequelize");
const validarExtensionCorte_1 = require("../helpers/validarExtensionCorte");
const roles_1 = require("../helpers/roles");
const fallecido_1 = __importDefault(require("../models/fallecido"));
const favoritos_1 = __importDefault(require("../models/favoritos"));
const sepultura_1 = __importDefault(require("../models/sepultura"));
const connection_1 = __importDefault(require("../db/connection"));
const cloudinary_1 = require("cloudinary");
const actualizar_imagen_cloudinary_1 = __importDefault(require("../helpers/actualizar-imagen-cloudinary"));
const obtenerFallecidosPorSepulturaReserva = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    console.log(JSON.stringify(req.params));
    try {
        const fallecidos = yield fallecido_1.default.findAll({
            where: { sepulturaId: Number(id) },
            /* attributes: ['id', 'nombre', 'apellidos', 'fechaFallecimiento', 'avatar'], */
            order: [
                ['name', 'DESC'] // Formato correcto para order
            ],
        });
        console.log(fallecidos);
        return res.json({
            success: true,
            data: fallecidos,
            count: fallecidos.length
        });
    }
    catch (error) {
        console.error('Error:', error);
        return res.status(500).json({
            success: false,
            message: 'Error al obtener fallecidos'
        });
    }
});
exports.obtenerFallecidosPorSepulturaReserva = obtenerFallecidosPorSepulturaReserva;
const obtenerFallecidosPorSepultura = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const calle = decodeURIComponent(req.params.calle);
    const numero = decodeURIComponent(req.params.numero);
    console.log(calle, numero);
    const sepult = calle + ", " + numero;
    try {
        const fallecidos = yield fallecido_1.default.findAll({
            where: { sepult: sepult },
            order: [['name', 'DESC']],
        });
        // Enviar directamente el array sin envolverlo en otro objeto
        return res.json(fallecidos);
    }
    catch (error) {
        console.error('Error:', error);
        return res.status(500).json({ error: 'Error al obtener fallecidos' });
    }
});
exports.obtenerFallecidosPorSepultura = obtenerFallecidosPorSepultura;
const obtenerRelacionado = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { sepult } = req.params;
    const { sepulturaId } = req.params;
    console.log("LA SEPULTURA ES LA DE LA CALLE: " + sepult);
    const muerto = yield fallecido_1.default.findAll({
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
    }
    catch (error) {
        console.log(error);
        res.status(500).json({
            msg: `Hable con el Administrador`,
        });
    }
});
exports.obtenerRelacionado = obtenerRelacionado;
const getFallecidosCribaNyA = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    // Supongamos que recibes los parámetros como params query strings
    // Ejemplo: /api/fallecidos?nombre=Geronimo&apellido=alc
    const nombreRecogido = decodeURIComponent(req.params.nombre);
    const apellidos = decodeURIComponent(req.params.apellidos);
    console.log(nombreRecogido, apellidos);
    // Se arma la cláusula where en base a los parámetros recibidos
    let whereClause = {};
    if (nombreRecogido !== "todos" && apellidos !== "todos") {
        console.log("Estamos en la " + nombreRecogido, apellidos);
        // Si se pasan ambos, se filtra en ambos campos
        whereClause = {
            name: { [sequelize_1.Op.like]: "%" + nombreRecogido + "%" },
            apellidos: { [sequelize_1.Op.like]: "%" + apellidos + "%" },
        };
    }
    else if (nombreRecogido !== "todos") {
        // Si solo se pasa nombre, se filtra solo en nombres
        console.log(nombreRecogido);
        whereClause = {
            name: { [sequelize_1.Op.like]: "%" + nombreRecogido + "%" },
        };
    }
    else if (apellidos !== "todos") {
        // Si solo se pasa apellido, se filtra solo en apellidos
        whereClause = {
            apellidos: { [sequelize_1.Op.like]: "%" + apellidos + "%" },
        };
    }
    const fallecidos = yield fallecido_1.default.findAll({
        limit: 10,
        where: whereClause,
    });
    res.json(fallecidos);
});
exports.getFallecidosCribaNyA = getFallecidosCribaNyA;
const getFallecidosCriba = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const tipo = req.params.tipo;
    const busqueda = req.params.termino;
    console.log(tipo, busqueda);
    switch (tipo) {
        case "apellido":
            const fallecidos = yield fallecido_1.default.findAll({
                limit: 10,
                where: {
                    apellidos: {
                        [sequelize_1.Op.like]: "%" + busqueda + "%",
                    },
                },
            });
            res.json(fallecidos);
            break;
        case "sepultura":
            const fallecidosSep = yield fallecido_1.default.findAll({
                limit: 10,
                where: {
                    sepult: {
                        [sequelize_1.Op.like]: "%" + busqueda + "%",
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
});
exports.getFallecidosCriba = getFallecidosCriba;
const getFallecidos = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    console.log("Paramnetros recibidos: " + JSON.stringify(req.params, null, 2));
    console.log("El valor de pageSize es actualmente: " + req.params.pageSize);
    let pageSize = parseInt(req.params.pageSize) || 20;
    console.log("El valor de pageSize es ahora: " + pageSize);
    let page = parseInt(req.params.page) || 1;
    if (isNaN(pageSize) || pageSize <= 0) {
        return res
            .status(400)
            .json({
            error: 'El parámetro "pageSize" debe ser un número entero mayor que cero',
        });
    }
    if (isNaN(page) || page <= 0) {
        page = 1;
    }
    const offset = (page - 1) * pageSize;
    console.log(page);
    const fallecidos = yield fallecido_1.default.findAndCountAll({
        order: [["fallecio", "DESC"]],
        limit: pageSize,
        offset,
    });
    res.json(fallecidos);
});
exports.getFallecidos = getFallecidos;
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
const getFallecidosTodos = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const fallecidos = yield fallecido_1.default.findAll();
    res.json(fallecidos);
});
exports.getFallecidosTodos = getFallecidosTodos;
const getFallecido = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const fallecidos = yield fallecido_1.default.findByPk(id);
    res.json(fallecidos);
});
exports.getFallecido = getFallecido;
function configureCloudinaryIfPresent() {
    var _a, _b, _c, _d, _e;
    const cloudName = (_a = process.env.CLOUD_NAME) === null || _a === void 0 ? void 0 : _a.trim();
    const apiKey = ((_b = process.env.CLOUD_KEY) === null || _b === void 0 ? void 0 : _b.trim()) || ((_c = process.env.API_KEY) === null || _c === void 0 ? void 0 : _c.trim());
    const apiSecret = ((_d = process.env.CLOUD_SECRET) === null || _d === void 0 ? void 0 : _d.trim()) || ((_e = process.env.API_SECRET) === null || _e === void 0 ? void 0 : _e.trim());
    if (!cloudName || !apiKey || !apiSecret)
        return false;
    cloudinary_1.v2.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret });
    return true;
}
const crearFallecidoCloudinary = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const body = (_a = req.body) !== null && _a !== void 0 ? _a : {};
    const name = typeof body.name === "string" ? body.name.trim() || null : null;
    const apellidos = typeof body.apellidos === "string" ? body.apellidos.trim() || null : null;
    if (!name && !apellidos) {
        return res.status(400).json({ ok: false, msg: "Debe indicar al menos nombre o apellidos" });
    }
    const rawFile = (_b = req.files) === null || _b === void 0 ? void 0 : _b.file;
    const file = Array.isArray(rawFile) ? rawFile[0] : rawFile;
    try {
        let photoUrl = typeof body.url === "string" ? body.url.trim() || null : null;
        if (file) {
            if (!(0, validarExtensionCorte_1.validarExtensionCorte)(file)) {
                return res.status(400).json({ ok: false, msg: "La extensión de imagen no es válida" });
            }
            if (!configureCloudinaryIfPresent()) {
                return res.status(503).json({ ok: false, msg: "El almacenamiento de imágenes no está configurado" });
            }
            const { secure_url } = yield cloudinary_1.v2.uploader.upload(file.tempFilePath, {
                folder: "cementerio/fallecidos",
            });
            photoUrl = secure_url;
        }
        const parsedSepulturaId = body.sepulturaId !== undefined && body.sepulturaId !== null && String(body.sepulturaId).trim() !== ""
            ? Number(body.sepulturaId)
            : null;
        if (parsedSepulturaId !== null && (!Number.isSafeInteger(parsedSepulturaId) || parsedSepulturaId <= 0)) {
            return res.status(400).json({ ok: false, msg: "Identificador de sepultura no válido" });
        }
        let sepult = typeof body.sepult === "string" ? body.sepult.trim() || null : null;
        if (parsedSepulturaId && !sepult) {
            const sepultura = yield sepultura_1.default.findByPk(parsedSepulturaId, {
                attributes: ["id", "calle", "numero"],
            });
            if (sepultura) {
                sepult = [sepultura.calle, sepultura.numero].filter(Boolean).join(", ") || null;
            }
        }
        const rawAgeYears = body.ageYears;
        const ageYears = rawAgeYears !== undefined && rawAgeYears !== null && String(rawAgeYears).trim() !== ""
            ? Number(rawAgeYears)
            : null;
        const fallecido = yield fallecido_1.default.create({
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
    }
    catch (error) {
        console.error("Error al crear fallecido:", error);
        return res.status(500).json({ ok: false, msg: "No se pudo crear el fallecido" });
    }
});
exports.crearFallecidoCloudinary = crearFallecidoCloudinary;
const postFallecidos = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { body } = req;
    console.log(body);
    try {
        const fallecidos = fallecido_1.default.build(body);
        yield fallecidos.save();
        console.log("Fallecido creado en base de datos");
        res.json(fallecidos);
    }
    catch (error) {
        console.log(error);
        res.status(500).json({
            msg: `Hable con el Administrador`,
        });
    }
});
exports.postFallecidos = postFallecidos;
const actulizarFallecidoFavorito = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const body = req.body;
    const id = req.params.id;
    try {
        const fallecido = yield fallecido_1.default.findByPk(id);
        if (!fallecido) {
            return res.status(404).json({
                ok: false,
                msg: "No existe ningun fallecido con el id " + id,
            });
        }
        yield fallecido.update(body);
        res.json(fallecido);
    }
    catch (error) {
        console.log(error);
        res.status(500).json({
            msg: `Hable con el Administrador`,
        });
    }
});
exports.actulizarFallecidoFavorito = actulizarFallecidoFavorito;
const actualizarFallecidoCloudinary = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _c, _d;
    const body = (_c = req.body) !== null && _c !== void 0 ? _c : {};
    const tipo = req.params.tipo;
    const id = req.params.id;
    const rawFile = (_d = req.files) === null || _d === void 0 ? void 0 : _d.file;
    const file = Array.isArray(rawFile) ? rawFile[0] : rawFile;
    if (!file || !(0, validarExtensionCorte_1.validarExtensionCorte)(file)) {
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
        const { secure_url } = yield cloudinary_1.v2.uploader.upload(file.tempFilePath, {
            folder: `cementerio/${tipo.toLowerCase()}`,
        });
        const safeBody = {};
        if (typeof body.name === "string")
            safeBody.name = body.name.trim() || null;
        if (typeof body.apellidos === "string")
            safeBody.apellidos = body.apellidos.trim() || null;
        yield (0, actualizar_imagen_cloudinary_1.default)(id, tipo, secure_url, safeBody);
        return res.json({ ok: true, url: secure_url });
    }
    catch (error) {
        console.error("Error al actualizar imagen en Cloudinary:", error);
        return res.status(500).json({ ok: false, msg: "No se pudo actualizar la imagen" });
    }
});
exports.actualizarFallecidoCloudinary = actualizarFallecidoCloudinary;
const putFallecido = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _e, _f, _g;
    const fallecidoId = Number(req.params.id);
    if (!Number.isSafeInteger(fallecidoId) || fallecidoId <= 0) {
        return res.status(400).json({ ok: false, msg: "Identificador de fallecido no válido" });
    }
    const body = (_e = req.body) !== null && _e !== void 0 ? _e : {};
    try {
        const fallecido = yield fallecido_1.default.findByPk(fallecidoId);
        if (!fallecido) {
            return res.status(404).json({
                ok: false,
                msg: "No existe ningún fallecido con el id " + fallecidoId,
            });
        }
        const updates = {};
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
        ];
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
            }
            else {
                const parsed = Number(rawAge);
                if (!Number.isInteger(parsed) || parsed < 0) {
                    return res.status(400).json({ ok: false, msg: "La edad en años debe ser un entero válido" });
                }
                updates.ageYears = parsed;
            }
        }
        if ("sepulturaId" in body) {
            if (!(0, roles_1.isAdminRole)((_f = req.user) === null || _f === void 0 ? void 0 : _f.rol)) {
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
            }
            else {
                const sepulturaId = typeof rawSepulturaId === "number" ||
                    (typeof rawSepulturaId === "string" && rawSepulturaId.trim() !== "")
                    ? Number(rawSepulturaId)
                    : Number.NaN;
                if (!Number.isSafeInteger(sepulturaId) || sepulturaId <= 0) {
                    return res.status(400).json({
                        ok: false,
                        msg: "Identificador de sepultura no válido",
                    });
                }
                const sepultura = yield sepultura_1.default.findByPk(sepulturaId, {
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
                updates.url2 = (_g = sepultura.avatar) !== null && _g !== void 0 ? _g : null;
            }
        }
        const nextName = "name" in updates ? updates.name : fallecido.name;
        const nextApellidos = "apellidos" in updates ? updates.apellidos : fallecido.apellidos;
        if (!(nextName === null || nextName === void 0 ? void 0 : nextName.trim()) && !(nextApellidos === null || nextApellidos === void 0 ? void 0 : nextApellidos.trim())) {
            return res.status(400).json({
                ok: false,
                msg: "La ficha debe conservar al menos nombre o apellidos",
            });
        }
        yield fallecido.update(updates);
        return res.json({ ok: true, fallecido });
    }
    catch (error) {
        console.error("Error al actualizar fallecido:", error);
        return res.status(500).json({
            ok: false,
            msg: "No se pudo actualizar el fallecido",
        });
    }
});
exports.putFallecido = putFallecido;
const putFallecidoFavorito = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { body } = req;
    const { id } = req.params;
    try {
        const fallecido = yield fallecido_1.default.findByPk(id);
        if (!fallecido) {
            return res.status(404).json({
                ok: false,
                msg: "No existe ningun fallecido con el id " + id,
            });
        }
        yield fallecido.update(body);
        res.json(fallecido);
    }
    catch (error) {
        console.log(error);
        res.status(500).json({
            msg: `Hable con el Administrador`,
        });
    }
});
exports.putFallecidoFavorito = putFallecidoFavorito;
const deleteFallecido = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const fallecidoId = Number(req.params.id);
    if (!Number.isSafeInteger(fallecidoId) || fallecidoId <= 0) {
        return res.status(400).json({ ok: false, msg: "Identificador de fallecido no válido" });
    }
    try {
        const fallecido = yield connection_1.default.transaction((transaction) => __awaiter(void 0, void 0, void 0, function* () {
            const currentFallecido = yield fallecido_1.default.findByPk(fallecidoId, { transaction });
            if (!currentFallecido)
                return null;
            yield favoritos_1.default.destroy({
                where: { fallecidoId },
                transaction,
            });
            yield currentFallecido.destroy({ transaction });
            return currentFallecido;
        }));
        if (!fallecido) {
            return res.status(404).json({
                ok: false,
                msg: "No existe un fallecido con el ID indicado",
            });
        }
        return res.json({ ok: true, id: fallecidoId });
    }
    catch (error) {
        console.error("Error al eliminar fallecido y sus favoritos:", error);
        return res.status(500).json({
            ok: false,
            msg: "No se pudo eliminar el fallecido",
        });
    }
});
exports.deleteFallecido = deleteFallecido;
//# sourceMappingURL=fallecidos.js.map