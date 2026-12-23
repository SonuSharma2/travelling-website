/** Image types the site accepts. The storage bucket is set up with the same rules. */
export const IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/avif': 'avif',
};

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
