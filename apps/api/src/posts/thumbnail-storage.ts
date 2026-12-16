import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/** The parts of an uploaded file that matter here. */
export type ImageFile = { buffer: Buffer; mimetype: string };

const extensions: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
};

export const uploadsDir = (configured?: string) =>
  resolve(configured || 'uploads');

/** Keeps the thumbnails in a folder of the local disk (`UPLOADS_DIR`). */
@Injectable()
export class ThumbnailStorage {
  private readonly dir: string;

  constructor(config: ConfigService) {
    this.dir = uploadsDir(config.get<string>('UPLOADS_DIR'));
  }

  /** Returns the name given to the file; nothing in it comes from the client. */
  async save(content: Buffer, type: string): Promise<string> {
    const extension = extensions[type];
    if (!extension) throw new Error(`Unsupported image type: ${type}`);
    const name = randomUUID() + extension;
    await mkdir(this.dir, { recursive: true });
    await writeFile(join(this.dir, name), content);
    return name;
  }

  /** Null when the file is gone. */
  async read(name: string): Promise<{ content: Buffer; type: string } | null> {
    const type = Object.keys(extensions).find(
      (key) => extensions[key] === extname(name),
    );
    if (!type) return null;
    try {
      return { content: await readFile(join(this.dir, name)), type };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
      throw error;
    }
  }

  async remove(name: string): Promise<void> {
    await rm(join(this.dir, name), { force: true });
  }
}
