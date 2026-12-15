import { BadRequestException } from '@nestjs/common';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { randomBytes } from 'crypto';
import { mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import { extname, join } from 'path';

export const POSTS_UPLOAD_DIR = join(process.cwd(), 'uploads', 'posts');

const ALLOWED_MIME_TYPES = new Map<string, string>([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/gif', '.gif'],
]);

/**
 * Configuración de Multer usada por FileInterceptor('image', POST_UPLOAD_OPTIONS):
 * - diskStorage: guarda el archivo en disco con un nombre aleatorio único
 * - fileFilter: rechaza archivos que no sean JPG, PNG, WEBP o GIF
 * - limits.fileSize: limita el tamaño máximo a 5 MB
 */
export const POST_UPLOAD_OPTIONS: MulterOptions = {
  storage: diskStorage({
    destination: (_req, _file, cb) => {
      mkdirSync(POSTS_UPLOAD_DIR, { recursive: true });
      cb(null, POSTS_UPLOAD_DIR);
    },
    filename: (_req, file, cb) => {
      const safeExt =
        ALLOWED_MIME_TYPES.get(file.mimetype) ??
        (extname(file.originalname).toLowerCase() || '.jpg');
      const uniqueName = `post-${Date.now()}-${randomBytes(6).toString('hex')}${safeExt}`;
      cb(null, uniqueName);
    },
  }),
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(
        new BadRequestException(
          'Solo se permiten imágenes JPG, PNG, WEBP o GIF',
        ),
        false,
      );
      return;
    }
    cb(null, true);
  },
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
};
