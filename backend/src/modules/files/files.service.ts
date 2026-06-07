import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import * as path from 'path';
import * as fs from 'fs/promises';
import * as crypto from 'crypto';
import sharp from 'sharp';

@Injectable()
export class FilesService {
  async processAndSaveFiles(
    files: Express.Multer.File[],
    entity: string,
  ): Promise<{ path: string }[]> {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files uploaded');
    }

    const uploadedPaths: { path: string }[] = [];

    const now = new Date();
    const year = now.getFullYear().toString();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');

    // uploads/entity/YYYY/MM/DD
    const relativeDir = path.posix.join('uploads', entity, year, month, day);
    const absoluteDir = path.resolve(process.cwd(), relativeDir);

    try {
      await fs.mkdir(absoluteDir, { recursive: true });
    } catch (err) {
      throw new InternalServerErrorException('Failed to create upload directory');
    }

    for (const file of files) {
      // Validate and process with Sharp
      try {
        const uniqueHash = crypto.randomBytes(16).toString('hex');
        const filename = `${uniqueHash}.webp`;
        const absolutePath = path.join(absoluteDir, filename);
        const relativePath = `/${relativeDir}/${filename}`;

        await sharp(file.buffer)
          .resize({ width: 1920, withoutEnlargement: true })
          .webp({ quality: 80 })
          .toFile(absolutePath);

        // Normalize slashes for the web response
        uploadedPaths.push({ path: relativePath.replace(/\\/g, '/') });
      } catch (err) {
        throw new BadRequestException(`Invalid image file: ${file.originalname}`);
      }
    }

    return uploadedPaths;
  }
}
