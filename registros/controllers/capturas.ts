import { Request, Response } from "express";
import { UploadedFile } from "express-fileupload";
import { v2 as cloudinary } from "cloudinary";
import { Transaction } from "sequelize";
import db from "../db/connection";
import Captura from "../models/captura";
import Fallecido from "../models/fallecido";
import Sepultura from "../models/sepultura";
import { isAdminRole } from "../helpers/roles";

interface PersonaCapturada {
  givenName: string | null;
  surnames: string | null;
  birthDate: string | null;
  birthDateIso: string | null;
  deathDate: string | null;
  deathDateIso: string | null;
  age: string | null;
  ageYears: number | null;
  epitaph: string | null;
  photoIndex?: number | null;
}

function getFiles(file: UploadedFile | UploadedFile[] | undefined): UploadedFile[] {
  if (!file) return [];
  return Array.isArray(file) ? file : [file];
}

function parsePeople(value: unknown): PersonaCapturada[] | null {
  if (typeof value !== "string") return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    return null;
  }
  if (!Array.isArray(parsed) || parsed.length === 0 || parsed.length > 20) return null;

  const people: PersonaCapturada[] = [];
  for (const candidate of parsed) {
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) return null;
    const person = candidate as Record<string, unknown>;
    const textFields = [
      "givenName",
      "surnames",
      "birthDate",
      "birthDateIso",
      "deathDate",
      "deathDateIso",
      "age",
      "epitaph",
    ] as const;
    if (
      !textFields.every(
        (field) => person[field] === null || typeof person[field] === "string"
      )
    ) {
      return null;
    }

    const givenName = person.givenName as string | null;
    const surnames = person.surnames as string | null;
    if (!givenName?.trim() && !surnames?.trim()) return null;

    const ageYears = person.ageYears;
    if (
      ageYears !== undefined &&
      ageYears !== null &&
      (!Number.isInteger(ageYears) || Number(ageYears) < 0)
    ) {
      return null;
    }
    const photoIndex = person.photoIndex;
    if (
      photoIndex !== undefined &&
      photoIndex !== null &&
      (!Number.isInteger(photoIndex) || Number(photoIndex) < 0)
    ) {
      return null;
    }

    people.push({
      givenName,
      surnames,
      birthDate: person.birthDate as string | null,
      birthDateIso: person.birthDateIso as string | null,
      deathDate: person.deathDate as string | null,
      deathDateIso: person.deathDateIso as string | null,
      age: person.age as string | null,
      ageYears: ageYears == null ? null : Number(ageYears),
      epitaph: person.epitaph as string | null,
      photoIndex: photoIndex == null ? null : Number(photoIndex),
    });
  }
  return people;
}

function isImage(file: UploadedFile): boolean {
  return ["image/jpeg", "image/png"].includes(file.mimetype) && file.size <= 10 * 1024 * 1024;
}

function configureCloudinary(): boolean {
  const cloudName = process.env.CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUD_KEY?.trim() || process.env.API_KEY?.trim();
  const apiSecret = process.env.CLOUD_SECRET?.trim() || process.env.API_SECRET?.trim();
  if (!cloudName || !apiKey || !apiSecret) return false;

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
  });
  return true;
}

function isUniqueConstraintError(error: unknown): boolean {
  return error instanceof Error && error.name === "SequelizeUniqueConstraintError";
}

async function findExistingCapture(clientId: string) {
  const capture = await Captura.findOne({ where: { clientId } });
  if (!capture) return null;
  const people = await Fallecido.findAll({
    where: { capturaId: capture.id },
    order: [["orderIndex", "ASC"]],
  });
  return { capture, people };
}

