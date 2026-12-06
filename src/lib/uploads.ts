import { supabase } from './supabase';

let loader: Promise<any> | null = null;

function compressor(): Promise<any> {
  const w = window as any;
  if (typeof w.imageCompression === 'function') return Promise.resolve(w.imageCompression);
  if (loader) return loader;
  loader = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/browser-image-compression@2.0.2/dist/browser-image-compression.js';
    s.onload = () => resolve((window as any).imageCompression);
    s.onerror = () => reject(new Error('Could not load the image compressor'));
    document.head.appendChild(s);
  });
  return loader;
}

export async function compressAndUploadImage(file: File, userId: string, bucket = 'property-media') {
  let payload: File = file;
  try {
    const fn = await compressor();
    if (typeof fn === 'function') {
      payload = await fn(file, {
        maxSizeMB: 0.28, maxWidthOrHeight: 1600, useWebWorker: true,
        fileType: 'image/jpeg', initialQuality: 0.82
      });
    }
  } catch {
    payload = file;
  }
  const name = `${userId}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.jpg`;
  const { error } = await supabase.storage.from(bucket).upload(name, payload, {
    contentType: payload.type || 'image/jpeg', cacheControl: '31536000', upsert: false
  });
  if (error) throw error;
  return supabase.storage.from(bucket).getPublicUrl(name).data.publicUrl;
}

export async function uploadMultipleImages(
  files: FileList | File[], userId: string, onProgress?: (done: number, total: number) => void
) {
  const list = Array.from(files as any as File[]).filter(f => f && String(f.type).startsWith('image/'));
  const urls: string[] = [];
  for (let i = 0; i < list.length; i++) {
    urls.push(await compressAndUploadImage(list[i], userId));
    onProgress?.(i + 1, list.length);
  }
  return urls;
}
