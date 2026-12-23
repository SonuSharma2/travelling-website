import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import { randomUUID } from 'crypto';
import path from 'path';
import { getAdminSession } from '@/lib/auth';

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

// Identify images by content; the client-supplied name and MIME type can't be trusted.
function detectImage(b: Buffer): { ext: string; mime: string } | null {
  if (b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return { ext: 'jpg', mime: 'image/jpeg' };
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
    return { ext: 'png', mime: 'image/png' };
  if (/^GIF8[79]a$/.test(b.toString('latin1', 0, 6))) return { ext: 'gif', mime: 'image/gif' };
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP')
    return { ext: 'webp', mime: 'image/webp' };
  if (/^ftypavi[fs]$/.test(b.toString('latin1', 4, 12))) return { ext: 'avif', mime: 'image/avif' };
  return null;
}

export async function POST(request: NextRequest) {
  try {
    if (!(await getAdminSession())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: 'Images must be 10 MB or smaller' }, { status: 413 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const image = detectImage(buffer);
    if (!image) {
      return NextResponse.json({ error: 'Only JPEG, PNG, GIF, WebP and AVIF images are allowed' }, { status: 415 });
    }

    // 1. If Cloudinary credentials exist, upload to Cloudinary
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (cloudName && apiKey && apiSecret) {
      try {
        const base64Data = buffer.toString('base64');
        const fileUri = `data:${image.mime};base64,${base64Data}`;

        const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
        const uploadForm = new FormData();
        uploadForm.append('file', fileUri);
        uploadForm.append('upload_preset', 'ml_default');

        const cloudRes = await fetch(cloudinaryUrl, {
          method: 'POST',
          body: uploadForm,
        });

        if (cloudRes.ok) {
          const cloudData = await cloudRes.json();
          return NextResponse.json({
            url: cloudData.secure_url,
            publicId: cloudData.public_id,
            width: cloudData.width,
            height: cloudData.height,
          });
        }
      } catch (err) {
        console.warn('Cloudinary upload fallback to local storage:', err);
      }
    }

    // 2. Built-in Local Storage fallback (instant zero-config support)
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true });
    }

    const sanitizedName = `${randomUUID()}.${image.ext}`;
    const filePath = path.join(uploadsDir, sanitizedName);
    await writeFile(filePath, buffer);

    const publicUrl = `/uploads/${sanitizedName}`;

    return NextResponse.json({
      url: publicUrl,
      fileName: sanitizedName,
      size: file.size,
      success: true,
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Failed to upload image' }, { status: 500 });
  }
}