export const crearCapturaSepultura = async (req: Request, res: Response) => {
  const sepulturaId = Number(req.params.id);
  if (!Number.isSafeInteger(sepulturaId) || sepulturaId <= 0) {
    return res.status(400).json({ ok: false, msg: "Identificador de sepultura no válido." });
  }

  const clientId = typeof req.body?.clientId === "string" ? req.body.clientId.trim() : "";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(clientId)) {
    return res.status(400).json({ ok: false, msg: "Identificador de captura no válido." });
  }

  const people = parsePeople(req.body?.people);
  if (!people) {
    return res.status(400).json({
      ok: false,
      msg: "Las fichas deben contener al menos un nombre o apellido y tener un formato válido.",
    });
  }

  const primaryPhoto = getFiles(req.files?.primaryPhoto)[0];
  const portraitPhotos = getFiles(req.files?.portraitPhotos);
  const allPhotos = [primaryPhoto, ...portraitPhotos].filter(
    (file): file is UploadedFile => file !== undefined
  );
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
  if (
    people.some(
      (person) =>
        person.photoIndex !== null &&
        person.photoIndex !== undefined &&
        person.photoIndex >= portraitPhotos.length
    )
  ) {
    return res.status(400).json({ ok: false, msg: "Hay una ficha asignada a una foto inexistente." });
  }

  const uncertaintiesRaw = req.body?.uncertainties;
  let uncertainties: string[] = [];
  if (typeof uncertaintiesRaw === "string") {
    try {
      const parsed: unknown = JSON.parse(uncertaintiesRaw);
      if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === "string")) {
        return res.status(400).json({ ok: false, msg: "Las incertidumbres no tienen un formato válido." });
      }
      uncertainties = parsed;
    } catch {
      return res.status(400).json({ ok: false, msg: "Las incertidumbres no tienen un formato válido." });
    }
  }

  try {
    const existing = await findExistingCapture(clientId);
    if (existing) {
      return res.status(200).json({ ok: true, ...existing, duplicate: true });
    }

    const sepultura = await Sepultura.findByPk(sepulturaId);
    if (!sepultura) {
      return res.status(404).json({ ok: false, msg: "La sepultura seleccionada no existe en el registro." });
    }
    if (!configureCloudinary()) {
      return res.status(503).json({ ok: false, msg: "El almacenamiento de imágenes no está configurado." });
    }

    const primaryUpload = await cloudinary.uploader.upload(primaryPhoto.tempFilePath, {
      folder: "cementerio/capturas",
    });
    const portraitUploads: Array<{ secure_url: string }> = [];
    for (const file of portraitPhotos) {
      portraitUploads.push(
        await cloudinary.uploader.upload(file.tempFilePath, {
          folder: "cementerio/capturas",
        })
      );
    }
    const street = typeof req.body?.street === "string" ? req.body.street.trim() : "";
    const streetNumber =
      typeof req.body?.streetNumber === "string" ? req.body.streetNumber.trim() : "";
    const sharedEpitaph =
      typeof req.body?.sharedEpitaph === "string" ? req.body.sharedEpitaph.trim() || null : null;
    const rawInscription =
      typeof req.body?.rawInscription === "string" ? req.body.rawInscription.trim() || null : null;

    const result = await db.transaction(async (transaction: Transaction) => {
      const capture = await Captura.create(
        {
          clientId,
          sepulturaId,
          sharedEpitaph,
          rawInscription,
          uncertainties,
          primaryPhotoUrl: primaryUpload.secure_url,
          portraitPhotoUrls: portraitUploads.map((upload) => upload.secure_url),
        },
        { transaction }
      );

      const currentSepultura = await Sepultura.findByPk(sepulturaId, { transaction });
      if (!currentSepultura) {
        throw new Error("La sepultura seleccionada ya no existe.");
      }
      const isAdmin = isAdminRole(req.user?.rol);
      const addressUpdate: Record<string, unknown> = {};
      if (isAdmin) {
        if (street) addressUpdate.calle = street;
        if (streetNumber) addressUpdate.numero = streetNumber;
      }
      if (!currentSepultura.avatar) addressUpdate.avatar = primaryUpload.secure_url;
      if (Object.keys(addressUpdate).length > 0) {
        await currentSepultura.update(addressUpdate, { transaction });
      }

      const effectiveStreet = isAdmin ? street || currentSepultura.calle : currentSepultura.calle;
      const effectiveNumber = isAdmin ? streetNumber || currentSepultura.numero : currentSepultura.numero;
      const sepult =
        [effectiveStreet, effectiveNumber]
          .filter(Boolean)
          .join(", ") || null;
      const createdPeople = await Promise.all(
        people.map((person, orderIndex) => {
          const photoUrl =
            person.photoIndex !== null && person.photoIndex !== undefined
              ? portraitUploads[person.photoIndex]?.secure_url ?? null
              : null;
          return Fallecido.create(
            {
              name: person.givenName?.trim() || null,
              apellidos: person.surnames?.trim() || null,
              nacio: person.birthDate?.trim() || null,
              birthDateIso: person.birthDateIso?.trim() || null,
              fallecio: person.deathDate?.trim() || null,
              deathDateIso: person.deathDateIso?.trim() || null,
              age: person.age?.trim() || null,
              ageYears: person.ageYears,
              epitaph: person.epitaph?.trim() || null,
              url: photoUrl,
              sepult,
              sepulturaId,
              capturaId: capture.id,
              orderIndex,
            },
            { transaction }
          );
        })
      );

      return { capture, people: createdPeople };
    });

    return res.status(201).json({ ok: true, ...result });
  } catch (error) {
    console.error("Error al guardar la captura de sepultura:", error);
    if (isUniqueConstraintError(error)) {
      try {
        const existing = await findExistingCapture(clientId);
        if (existing) return res.status(200).json({ ok: true, ...existing, duplicate: true });
      } catch (lookupError) {
        console.error("No se pudo recuperar una captura repetida:", lookupError);
      }
    }
    return res.status(500).json({
      ok: false,
      msg: error instanceof Error ? error.message : "No se pudo guardar la captura.",
    });
  }
};
