import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import multer from "multer";
import { config } from "../config";
import Errors, { HttpCode, Message } from "../Errors";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** MULTER IMAGE UPLOADER **/
function getTargetImageStorage(address: string) {
  const folder = `./uploads/${address}`;
  fs.mkdirSync(folder, { recursive: true });

  return multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, folder);
    },
    filename: function (req, file, cb) {
      const extension = path.parse(file.originalname).ext.toLowerCase();
      cb(null, randomUUID() + extension);
    },
  });
}

const makeUploader = (address: string) => {
  return multer({
    storage: getTargetImageStorage(address),
    limits: { fileSize: config.maxUploadMb * 1024 * 1024, files: 5 },
    fileFilter: function (req, file, cb) {
      if (IMAGE_TYPES.includes(file.mimetype)) cb(null, true);
      else cb(new Errors(HttpCode.BAD_REQUEST, Message.UPLOAD_FAILED));
    },
  });
};

export default makeUploader;
