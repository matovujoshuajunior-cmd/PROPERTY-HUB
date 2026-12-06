import { supabase } from './supabase';

export async function compressAndUploadImage(
  file: File,
  userId: string,
  bucket: string = 'property-media'
): Promise<string> {
  let compressedFile: File = file;
  
  if (typeof window !== 'undefined' && (window as any).imageCompression) {
    const options = {
      maxSizeMB: 0.25,
      maxWidthOrHeight: 1600,
      useWebWorker: true,
      fileType: 'image/jpeg',
      initialQuality: 0.8
    };
    compressedFile = await (window as any).imageCompression(file, options);
  }

  const timestamp = Date.now();
  const randomStr = Math.random().toString(36).substring(2, 8);
  const filename = `${userId}/${timestamp}_${randomStr}.jpg`;

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(filename, compressedFile, {
      contentType: 'image/jpeg',
      cacheControl: '31536000',
      upsert: false
    });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from(bucket).getPublicUrl(filename);
  return data.publicUrl;
}

export async function uploadMultipleImages(
  files: FileList,
  userId: string,
  onProgress?: (current: number, total: number) => void
): Promise<string[]> {
  const urls: string[] = [];
  const total = files.length;

  for (let i = 0; i < total; i++) {
    const file = files[i];
    if (!file.type.startsWith('image/')) continue;

    const url = await compressAndUploadImage(file, userId);
    urls.push(url);

    if (onProgress) {
      onProgress(i + 1, total);
    }
  }

  return urls;
}
