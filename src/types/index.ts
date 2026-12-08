export type ProductCategory =
  | 'Pulleys & Flywheels'
  | 'Agricultural & Thresher'
  | 'Food & Kitchen'
  | 'Industrial Machinery';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  material: string;
  description: string;
  image_url: string;
  specs?: string;
  is_active: boolean;
  sort_order: number;
  created_at?: string;
}

export interface Enquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  product_interest?: string;
  message: string;
  drawing_url?: string;
  status: 'new' | 'quoted' | 'closed';
  created_at: string;
}

export interface Capability {
  code: string;
  title: string;
  summary: string;
  image: string;
  icon: 'flame' | 'factory' | 'cog' | 'shield';
}
