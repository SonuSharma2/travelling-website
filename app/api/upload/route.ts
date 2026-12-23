import { randomUUID } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { IMAGE_TYPES, MAX_UPLOAD_BYTES } from '@/lib/media';
import { getStorage } from '@/lib/supabase';

/**
 * Hands a signed-in admin a one-time URL to upload one image straight to storage, because Vercel
 * rejects request bodies over 4.5 MB. The bucket itself also enforces the size and type limits.
 */
export async function POST(request: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { type, size } = await request.json().catch(() => ({}));
  if (typeof type !== 'string' || !Object.hasOwn(IMAGE_TYPES, type)) {
    return NextResponse.json({ error: 'Only JPEG, PNG, GIF, WebP and AVIF images are allowed' }, { status: 415 });
  }
  if (typeof size !== 'number' || !(size > 0 && size <= MAX_UPLOAD_BYTES)) {
    return NextResponse.json({ error: 'Images must be 10 MB or smaller' }, { status: 413 });
  }

  try {
    const storage = getStorage();
    const path = `photos/${randomUUID()}.${IMAGE_TYPES[type]}`;
    const { data, error } = await storage.createSignedUploadUrl(path);
    if (error) throw error;

    return NextResponse.json({ uploadUrl: data.signedUrl, url: storage.getPublicUrl(path).data.publicUrl });
  } catch (error) {
    console.error('Could not create an upload URL:', error);
    return NextResponse.json({ error: 'Photo storage is unavailable' }, { status: 502 });
  }
}
