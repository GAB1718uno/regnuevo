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
exports.crearCapturaSepultura = void 0;
const cloudinary_1 = require("cloudinary");
const connection_1 = __importDefault(require("../db/connection"));
const captura_1 = __importDefault(require("../models/captura"));
const fallecido_1 = __importDefault(require("../models/fallecido"));
const sepultura_1 = __importDefault(require("../models/sepultura"));
const roles_1 = require("../helpers/roles");
function getFiles(file) {
    if (!file)
        return [];
    return Array.isArray(file) ? file : [file];
}
function parsePeople(value) {
    if (typeof value !== "string")
        return null;
    let parsed;
    try {
        parsed = JSON.parse(value);
    }
    catch (_a) {
        return null;
    }
    if (!Array.isArray(parsed) || parsed.length === 0 || parsed.length > 20)
        return null;
    const people = [];
    for (const candidate of parsed) {
        if (!candidate || typeof candidate !== "object" || Array.isArray(candidate))
            return null;
        const person = candidate;
        const textFields = [
            "givenName",
            "surnames",
            "birthDate",
            "birthDateIso",
            "deathDate",
            "deathDateIso",
            "age",
            "epitaph",
        ];
        if (!textFields.every((field) => person[field] === null || typeof person[field] === "string")) {
            return null;
        }
        const givenName = person.givenName;
        const surnames = person.surnames;
        if (!(givenName === null || givenName === void 0 ? void 0 : givenName.trim()) && !(surnames === null || surnames === void 0 ? void 0 : surnames.trim()))
            return null;
        const ageYears = person.ageYears;
        if (ageYears !== undefined &&
            ageYears !== null &&
            (!Number.isInteger(ageYears) || Number(ageYears) < 0)) {
            return null;
        }
        const photoIndex = person.photoIndex;
        if (photoIndex !== undefined &&
            photoIndex !== null &&
            (!Number.isInteger(photoIndex) || Number(photoIndex) < 0)) {
            return null;
        }
        people.push({
            givenName,
            surnames,
            birthDate: person.birthDate,
            birthDateIso: person.birthDateIso,
            deathDate: person.deathDate,
            deathDateIso: person.deathDateIso,
            age: person.age,
            ageYears: ageYears == null ? null : Number(ageYears),
            epitaph: person.epitaph,
            photoIndex: photoIndex == null ? null : Number(photoIndex),
        });
    }
    return people;
}
function isImage(file) {
    return ["image/jpeg", "image/png"].includes(file.mimetype) && file.size <= 10 * 1024 * 1024;
}
function configureCloudinary() {
    var _a, _b, _c, _d, _e;
    const cloudName = (_a = process.env.CLOUD_NAME) === null || _a === void 0 ? void 0 : _a.trim();
    const apiKey = ((_b = process.env.CLOUD_KEY) === null || _b === void 0 ? void 0 : _b.trim()) || ((_c = process.env.API_KEY) === null || _c === void 0 ? void 0 : _c.trim());
    const apiSecret = ((_d = process.env.CLOUD_SECRET) === null || _d === void 0 ? void 0 : _d.trim()) || ((_e = process.env.API_SECRET) === null || _e === void 0 ? void 0 : _e.trim());
    if (!cloudName || !apiKey || !apiSecret)
        return false;
    cloudinary_1.v2.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
    });
    return true;
}
function isUniqueConstraintError(error) {
    return error instanceof Error && error.name === "SequelizeUniqueConstraintError";
}
function findExistingCapture(clientId) {
    return __awaiter(this, void 0, void 0, function* () {
        const capture = yield captura_1.default.findOne({ where: { clientId } });
        if (!capture)
            return null;
        const people = yield fallecido_1.default.findAll({
            where: { capturaId: capture.id },
            order: [["orderIndex", "ASC"]],
        });
        return { capture, people };
    });
}
const crearCapturaSepultura = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
    const sepulturaId = Number(req.params.id);
    if (!Number.isSafeInteger(sepulturaId) || sepulturaId <= 0) {
        return res.status(400).json({ ok: false, msg: "Identificador de sepultura no válido." });
    }
    const clientId = typeof ((_a = req.body) === null || _a === void 0 ? void 0 : _a.clientId) === "string" ? req.body.clientId.trim() : "";
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(clientId)) {
        return res.status(400).json({ ok: false, msg: "Identificador de captura no válido." });
    }
    const people = parsePeople((_b = req.body) === null || _b === void 0 ? void 0 : _b.people);
    if (!people) {
        return res.status(400).json({
            ok: false,
            msg: "Las fichas deben contener al menos un nombre o apellido y tener un formato válido.",
        });
    }
    const primaryPhoto = getFiles((_c = req.files) === null || _c === void 0 ? void 0 : _c.primaryPhoto)[0];
    const portraitPhotos = getFiles((_d = req.files) === null || _d === void 0 ? void 0 : _d.portraitPhotos);
    const allPhotos = [primaryPhoto, ...portraitPhotos].filter((file) => file !== undefined);
    if (!primaryPhoto || !isImage(primaryPhoto) || portraitPhotos.some((file) => !isImage(file))) {
        return res.status(400).json({
            ok: false,
            msg: "Envía una foto principal y fotos JPEG o PNG de hasta 10 MB cada una.",
        });
    }
    if (portraitPhotos.length > 20) {
        return res.status(400).json({ ok: false, msg: "La captura supera el máximo de fotos permitidas." });
    }
    if (allPhotos.reduce((total, file) => total + file.size, 0) > 40 * 1024 * 1024) {
        return res.status(413).json({ ok: false, msg: "El tamaño total de las fotos supera el máximo permitido." });
    }
    if (people.some((person) => person.photoIndex !== null &&
        person.photoIndex !== undefined &&
        person.photoIndex >= portraitPhotos.length)) {
        return res.status(400).json({ ok: false, msg: "Hay una ficha asignada a una foto inexistente." });
    }
    const uncertaintiesRaw = (_e = req.body) === null || _e === void 0 ? void 0 : _e.uncertainties;
    let uncertainties = [];
    if (typeof uncertaintiesRaw === "string") {
        try {
            const parsed = JSON.parse(uncertaintiesRaw);
            if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === "string")) {
                return res.status(400).json({ ok: false, msg: "Las incertidumbres no tienen un formato válido." });
            }
            uncertainties = parsed;
        }
        catch (_k) {
            return res.status(400).json({ ok: false, msg: "Las incertidumbres no tienen un formato válido." });
        }
    }
    try {
        const existing = yield findExistingCapture(clientId);
        if (existing) {
            return res.status(200).json(Object.assign(Object.assign({ ok: true }, existing), { duplicate: true }));
        }
        const sepultura = yield sepultura_1.default.findByPk(sepulturaId);
        if (!sepultura) {
            return res.status(404).json({ ok: false, msg: "La sepultura seleccionada no existe en el registro." });
        }
        if (!configureCloudinary()) {
            return res.status(503).json({ ok: false, msg: "El almacenamiento de imágenes no está configurado." });
        }
        const primaryUpload = yield cloudinary_1.v2.uploader.upload(primaryPhoto.tempFilePath, {
            folder: "cementerio/capturas",
        });
        const portraitUploads = [];
        for (const file of portraitPhotos) {
            portraitUploads.push(yield cloudinary_1.v2.uploader.upload(file.tempFilePath, {
                folder: "cementerio/capturas",
            }));
        }
        const street = typeof ((_f = req.body) === null || _f === void 0 ? void 0 : _f.street) === "string" ? req.body.street.trim() : "";
        const streetNumber = typeof ((_g = req.body) === null || _g === void 0 ? void 0 : _g.streetNumber) === "string" ? req.body.streetNumber.trim() : "";
        const sharedEpitaph = typeof ((_h = req.body) === null || _h === void 0 ? void 0 : _h.sharedEpitaph) === "string" ? req.body.sharedEpitaph.trim() || null : null;
        const rawInscription = typeof ((_j = req.body) === null || _j === void 0 ? void 0 : _j.rawInscription) === "string" ? req.body.rawInscription.trim() || null : null;
        const result = yield connection_1.default.transaction((transaction) => __awaiter(void 0, void 0, void 0, function* () {
            var _l;
            const capture = yield captura_1.default.create({
                clientId,
                sepulturaId,
                sharedEpitaph,
                rawInscription,
                uncertainties,
                primaryPhotoUrl: primaryUpload.secure_url,
                portraitPhotoUrls: portraitUploads.map((upload) => upload.secure_url),
            }, { transaction });
            const currentSepultura = yield sepultura_1.default.findByPk(sepulturaId, { transaction });
            if (!currentSepultura) {
                throw new Error("La sepultura seleccionada ya no existe.");
            }
            const isAdmin = (0, roles_1.isAdminRole)((_l = req.user) === null || _l === void 0 ? void 0 : _l.rol);
            const addressUpdate = {};
            if (isAdmin) {
                if (street)
                    addressUpdate.calle = street;
                if (streetNumber)
                    addressUpdate.numero = streetNumber;
            }
            if (!currentSepultura.avatar)
                addressUpdate.avatar = primaryUpload.secure_url;
            if (Object.keys(addressUpdate).length > 0) {
                yield currentSepultura.update(addressUpdate, { transaction });
            }
            const effectiveStreet = isAdmin ? street || currentSepultura.calle : currentSepultura.calle;
            const effectiveNumber = isAdmin ? streetNumber || currentSepultura.numero : currentSepultura.numero;
            const sepult = [effectiveStreet, effectiveNumber]
                .filter(Boolean)
                .join(", ") || null;
            const createdPeople = yield Promise.all(people.map((person, orderIndex) => {
                var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
                const photoUrl = person.photoIndex !== null && person.photoIndex !== undefined
                    ? (_b = (_a = portraitUploads[person.photoIndex]) === null || _a === void 0 ? void 0 : _a.secure_url) !== null && _b !== void 0 ? _b : null
                    : null;
                return fallecido_1.default.create({
                    name: ((_c = person.givenName) === null || _c === void 0 ? void 0 : _c.trim()) || null,
                    apellidos: ((_d = person.surnames) === null || _d === void 0 ? void 0 : _d.trim()) || null,
                    nacio: ((_e = person.birthDate) === null || _e === void 0 ? void 0 : _e.trim()) || null,
                    birthDateIso: ((_f = person.birthDateIso) === null || _f === void 0 ? void 0 : _f.trim()) || null,
                    fallecio: ((_g = person.deathDate) === null || _g === void 0 ? void 0 : _g.trim()) || null,
                    deathDateIso: ((_h = person.deathDateIso) === null || _h === void 0 ? void 0 : _h.trim()) || null,
                    age: ((_j = person.age) === null || _j === void 0 ? void 0 : _j.trim()) || null,
                    ageYears: person.ageYears,
                    epitaph: ((_k = person.epitaph) === null || _k === void 0 ? void 0 : _k.trim()) || null,
                    url: photoUrl,
                    sepult,
                    sepulturaId,
                    capturaId: capture.id,
                    orderIndex,
                }, { transaction });
            }));
            return { capture, people: createdPeople };
        }));
        return res.status(201).json(Object.assign({ ok: true }, result));
    }
    catch (error) {
        console.error("Error al guardar la captura de sepultura:", error);
        if (isUniqueConstraintError(error)) {
            try {
                const existing = yield findExistingCapture(clientId);
                if (existing)
                    return res.status(200).json(Object.assign(Object.assign({ ok: true }, existing), { duplicate: true }));
            }
            catch (lookupError) {
                console.error("No se pudo recuperar una captura repetida:", lookupError);
            }
        }
        return res.status(500).json({
            ok: false,
            msg: error instanceof Error ? error.message : "No se pudo guardar la captura.",
        });
    }
});
exports.crearCapturaSepultura = crearCapturaSepultura;
//# sourceMappingURL=capturas.js.map