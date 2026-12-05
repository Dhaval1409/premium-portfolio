import { NextResponse } from 'next/server';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
};

const MAX_FILE_SIZE = 8 * 1024 * 1024; // 8 MB per image
const MAX_FILES = 20;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const rawEntries = [
      ...formData.getAll('files'),
      ...formData.getAll('file'),
    ];

    const files = rawEntries.filter(
      (entry): entry is File => entry instanceof File && entry.size > 0
    );

    if (files.length === 0) {
      return NextResponse.json(
        { error: 'Please select at least one image file to upload.' },
        { status: 400 }
      );
    }

    if (files.length > MAX_FILES) {
      return NextResponse.json(
        { error: `You can upload up to ${MAX_FILES} images at once.` },
        { status: 400 }
      );
    }

    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadDir, { recursive: true });

    const uploaded: { url: string; originalName: string; size: number }[] = [];

    for (const file of files) {
      const ext = ALLOWED_TYPES[file.type];
      if (!ext) {
        return NextResponse.json(
          { error: `Unsupported file type: ${file.type || file.name}. Use JPG, PNG, WebP, GIF, or AVIF.` },
          { status: 400 }
        );
      }

      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: `File "${file.name}" exceeds the 8 MB size limit.` },
          { status: 400 }
        );
      }

      const safeBase = path
        .basename(file.name, path.extname(file.name))
        .toLowerCase()
        .replace(/[^a-z0-9-_]/g, '-')
        .replace(/-+/g, '-')
        .slice(0, 40) || 'image';

      const uniqueId = crypto.randomBytes(4).toString('hex');
      const fileName = `${Date.now()}-${uniqueId}-${safeBase}${ext}`;
      const filePath = path.join(uploadDir, fileName);

      const arrayBuffer = await file.arrayBuffer();
      await writeFile(filePath, Buffer.from(arrayBuffer));

      uploaded.push({
        url: `/api/uploads/${fileName}`,
        originalName: file.name,
        size: file.size,
      });
    }

    return NextResponse.json(
      {
        success: true,
        urls: uploaded.map((item) => item.url),
        files: uploaded,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to process image upload.' },
      { status: 500 }
    );
  }
}
