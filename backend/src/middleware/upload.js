import multer from 'multer';
import path from 'path';
import fs from 'fs';
import AppError from '../utils/AppError.js';

const dir = path.resolve('uploads'); fs.mkdirSync(dir, { recursive: true });
const storage = multer.diskStorage({ destination: (req, file, cb) => cb(null, dir), filename: (req, file, cb) => cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname).toLowerCase()}`) });
const allowed = ['application/pdf', 'image/png', 'image/jpeg'];

export const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024, files: 8 }, fileFilter: (req, file, cb) => allowed.includes(file.mimetype) ? cb(null, true) : cb(new AppError('Only PDF, PNG, and JPG documents are accepted', 400)) });