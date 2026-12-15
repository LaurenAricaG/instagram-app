import { BadRequestException } from '@nestjs/common';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { randomBytes } from 'crypto';
import { mkdirSync } from 'fs';
import { unlink } from 'fs/promises';
import { diskStorage } from 'multer';
import { extname, join, resolve } from 'path';

const ALLOWED_MIME_TYPES = new Map<string, string>([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/gif', '.gif'],
]);

/**
 * Helper compartido para configurar Multer (diskStorage, filtro MIME y límite 5 MB)
 * reutilizado entre PostsModule y StoriesModule sin duplicar código.
 */
export function createImageUploadOptions(
  subfolder: string,
  prefix: string,
): MulterOptions {
  const uploadDir = join(process.cwd(), 'uploads', subfolder);

  return {
    storage: diskStorage({
      destination: (_req, _file, cb) => {
        mkdirSync(uploadDir, { recursive: true });
        cb(null, uploadDir);
      },
      filename: (_req, file, cb) => {
        const safeExt =
          ALLOWED_MIME_TYPES.get(file.mimetype) ??
          (extname(file.originalname).toLowerCase() || '.jpg');
        const uniqueName = `${prefix}-${Date.now()}-${randomBytes(6).toString('hex')}${safeExt}`;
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
}

/**
 * Elimina de forma segura un archivo local dentro de `uploads/` sin lanzar error
 * si ya no existe en disco.
 */
export async function removeLocalUpload(imageUrl: string): Promise<void> {
  if (!imageUrl.startsWith('/uploads/')) return;

  const uploadsRoot = resolve(process.cwd(), 'uploads');
  const relativePath = imageUrl.replace(/^\/uploads\//, '');
  const targetPath = resolve(join(uploadsRoot, relativePath));

  if (!targetPath.startsWith(uploadsRoot)) return;

  try {
    await unlink(targetPath);
  } catch {
    // Si el archivo ya no existe en disco, no bloqueamos la operación en BD
  }
}
