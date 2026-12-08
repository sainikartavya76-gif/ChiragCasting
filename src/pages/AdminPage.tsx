import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Camera,
  Check,
  Database,
  Eye,
  EyeOff,
  FileText,
  LogOut,
  MessageCircle,
  Package,
  Pencil,
  Phone,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { COMPANY, DEFAULT_PRODUCTS, PRODUCT_CATEGORIES } from '../data/catalog';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Enquiry, Product, ProductCategory } from '../types';

async function compressImageToBlob(file: File, maxDim = 1200, quality = 0.84): Promise<Blob> {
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
    return file;
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  return await new Promise<Blob>((resolve) => {
    canvas.toBlob(
      (blob) => resolve(blob || file),
      'image/jpeg',
      quality
    );
  });
}

export function AdminPage() {
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);

  // Login form
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  // Dashboard tabs
  const [tab, setTab] = useState<'products' | 'enquiries'>('products');
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [busy, setBusy] = useState(false);

  // Add/Edit Product modal/form
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState<ProductCategory>('Pulleys & Flywheels');
  const [prodMaterial, setProdMaterial] = useState('Cast Iron (CI)');
  const [prodSpecs, setProdSpecs] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodImageUrl, setProdImageUrl] = useState('');
  const [prodFile, setProdFile] = useState<File | null>(null);
  const [prodPreview, setProdPreview] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSessionEmail(data.session?.user?.email ?? null);
      setAuthLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessionEmail(session?.user?.email ?? null);
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  const loadDashboardData = async () => {
    if (!isSupabaseConfigured || !supabase) return;
    setBusy(true);
    try {
      const [{ data: prodData }, { data: enqData }] = await Promise.all([
        supabase
          .from('products')
          .select('*')
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: true }),
        supabase.from('enquiries').select('*').order('created_at', { ascending: false }),
      ]);
      if (prodData) setProducts(prodData as Product[]);
      if (enqData) setEnquiries(enqData as Enquiry[]);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (sessionEmail && isSupabaseConfigured) {
      loadDashboardData();
    }
  }, [sessionEmail]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoginError('');
    setSigningIn(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: loginEmail.trim(),
      password: loginPassword,
    });
    setSigningIn(false);
    if (error) {
      setLoginError(error.message);
    }
  };

  const handleLogout = async () => {
    if (supabase) await supabase.auth.signOut();
    setSessionEmail(null);
    setPreviewMode(false);
  };

  const openNewProductForm = () => {
    setEditingId(null);
    setProdName('');
    setProdCategory('Pulleys & Flywheels');
    setProdMaterial('Cast Iron (CI)');
    setProdSpecs('');
    setProdDesc('');
    setProdImageUrl('');
    setProdFile(null);
    setProdPreview('');
    setShowForm(true);
    setStatusMsg('');
  };

  const openEditProductForm = (p: Product) => {
    setEditingId(p.id);
    setProdName(p.name);
    setProdCategory(p.category);
    setProdMaterial(p.material);
    setProdSpecs(p.specs || '');
    setProdDesc(p.description);
    setProdImageUrl(p.image_url);
    setProdFile(null);
    setProdPreview(p.image_url);
    setShowForm(true);
    setStatusMsg('');
  };

  const handlePhotoSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProdFile(file);
    setProdPreview(URL.createObjectURL(file));
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!prodName.trim()) return;
    setBusy(true);
    setStatusMsg('');

    try {
      let finalImageUrl = prodImageUrl || '/images/L.jpg';

      if (prodFile) {
        if (isSupabaseConfigured && supabase && !previewMode) {
          const compressed = await compressImageToBlob(prodFile);
          const fileName = `prod-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
          const { error: upErr } = await supabase.storage
            .from('product-images')
            .upload(fileName, compressed, { contentType: 'image/jpeg', upsert: false });
          if (upErr) throw upErr;

          const { data: pub } = supabase.storage.from('product-images').getPublicUrl(fileName);
          finalImageUrl = pub.publicUrl;
        } else {
          finalImageUrl = prodPreview;
        }
      }

      const payload = {
        name: prodName.trim(),
        category: prodCategory,
        material: prodMaterial.trim() || 'Cast Iron (CI)',
        specs: prodSpecs.trim() || 'OEM Specification',
        description:
          prodDesc.trim() || `${prodName.trim()} manufactured at Chirag Casting, Ajitgarh.`,
        image_url: finalImageUrl,
        is_active: true,
        sort_order: editingId
          ? products.find((x) => x.id === editingId)?.sort_order ?? products.length + 1
          : products.length + 1,
      };

      if (isSupabaseConfigured && supabase && !previewMode) {
        if (editingId) {
          const { error } = await supabase.from('products').update(payload).eq('id', editingId);
          if (error) throw error;
        } else {
          const { error } = await supabase.from('products').insert(payload);
          if (error) throw error;
        }
        await loadDashboardData();
      } else {
        if (editingId) {
          setProducts((prev) =>
            prev.map((item) => (item.id === editingId ? { ...item, ...payload } : item))
          );
        } else {
          setProducts((prev) => [
            { id: `local-${Date.now()}`, ...payload },
            ...prev,
          ]);
        }
      }

      setShowForm(false);
      setStatusMsg(editingId ? 'Product updated.' : 'New product published to catalog.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save product.';
      setStatusMsg(`Error: ${msg}`);
    } finally {
      setBusy(false);
    }
  };

  const handleToggleActive = async (p: Product) => {
    if (isSupabaseConfigured && supabase && !previewMode) {
      await supabase.from('products').update({ is_active: !p.is_active }).eq('id', p.id);
      await loadDashboardData();
    } else {
      setProducts((prev) =>
        prev.map((item) => (item.id === p.id ? { ...item, is_active: !item.is_active } : item))
      );
    }
  };

  const handleDeleteProduct = async (p: Product) => {
    if (!window.confirm(`Delete "${p.name}" from catalog?`)) return;
    if (isSupabaseConfigured && supabase && !previewMode) {
      await supabase.from('products').delete().eq('id', p.id);
      await loadDashboardData();
    } else {
      setProducts((prev) => prev.filter((item) => item.id !== p.id));
    }
    setStatusMsg(`Deleted "${p.name}".`);
  };

  const handleSeedDefaultProducts = async () => {
    if (!isSupabaseConfigured || !supabase) return;
    setBusy(true);
    const rows = DEFAULT_PRODUCTS.map((p) => ({
      name: p.name,
      category: p.category,
      material: p.material,
      description: p.description,
      image_url: p.image_url,
      specs: p.specs,
      is_active: p.is_active,
      sort_order: p.sort_order,
    }));
    const { error } = await supabase.from('products').insert(rows);
    if (!error) {
      await loadDashboardData();
      setStatusMsg('Imported all 14 starter products into database.');
    } else {
      setStatusMsg(`Seed error: ${error.message}`);
    }
    setBusy(false);
  };

  const handleEnquiryStatus = async (id: string, status: Enquiry['status']) => {
    if (isSupabaseConfigured && supabase && !previewMode) {
      await supabase.from('enquiries').update({ status }).eq('id', id);
      await loadDashboardData();
    } else {
      setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-obsidian text-white flex items-center justify-center">
        <p className="font-mono text-sm text-white/70">Checking session...</p>
      </div>
    );
  }

  const isAuthorized = Boolean(sessionEmail) || previewMode;

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-obsidian text-white flex flex-col justify-center px-4 py-12 foundry-grid">
        <div className="mx-auto w-full max-w-md rounded-[6px] bg-graphite border border-white/15 p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3 pb-5 border-b border-white/10">
            <div className="flex items-center gap-3">
              <img
                src="/logo.png"
                alt="Chirag Casting"
                className="h-10 w-10 rounded-[50%] object-cover bg-white"
              />
              <div>
                <h1 className="font-display text-lg font-bold text-white">Client Product Portal</h1>
                <p className="font-mono text-[11px] text-white/55">{COMPANY.name}</p>
              </div>
            </div>
            <Link
              to="/"
              className="text-xs font-mono text-white/65 hover:text-ember inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Site
            </Link>
          </div>

          {!isSupabaseConfigured ? (
            <div className="mt-6 space-y-4">
              <div className="rounded-[4px] border border-ember/40 bg-ember/10 p-4 text-xs text-white/85 leading-relaxed">
                <p className="font-semibold text-ember mb-1">Backend Env Not Connected Yet</p>
                <p>
                  Add <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
                  <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> in{' '}
                  <code className="font-mono">.env</code> and run{' '}
                  <code className="font-mono">supabase/schema.sql</code> to enable live phone uploads
                  and login.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewMode(true)}
                className="w-full py-3 rounded-[4px] bg-gradient-to-r from-ember to-forge text-sm font-semibold text-white hover:brightness-110 transition"
              >
                Open Portal UI Preview
              </button>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-white/75 mb-1.5">
                  Admin Email
                </label>
                <input
                  required
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="manoj@chiragcasting.com"
                  className="w-full rounded-[4px] bg-obsidian border border-white/15 px-3.5 py-3 text-sm text-white outline-none focus:border-ember"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/75 mb-1.5">
                  Password
                </label>
                <input
                  required
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-[4px] bg-obsidian border border-white/15 px-3.5 py-3 text-sm text-white outline-none focus:border-ember"
                />
              </div>
              {loginError && (
                <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 rounded-[4px] px-3 py-2">
                  {loginError}
                </p>
              )}
              <button
                type="submit"
                disabled={signingIn}
                className="w-full py-3 rounded-[4px] bg-gradient-to-r from-ember to-forge text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60"
              >
                {signingIn ? 'Signing in...' : 'Sign In to Manage Products'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-obsidian text-white">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-graphite/95 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/logo.png"
              alt="Chirag Casting"
              className="h-9 w-9 rounded-[50%] object-cover bg-white shrink-0"
            />
            <div className="min-w-0">
              <p className="font-display text-sm sm:text-base font-bold truncate">
                Chirag Casting Portal
              </p>
              <p className="font-mono text-[10px] text-white/55 truncate">
                {previewMode ? 'UI Preview Mode (No DB connected)' : sessionEmail}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/"
              className="whitespace-nowrap px-3 py-2 rounded-[4px] border border-white/15 text-xs font-semibold text-white/85 hover:border-white/35"
            >
              View Website
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[4px] border border-white/15 text-xs font-semibold text-white/80 hover:text-ember hover:border-ember"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-8">
        {/* Tabs + Add Button */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-white/10">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('products')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] text-sm font-semibold border transition-colors ${
                tab === 'products'
                  ? 'bg-ember text-white border-ember'
                  : 'bg-graphite text-white/75 border-white/15 hover:text-white'
              }`}
            >
              <Package className="w-4 h-4" />
              <span>Products ({products.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('enquiries')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] text-sm font-semibold border transition-colors ${
                tab === 'enquiries'
                  ? 'bg-ember text-white border-ember'
                  : 'bg-graphite text-white/75 border-white/15 hover:text-white'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Enquiries ({enquiries.length})</span>
            </button>
          </div>

          {tab === 'products' && (
            <div className="flex flex-wrap gap-2">
              {isSupabaseConfigured && products.length === 0 && (
                <button
                  type="button"
                  onClick={handleSeedDefaultProducts}
                  disabled={busy}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] border border-white/20 bg-graphite text-xs font-semibold text-white hover:border-ember"
                >
                  <Database className="w-4 h-4 text-ember" />
                  <span>Import Default 14 Products</span>
                </button>
              )}
              <button
                type="button"
                onClick={openNewProductForm}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] bg-gradient-to-r from-ember to-forge text-sm font-semibold text-white hover:brightness-110"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product</span>
              </button>
            </div>
          )}
        </div>

        {statusMsg && (
          <div className="mt-4 px-4 py-3 rounded-[4px] bg-graphite border border-ember/40 text-sm text-white flex items-center justify-between">
            <span>{statusMsg}</span>
            <button
              type="button"
              onClick={() => setStatusMsg('')}
              className="text-xs font-mono text-white/60 hover:text-white"
            >
              Close
            </button>
          </div>
        )}

        {/* Add/Edit Product Drawer/Form */}
        {showForm && (
          <form
            onSubmit={handleSaveProduct}
            className="mt-6 rounded-[6px] bg-graphite border border-ember/40 p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-display text-lg font-bold text-white">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-xs font-mono text-white/60 hover:text-white"
              >
                Cancel
              </button>
            </div>

            <div className="grid sm:grid-cols-12 gap-5 items-start">
              {/* Photo Upload Box */}
              <div className="sm:col-span-4">
                <label className="block text-xs font-semibold text-white/75 mb-2">
                  Product Photo *
                </label>
                <label className="block aspect-square rounded-[6px] border-2 border-dashed border-white/20 bg-obsidian overflow-hidden cursor-pointer hover:border-ember transition-colors relative">
                  {prodPreview ? (
                    <img
                      src={prodPreview}
                      alt="Product preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center p-4 text-center text-white/60">
                      <Camera className="w-8 h-8 text-ember mb-2" />
                      <span className="text-xs font-semibold text-white">
                        Tap to Upload / Take Photo
                      </span>
                      <span className="text-[11px] text-white/45 mt-1">
                        Auto-compressed for fast loading
                      </span>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoSelect}
                    className="sr-only"
                  />
                </label>
                {prodPreview && (
                  <label className="mt-2 inline-flex items-center gap-1.5 text-xs text-ember cursor-pointer hover:underline">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Change Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoSelect}
                      className="sr-only"
                    />
                  </label>
                )}
              </div>

              {/* Fields */}
              <div className="sm:col-span-8 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-white/75 mb-1.5">
                    Product Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    placeholder="e.g. Heavy Duty CI V-Belt Pulley"
                    className="w-full rounded-[4px] bg-obsidian border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-ember"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-white/75 mb-1.5">
                      Category
                    </label>
                    <select
                      value={prodCategory}
                      onChange={(e) => setProdCategory(e.target.value as ProductCategory)}
                      className="w-full rounded-[4px] bg-obsidian border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-ember"
                    >
                      {PRODUCT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-white/75 mb-1.5">
                      Material Grade
                    </label>
                    <input
                      type="text"
                      value={prodMaterial}
                      onChange={(e) => setProdMaterial(e.target.value)}
                      placeholder="Cast Iron (CI) / Mild Steel"
                      className="w-full rounded-[4px] bg-obsidian border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-ember"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white/75 mb-1.5">
                    Key Spec Line (Optional)
                  </label>
                  <input
                    type="text"
                    value={prodSpecs}
                    onChange={(e) => setProdSpecs(e.target.value)}
                    placeholder="e.g. Custom bore sizes | +/- 0.05 mm"
                    className="w-full rounded-[4px] bg-obsidian border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-ember"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white/75 mb-1.5">
                    Short Description
                  </label>
                  <textarea
                    rows={3}
                    value={prodDesc}
                    onChange={(e) => setProdDesc(e.target.value)}
                    placeholder="Where is this part used? Any key feature?"
                    className="w-full rounded-[4px] bg-obsidian border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-ember resize-none"
                  />
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-[4px] bg-gradient-to-r from-ember to-forge text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60"
                  >
                    <Check className="w-4 h-4" />
                    <span>{busy ? 'Saving...' : editingId ? 'Save Changes' : 'Publish Product'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-4 py-3 rounded-[4px] border border-white/15 text-sm text-white/75 hover:text-white"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* PRODUCTS TAB */}
        {tab === 'products' && (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((p) => (
              <div
                key={p.id}
                className={`rounded-[6px] bg-graphite border overflow-hidden flex flex-col ${
                  p.is_active ? 'border-white/10' : 'border-white/5 opacity-60'
                }`}
              >
                <div className="aspect-[16/10] bg-white relative overflow-hidden">
                  <img
                    src={p.image_url}
                    alt={p.name}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-[4px] bg-obsidian/85 text-[10px] font-mono text-white">
                    {p.material}
                  </span>
                  {!p.is_active && (
                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded-[4px] bg-red-600 text-[10px] font-mono text-white">
                      HIDDEN
                    </span>
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase text-ember">{p.category}</p>
                    <h3 className="font-display text-base font-bold text-white mt-0.5">
                      {p.name}
                    </h3>
                    <p className="text-xs text-white/60 mt-1 line-clamp-2">{p.description}</p>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditProductForm(p)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-[4px] bg-obsidian border border-white/15 text-xs font-semibold hover:border-ember"
                    >
                      <Pencil className="w-3.5 h-3.5 text-ember" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(p)}
                      title={p.is_active ? 'Hide from website' : 'Show on website'}
                      className="p-2 rounded-[4px] bg-obsidian border border-white/15 text-white/75 hover:text-white"
                    >
                      {p.is_active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(p)}
                      title="Delete product"
                      className="p-2 rounded-[4px] bg-obsidian border border-white/15 text-red-400 hover:bg-red-500/15"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ENQUIRIES TAB */}
        {tab === 'enquiries' && (
          <div className="mt-6 space-y-4">
            {enquiries.length === 0 ? (
              <div className="rounded-[6px] bg-graphite border border-white/10 p-10 text-center">
                <p className="font-semibold text-white">No enquiries logged in database yet.</p>
                <p className="mt-1 text-xs text-white/60">
                  Customer quote submissions from the website Contact Form will appear here automatically.
                </p>
              </div>
            ) : (
              enquiries.map((enq) => (
                <div
                  key={enq.id}
                  className="rounded-[6px] bg-graphite border border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display font-bold text-white">{enq.name}</span>
                      <span
                        className={`px-2 py-0.5 rounded-[4px] font-mono text-[10px] uppercase ${
                          enq.status === 'new'
                            ? 'bg-ember/20 text-ember'
                            : enq.status === 'quoted'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-white/10 text-white/60'
                        }`}
                      >
                        {enq.status}
                      </span>
                      {enq.product_interest && (
                        <span className="px-2 py-0.5 rounded-[4px] bg-white/10 font-mono text-[10px] text-white/80">
                          {enq.product_interest}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-white/65 tabular-nums">
                      {enq.phone} | {enq.email}
                    </p>
                    <p className="text-sm text-white/85 whitespace-pre-line">{enq.message}</p>
                    {enq.drawing_url && (
                      <a
                        href={enq.drawing_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-ember hover:underline"
                      >
                        View Attached Drawing
                      </a>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href={`tel:${enq.phone}`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[4px] bg-obsidian border border-white/15 text-xs font-semibold hover:border-ember"
                    >
                      <Phone className="w-3.5 h-3.5 text-ember" />
                      <span>Call</span>
                    </a>
                    <a
                      href={`https://wa.me/${enq.phone.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[4px] bg-[#1D9E4E] text-xs font-semibold text-white"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                    <select
                      value={enq.status}
                      onChange={(e) =>
                        handleEnquiryStatus(enq.id, e.target.value as Enquiry['status'])
                      }
                      aria-label="Update enquiry status"
                      className="px-2.5 py-2 rounded-[4px] bg-obsidian border border-white/15 text-xs text-white outline-none"
                    >
                      <option value="new">New</option>
                      <option value="quoted">Quoted</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
