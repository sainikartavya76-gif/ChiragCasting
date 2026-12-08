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
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { COMPANY, DEFAULT_PRODUCTS, PRODUCT_CATEGORIES } from '../data/catalog';
import {
  compressImageToDataUrl,
  loadLocalEnquiries,
  loadLocalProducts,
  saveLocalEnquiries,
  saveLocalProducts,
} from '../lib/catalogStore';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Enquiry, Product, ProductCategory } from '../types';

export function AdminPage() {
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [tab, setTab] = useState<'products' | 'enquiries'>('products');
  const [products, setProducts] = useState<Product[]>(() => loadLocalProducts());
  const [enquiries, setEnquiries] = useState<Enquiry[]>(() => loadLocalEnquiries());
  const [statusMsg, setStatusMsg] = useState('');
  const [busy, setBusy] = useState(false);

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
    if (!isSupabaseConfigured || !supabase) {
      setProducts(loadLocalProducts());
      setEnquiries(loadLocalEnquiries());
      return;
    }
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
    if (error) setLoginError(error.message);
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

  // One-tap photo replacement directly from any product card
  const handleQuickPhotoReplace = async (p: Product, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const { blob, dataUrl } = await compressImageToDataUrl(file);
      let finalUrl = dataUrl;

      if (isSupabaseConfigured && supabase && !previewMode) {
        const fileName = `prod-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
        const { error: upErr } = await supabase.storage
          .from('product-images')
          .upload(fileName, blob, { contentType: 'image/jpeg', upsert: false });
        if (upErr) throw upErr;
        const { data: pub } = supabase.storage.from('product-images').getPublicUrl(fileName);
        finalUrl = pub.publicUrl;
        await supabase.from('products').update({ image_url: finalUrl }).eq('id', p.id);
        await loadDashboardData();
      } else {
        const updated = products.map((item) =>
          item.id === p.id ? { ...item, image_url: finalUrl } : item
        );
        setProducts(updated);
        saveLocalProducts(updated);
      }
      setStatusMsg(`Updated photo for "${p.name}".`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Photo upload failed.';
      setStatusMsg(`Error: ${msg}`);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!prodName.trim()) return;
    setBusy(true);
    setStatusMsg('');

    try {
      let finalImageUrl = prodImageUrl || '/images/L.jpg';

      if (prodFile) {
        const { blob, dataUrl } = await compressImageToDataUrl(prodFile);
        if (isSupabaseConfigured && supabase && !previewMode) {
          const fileName = `prod-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
          const { error: upErr } = await supabase.storage
            .from('product-images')
            .upload(fileName, blob, { contentType: 'image/jpeg', upsert: false });
          if (upErr) throw upErr;
          const { data: pub } = supabase.storage.from('product-images').getPublicUrl(fileName);
          finalImageUrl = pub.publicUrl;
        } else {
          finalImageUrl = dataUrl;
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
        const updated = editingId
          ? products.map((item) => (item.id === editingId ? { ...item, ...payload } : item))
          : [{ id: `local-${Date.now()}`, ...payload }, ...products];
        setProducts(updated);
        saveLocalProducts(updated);
      }

      setShowForm(false);
      setStatusMsg(editingId ? 'Product updated.' : 'New product published to website catalog.');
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
      const updated = products.map((item) =>
        item.id === p.id ? { ...item, is_active: !item.is_active } : item
      );
      setProducts(updated);
      saveLocalProducts(updated);
    }
  };

  const handleDeleteProduct = async (p: Product) => {
    if (!window.confirm(`Delete "${p.name}" from catalog?`)) return;
    if (isSupabaseConfigured && supabase && !previewMode) {
      await supabase.from('products').delete().eq('id', p.id);
      await loadDashboardData();
    } else {
      const updated = products.filter((item) => item.id !== p.id);
      setProducts(updated);
      saveLocalProducts(updated);
    }
    setStatusMsg(`Deleted "${p.name}".`);
  };

  const handleResetLocalDefaults = () => {
    if (!window.confirm('Restore default 14 products in local browser storage?')) return;
    setProducts(DEFAULT_PRODUCTS);
    saveLocalProducts(DEFAULT_PRODUCTS);
    setStatusMsg('Restored default 14 products.');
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
      setStatusMsg('Imported all 14 starter products into cloud database.');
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
      const updated = enquiries.map((e) => (e.id === id ? { ...e, status } : e));
      setEnquiries(updated);
      saveLocalEnquiries(updated);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-limestone text-ink flex items-center justify-center">
        <p className="font-mono text-sm text-mutedink">Checking session...</p>
      </div>
    );
  }

  const isAuthorized = Boolean(sessionEmail) || previewMode;

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-limestone text-ink flex flex-col justify-center px-4 py-12 glass-mist-backdrop">
        <div className="mx-auto w-full max-w-md rounded-[6px] bg-white border border-stoneborder p-6 sm:p-8 shadow-lg">
          <div className="flex items-center justify-between gap-3 pb-5 border-b border-stoneborder">
            <div className="flex items-center gap-3">
              <img
                src="/logo.png"
                alt="Chirag Casting"
                className="h-10 w-10 rounded-[50%] object-cover bg-white border border-stoneborder"
              />
              <div>
                <h1 className="font-display text-lg font-bold text-ink">Owner Product Portal</h1>
                <p className="font-mono text-[11px] text-mutedink">{COMPANY.name}</p>
              </div>
            </div>
            <Link
              to="/"
              className="text-xs font-mono text-mutedink hover:text-tealforge inline-flex items-center gap-1 whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Site
            </Link>
          </div>

          {!isSupabaseConfigured ? (
            <div className="mt-6 space-y-4">
              <div className="rounded-[4px] border border-tealforge/35 bg-tealforge/10 p-4 text-xs text-ink leading-relaxed">
                <p className="font-semibold text-tealforge mb-1">Local Browser Mode Ready</p>
                <p>
                  You can add products, upload photos from phone/PC, and test everything right now
                  (saved in browser). Add <code className="font-mono">VITE_SUPABASE_URL</code> &amp;{' '}
                  <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> later for multi-device
                  cloud sync.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewMode(true)}
                className="w-full py-3 rounded-[4px] bg-ink text-sm font-semibold text-white hover:bg-tealforge transition-colors"
              >
                Open Product &amp; Photo Uploader
              </button>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink/75 mb-1.5">
                  Admin Email
                </label>
                <input
                  required
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="manoj@chiragcasting.com"
                  className="w-full rounded-[4px] bg-white border border-stoneborder px-3.5 py-3 text-sm text-ink outline-none focus:border-tealforge"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink/75 mb-1.5">
                  Password
                </label>
                <input
                  required
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-[4px] bg-white border border-stoneborder px-3.5 py-3 text-sm text-ink outline-none focus:border-tealforge"
                />
              </div>
              {loginError && (
                <p className="text-xs text-red-700 bg-red-100 border border-red-300 rounded-[4px] px-3 py-2">
                  {loginError}
                </p>
              )}
              <button
                type="submit"
                disabled={signingIn}
                className="w-full py-3 rounded-[4px] bg-ink text-sm font-semibold text-white hover:bg-tealforge disabled:opacity-60 transition-colors"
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
    <div className="min-h-screen bg-limestone text-ink">
      <header className="sticky top-0 z-30 border-b border-stoneborder bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/logo.png"
              alt="Chirag Casting"
              className="h-9 w-9 rounded-[50%] object-cover bg-white border border-stoneborder shrink-0"
            />
            <div className="min-w-0">
              <p className="font-display text-sm sm:text-base font-bold truncate text-ink">
                <span className="sm:hidden">Product Portal</span>
                <span className="hidden sm:inline">Chirag Casting Portal</span>
              </p>
              <p className="font-mono text-[10px] text-mutedink truncate">
                {previewMode ? 'Local Mode' : sessionEmail}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/"
              className="whitespace-nowrap px-3 py-2 rounded-[4px] border border-stoneborder bg-white text-xs font-semibold text-ink hover:border-ink/40"
            >
              View Website
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[4px] border border-stoneborder bg-white text-xs font-semibold text-ink/80 hover:text-tealforge hover:border-tealforge"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-stoneborder">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('products')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] text-sm font-semibold border transition-colors ${
                tab === 'products'
                  ? 'bg-ink text-white border-ink'
                  : 'bg-white text-ink/75 border-stoneborder hover:text-ink'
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
                  ? 'bg-ink text-white border-ink'
                  : 'bg-white text-ink/75 border-stoneborder hover:text-ink'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Enquiries ({enquiries.length})</span>
            </button>
          </div>

          {tab === 'products' && (
            <div className="flex flex-wrap gap-2">
              {!isSupabaseConfigured && (
                <button
                  type="button"
                  onClick={handleResetLocalDefaults}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-[4px] border border-stoneborder bg-white text-xs font-semibold text-ink hover:border-ink/40"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-mutedink" />
                  <span>Reset Defaults</span>
                </button>
              )}
              {isSupabaseConfigured && products.length === 0 && (
                <button
                  type="button"
                  onClick={handleSeedDefaultProducts}
                  disabled={busy}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] border border-stoneborder bg-white text-xs font-semibold text-ink hover:border-tealforge"
                >
                  <Database className="w-4 h-4 text-tealforge" />
                  <span>Import Default 14 Products</span>
                </button>
              )}
              <button
                type="button"
                onClick={openNewProductForm}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] bg-tealforge text-sm font-semibold text-white hover:bg-teal-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product + Photo</span>
              </button>
            </div>
          )}
        </div>

        {statusMsg && (
          <div className="mt-4 px-4 py-3 rounded-[4px] bg-white border border-tealforge/50 text-sm text-ink flex items-center justify-between">
            <span>{statusMsg}</span>
            <button
              type="button"
              onClick={() => setStatusMsg('')}
              className="text-xs font-mono text-mutedink hover:text-ink"
            >
              Close
            </button>
          </div>
        )}

        {showForm && (
          <form
            onSubmit={handleSaveProduct}
            className="mt-6 rounded-[6px] bg-white border border-tealforge/50 p-5 sm:p-6 space-y-4 shadow-md"
          >
            <div className="flex items-center justify-between border-b border-stoneborder pb-3">
              <h2 className="font-display text-lg font-bold text-ink">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-xs font-mono text-mutedink hover:text-ink"
              >
                Cancel
              </button>
            </div>

            <div className="grid sm:grid-cols-12 gap-5 items-start">
              <div className="sm:col-span-4">
                <label className="block text-xs font-semibold text-ink/80 mb-2">
                  Product Photo *
                </label>
                <label className="block aspect-square rounded-[6px] border-2 border-dashed border-stoneborder bg-white overflow-hidden cursor-pointer hover:border-tealforge transition-colors relative">
                  {prodPreview ? (
                    <img
                      src={prodPreview}
                      alt="Product preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center p-4 text-center text-ink/70">
                      <Camera className="w-8 h-8 text-tealforge mb-2" />
                      <span className="text-xs font-semibold text-ink">
                        Tap to Upload / Take Photo
                      </span>
                      <span className="text-[11px] text-mutedink mt-1">
                        JPG, PNG, WEBP supported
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
                  <label className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-tealforge cursor-pointer hover:underline">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Different Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoSelect}
                      className="sr-only"
                    />
                  </label>
                )}
              </div>

              <div className="sm:col-span-8 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-ink/80 mb-1.5">
                    Product Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    placeholder="e.g. Heavy Duty CI V-Belt Pulley"
                    className="w-full rounded-[4px] bg-white border border-stoneborder px-3.5 py-2.5 text-sm text-ink outline-none focus:border-tealforge"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-ink/80 mb-1.5">
                      Category
                    </label>
                    <select
                      value={prodCategory}
                      onChange={(e) => setProdCategory(e.target.value as ProductCategory)}
                      className="w-full rounded-[4px] bg-white border border-stoneborder px-3.5 py-2.5 text-sm text-ink outline-none focus:border-tealforge"
                    >
                      {PRODUCT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink/80 mb-1.5">
                      Material Grade
                    </label>
                    <input
                      type="text"
                      value={prodMaterial}
                      onChange={(e) => setProdMaterial(e.target.value)}
                      placeholder="Cast Iron (CI) / Mild Steel"
                      className="w-full rounded-[4px] bg-white border border-stoneborder px-3.5 py-2.5 text-sm text-ink outline-none focus:border-tealforge"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink/80 mb-1.5">
                    Key Spec Line (Optional)
                  </label>
                  <input
                    type="text"
                    value={prodSpecs}
                    onChange={(e) => setProdSpecs(e.target.value)}
                    placeholder="e.g. Custom bore sizes | +/- 0.05 mm"
                    className="w-full rounded-[4px] bg-white border border-stoneborder px-3.5 py-2.5 text-sm text-ink outline-none focus:border-tealforge"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink/80 mb-1.5">
                    Short Description
                  </label>
                  <textarea
                    rows={3}
                    value={prodDesc}
                    onChange={(e) => setProdDesc(e.target.value)}
                    placeholder="Where is this part used? Any key feature?"
                    className="w-full rounded-[4px] bg-white border border-stoneborder px-3.5 py-2.5 text-sm text-ink outline-none focus:border-tealforge resize-none"
                  />
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-[4px] bg-ink text-sm font-semibold text-white hover:bg-tealforge disabled:opacity-60 transition-colors"
                  >
                    <Check className="w-4 h-4" />
                    <span>{busy ? 'Saving...' : editingId ? 'Save Changes' : 'Publish Product'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-4 py-3 rounded-[4px] border border-stoneborder bg-white text-sm text-ink/75 hover:text-ink"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}

        {tab === 'products' && (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((p) => (
              <div
                key={p.id}
                className={`rounded-[6px] bg-white border overflow-hidden flex flex-col ${
                  p.is_active ? 'border-stoneborder' : 'border-stoneborder opacity-60'
                }`}
              >
                <div className="aspect-[16/10] bg-white relative overflow-hidden border-b border-stoneborder">
                  <img
                    src={p.image_url}
                    alt={p.name}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-[4px] bg-ink/85 text-[10px] font-mono text-white">
                    {p.material}
                  </span>
                  {!p.is_active && (
                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded-[4px] bg-red-600 text-[10px] font-mono text-white">
                      HIDDEN
                    </span>
                  )}
                  <label
                    className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[4px] bg-ink/90 text-white text-[11px] font-semibold cursor-pointer hover:bg-tealforge transition-colors"
                    title="Upload new photo for this product"
                  >
                    <Camera className="w-3.5 h-3.5 text-tealforge" />
                    <span>New Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleQuickPhotoReplace(p, e)}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase text-tealforge font-semibold">
                      {p.category}
                    </p>
                    <h3 className="font-display text-base font-bold text-ink mt-0.5">
                      {p.name}
                    </h3>
                    <p className="text-xs text-ink/70 mt-1 line-clamp-2">{p.description}</p>
                  </div>

                  <div className="pt-3 border-t border-stoneborder flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditProductForm(p)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-[4px] bg-white border border-stoneborder text-xs font-semibold text-ink hover:border-tealforge"
                    >
                      <Pencil className="w-3.5 h-3.5 text-tealforge" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(p)}
                      title={p.is_active ? 'Hide from website' : 'Show on website'}
                      className="p-2 rounded-[4px] bg-white border border-stoneborder text-ink/75 hover:text-ink"
                    >
                      {p.is_active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(p)}
                      title="Delete product"
                      className="p-2 rounded-[4px] bg-white border border-stoneborder text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'enquiries' && (
          <div className="mt-6 space-y-4">
            {enquiries.length === 0 ? (
              <div className="rounded-[6px] bg-white border border-stoneborder p-10 text-center">
                <p className="font-semibold text-ink">No enquiries logged yet.</p>
                <p className="mt-1 text-xs text-mutedink">
                  Customer quote submissions from the website Contact Form appear here automatically.
                </p>
              </div>
            ) : (
              enquiries.map((enq) => (
                <div
                  key={enq.id}
                  className="rounded-[6px] bg-white border border-stoneborder p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display font-bold text-ink">{enq.name}</span>
                      <span
                        className={`px-2 py-0.5 rounded-[4px] font-mono text-[10px] uppercase ${
                          enq.status === 'new'
                            ? 'bg-tealforge/15 text-tealforge'
                            : enq.status === 'quoted'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-black/10 text-ink/70'
                        }`}
                      >
                        {enq.status}
                      </span>
                      {enq.product_interest && (
                        <span className="px-2 py-0.5 rounded-[4px] bg-white border border-stoneborder font-mono text-[10px] text-ink">
                          {enq.product_interest}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-mutedink tabular-nums">
                      {enq.phone} | {enq.email}
                    </p>
                    <p className="text-sm text-ink/85 whitespace-pre-line">{enq.message}</p>
                    {enq.drawing_url && (
                      <a
                        href={enq.drawing_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-tealforge hover:underline"
                      >
                        View Attached Drawing
                      </a>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href={`tel:${enq.phone}`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[4px] bg-white border border-stoneborder text-xs font-semibold text-ink hover:border-tealforge"
                    >
                      <Phone className="w-3.5 h-3.5 text-tealforge" />
                      <span>Call</span>
                    </a>
                    <a
                      href={`https://wa.me/${enq.phone.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[4px] bg-[#168743] text-xs font-semibold text-white"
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
                      className="px-2.5 py-2 rounded-[4px] bg-white border border-stoneborder text-xs text-ink outline-none"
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
