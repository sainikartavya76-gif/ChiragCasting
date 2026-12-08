import { DEFAULT_PRODUCTS } from '../data/catalog';
import { isSupabaseConfigured, supabase } from './supabase';
import type { Enquiry, Product } from '../types';

const LS_PRODUCTS_KEY = 'chirag_casting_products_v2';
const LS_ENQUIRIES_KEY = 'chirag_casting_enquiries_v2';

export async function compressImageToDataUrl(
  file: File,
  maxDim = 1200,
  quality = 0.82
): Promise<{ blob: Blob; dataUrl: string }> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmap.close();
    throw new Error('Canvas compression unavailable');
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const dataUrl = canvas.toDataURL('image/jpeg', quality);
  const blob = await new Promise<Blob>((resolve) => {
    canvas.toBlob((b) => resolve(b || file), 'image/jpeg', quality);
  });

  return { blob, dataUrl };
}

export function loadLocalProducts(): Product[] {
  try {
    const raw = localStorage.getItem(LS_PRODUCTS_KEY);
    if (!raw) return DEFAULT_PRODUCTS;
    const parsed = JSON.parse(raw) as Product[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_PRODUCTS;
  } catch {
    return DEFAULT_PRODUCTS;
  }
}

export function saveLocalProducts(products: Product[]) {
  localStorage.setItem(LS_PRODUCTS_KEY, JSON.stringify(products));
}

export function loadLocalEnquiries(): Enquiry[] {
  try {
    const raw = localStorage.getItem(LS_ENQUIRIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Enquiry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalEnquiries(enquiries: Enquiry[]) {
  localStorage.setItem(LS_ENQUIRIES_KEY, JSON.stringify(enquiries));
}

export async function fetchProducts(onlyActive = true): Promise<Product[]> {
  if (isSupabaseConfigured && supabase) {
    let query = supabase
      .from('products')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (onlyActive) {
      query = query.eq('is_active', true);
    }

    const { data, error } = await query;
    if (!error && data && data.length > 0) {
      return data as Product[];
    }
  }
  const local = loadLocalProducts();
  return onlyActive ? local.filter((p) => p.is_active) : local;
}
