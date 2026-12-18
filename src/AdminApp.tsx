import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, NavLink, Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowDownToLine, ArrowLeft, ArrowUpRight, Boxes, ChevronRight,
  CircleHelp, FileText, ImagePlus, LayoutDashboard, LogOut, Package,
  Plus, Save, Settings2, ShoppingBag, Trash2, Upload, X,
} from "lucide-react";
import { api, apiError } from "./api";
import type { Category, Product, SiteContent } from "./types";

type AuthResult = { accessToken: string; user: { email: string; role: string } };
const storeUrl = import.meta.env.VITE_STORE_URL || "http://localhost:3000";

function Protected({ children }: { children: ReactNode }) {
  return localStorage.getItem("anahion-admin-token") ? children : <Navigate to="/login" replace />;
}

export function AdminApp() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/*" element={<Protected><AdminShell /></Protected>} />
    </Routes>
  );
}

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const mutation = useMutation({
    mutationFn: async () => (await api.post<AuthResult>("/auth/login", { email, password })).data,
    onSuccess: ({ accessToken }) => {
      localStorage.setItem("anahion-admin-token", accessToken);
      navigate("/", { replace: true });
    },
    onError: (reason) => setError(apiError(reason)),
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    mutation.mutate();
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-brand"><img src="/logo.jpg" alt="ANAHION" /><span>ADMINISTRACIÓN</span></div>
        <p className="eyebrow">PANEL DEL NEGOCIO</p>
        <h1>Bienvenida de vuelta</h1>
        <p className="muted">Ingresa para administrar productos y contenido.</p>
        <form onSubmit={submit} className="form-stack">
          <label>Correo electrónico<input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ana@anahion.com" /></label>
          <label>Contraseña<input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Tu contraseña" /></label>
          {error && <p className="form-error">{error}</p>}
          <button className="button button-primary button-wide" disabled={mutation.isPending}>{mutation.isPending ? "Ingresando…" : "Iniciar sesión"}</button>
        </form>
        <p className="login-footnote">Acceso privado para el equipo ANAHION</p>
      </section>
    </main>
  );
}

const navigation = [
  { to: "/", label: "Resumen", icon: LayoutDashboard, end: true },
  { to: "/productos", label: "Productos", icon: ShoppingBag },
  { to: "/categorias", label: "Categorías", icon: Boxes },
  { to: "/contenido", label: "Contenido web", icon: FileText },
];

function AdminShell() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: async () => (await api.get<Category[]>("/admin/categories")).data });
  const { data: products = [] } = useQuery({ queryKey: ["products"], queryFn: async () => (await api.get<Product[]>("/admin/products")).data });
  const { data: content = [] } = useQuery({ queryKey: ["content"], queryFn: async () => (await api.get<SiteContent[]>("/admin/content")).data });
  const logout = () => {
    localStorage.removeItem("anahion-admin-token");
    queryClient.clear();
    navigate("/login", { replace: true });
  };

  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <Link to="/" className="sidebar-brand"><img src="/logo.jpg" alt="ANAHION" /><span><b>ANAHION</b><small>Panel de administración</small></span></Link>
        <p className="nav-caption">TIENDA</p>
        <nav className="side-nav">{navigation.map(({ to, label, icon: Icon, end }) => <NavLink to={to} end={end} key={to} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}><Icon size={18} strokeWidth={1.8} /><span>{label}</span>{label === "Productos" && <small>{products.length}</small>}</NavLink>)}</nav>
        <div className="sidebar-bottom"><a className="nav-link" href={storeUrl} target="_blank" rel="noreferrer"><ArrowUpRight size={18} /><span>Ver tienda</span></a><button className="nav-link" onClick={logout}><LogOut size={18} /><span>Cerrar sesión</span></button><div className="admin-profile"><span className="profile-avatar">A</span><span><b>Administradora</b><small>ANAHION · Ecuador</small></span><Settings2 size={16} /></div></div>
      </aside>
      <div className="main-column">
        <header className="topbar"><div className="breadcrumb">ANAHION <ChevronRight size={14} /> Administración</div><a href={storeUrl} target="_blank" rel="noreferrer" className="store-link">Abrir tienda <ArrowUpRight size={14} /></a></header>
        <main className="page-content"><Routes>
          <Route index element={<Dashboard products={products} categories={categories} content={content} />} />
          <Route path="productos" element={<ProductsPage products={products} />} />
          <Route path="productos/nuevo" element={<ProductForm categories={categories} />} />
          <Route path="productos/:id/editar" element={<ProductForm categories={categories} />} />
          <Route path="categorias" element={<CategoriesPage categories={categories} />} />
          <Route path="contenido" element={<ContentPage content={content} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes></main>
      </div>
    </div>
  );
}

function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <div className="page-heading"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="muted">{description}</p></div>{action}</div>;
}

function Dashboard({ products, categories, content }: { products: Product[]; categories: Category[]; content: SiteContent[] }) {
  const activeProducts = products.filter((item) => item.isActive).length;
  return <>
    <PageHeading eyebrow="TU TIENDA, EN UN SOLO LUGAR" title="Resumen" description="Administra el catálogo y mantén la tienda al día." />
    <section className="welcome-card"><div><p className="eyebrow">HOLA, ANA</p><h2>Tu taller digital está listo.</h2><p>Actualiza los productos y el contenido que ven tus clientes.</p><Link className="button button-light" to="/productos/nuevo"><Plus size={16} /> Añadir producto</Link></div><div className="welcome-mark"><ShoppingBag size={48} strokeWidth={1.1} /></div></section>
    <div className="stats-grid"><StatCard icon={<ShoppingBag />} label="Productos activos" value={activeProducts} detail={`${products.length} en total`} /><StatCard icon={<Boxes />} label="Categorías" value={categories.length} detail="Colecciones de la tienda" /><StatCard icon={<FileText />} label="Textos editables" value={content.length} detail="Contenido del sitio web" /></div>
    <section className="panel"><div className="panel-heading"><div><h2>Accesos rápidos</h2><p className="muted">Tareas frecuentes del catálogo.</p></div></div><div className="quick-links"><Link to="/productos" className="quick-link"><span className="quick-icon"><Package size={19} /></span><span><b>Administrar productos</b><small>Fotos, precio, categoría y personalización</small></span><ChevronRight size={18} /></Link><Link to="/categorias" className="quick-link"><span className="quick-icon"><Boxes size={19} /></span><span><b>Organizar categorías</b><small>Orden y visibilidad de las colecciones</small></span><ChevronRight size={18} /></Link><Link to="/contenido" className="quick-link"><span className="quick-icon"><FileText size={19} /></span><span><b>Editar contenido web</b><small>Textos principales de la página</small></span><ChevronRight size={18} /></Link></div></section>
  </>;
}

function StatCard({ icon, label, value, detail }: { icon: ReactNode; label: string; value: number; detail: string }) {
  return <article className="stat-card"><span className="stat-icon">{icon}</span><p>{label}</p><div><strong>{value}</strong><small>{detail}</small></div></article>;
}

function ProductsPage({ products }: { products: Product[] }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const removeMutation = useMutation({ mutationFn: (id: string) => api.delete(`/admin/products/${id}`), onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products"] }) });
  const visible = products.filter((item) => `${item.name} ${item.category?.name ?? ""}`.toLowerCase().includes(search.toLowerCase()));
  return <>
    <PageHeading eyebrow="CATÁLOGO" title="Productos" description="Gestiona las fotos, descripciones, precios y opciones de cada pieza." action={<Link className="button button-primary" to="/productos/nuevo"><Plus size={16} /> Nuevo producto</Link>} />
    <section className="panel"><div className="toolbar"><input className="search-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar productos…" /><span className="muted">{visible.length} productos</span></div>
      {!visible.length ? <EmptyState title="Aún no hay productos" text="Agrega el primer producto para mostrarlo en la tienda." action={<Link className="button button-primary" to="/productos/nuevo"><Plus size={16} /> Añadir producto</Link>} /> :
      <div className="product-table-wrap"><table className="data-table"><thead><tr><th>Producto</th><th>Categoría</th><th>Precio</th><th>Estado</th><th></th></tr></thead><tbody>{visible.map((product) => <tr key={product.id}><td><div className="product-cell">{product.images[0] ? <img src={resolveImage(product.images[0])} alt="" /> : <span className="image-placeholder"><ImagePlus size={18} /></span>}<span><b>{product.name}</b><small>/{product.slug}</small></span></div></td><td>{product.category?.name ?? "—"}</td><td>{product.price == null ? "Por definir" : `$${Number(product.price).toFixed(2)}`}</td><td><span className={`status-pill ${product.isActive ? "published" : "draft"}`}>{product.isActive ? "Publicado" : "Oculto"}</span></td><td><div className="row-actions"><button className="icon-button" title="Editar" onClick={() => navigate(`/productos/${product.id}/editar`)}><Settings2 size={16} /></button><button className="icon-button danger" title="Eliminar" onClick={() => window.confirm(`¿Eliminar ${product.name}?`) && removeMutation.mutate(product.id)}><Trash2 size={16} /></button></div></td></tr>)}</tbody></table></div>}
    </section>
  </>;
}

function ProductForm({ categories }: { categories: Category[] }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const client = useQueryClient();
  const { data: product } = useQuery({ queryKey: ["product", id], queryFn: async () => (await api.get<Product>(`/admin/products/${id}`)).data, enabled: Boolean(id) });
  const [form, setForm] = useState({ name: "", slug: "", sku: "", description: "", price: "", stock: "", categoryId: "", image: "", isActive: true, colors: "Crudo:#e7d9c6, Rosa:#e89bae, Negro:#292729, Azul:#425274", personalizationOptions: "Sin personalización, Nombre o iniciales, Frase o texto, Imagen o ilustración, Tengo otra idea", areas: "Un lado, Dos lados" });
  const [error, setError] = useState("");
  useEffect(() => { if (product) { const colors = Array.isArray(product.customization?.colors) ? (product.customization.colors as { name: string; value: string }[]).map((color) => `${color.name}:${color.value}`).join(", ") : "Crudo:#e7d9c6, Rosa:#e89bae, Negro:#292729, Azul:#425274"; const options = Array.isArray(product.customization?.personalizationOptions) ? (product.customization.personalizationOptions as string[]).join(", ") : "Sin personalización, Nombre o iniciales, Frase o texto, Imagen o ilustración, Tengo otra idea"; const areas = Array.isArray(product.customization?.areas) ? (product.customization.areas as string[]).join(", ") : "Un lado, Dos lados"; setForm({ name: product.name, slug: product.slug, sku: product.sku ?? "", description: product.description, price: product.price == null ? "" : String(product.price), stock: product.stock == null ? "" : String(product.stock), categoryId: product.categoryId, image: product.images[0] ?? "", isActive: product.isActive, colors, personalizationOptions: options, areas }); } }, [product]);
  const mutation = useMutation({
    mutationFn: (body: Record<string, unknown>) => id ? api.patch(`/admin/products/${id}`, body) : api.post("/admin/products", body),
    onSuccess: () => { client.invalidateQueries({ queryKey: ["products"] }); navigate("/productos"); },
    onError: (reason) => setError(apiError(reason)),
  });
  const uploadMutation = useMutation({ mutationFn: async (file: File) => { const data = new FormData(); data.append("file", file); return (await api.post<{ url: string }>("/admin/uploads", data)).data; }, onSuccess: ({ url }) => setForm((current) => ({ ...current, image: url })), onError: (reason) => setError(apiError(reason)) });

  function submit(event: FormEvent) {
    event.preventDefault(); setError("");
    const colors = form.colors.split(",").map((entry) => { const [name, value] = entry.trim().split(":"); return { name: name?.trim(), value: value?.trim() }; }).filter((color) => color.name && /^#[\da-f]{6}$/i.test(color.value ?? ""));
    mutation.mutate({ name: form.name, slug: form.slug, sku: form.sku || null, description: form.description, price: form.price === "" ? null : Number(form.price), stock: form.stock === "" ? null : Number(form.stock), categoryId: form.categoryId, images: form.image ? [form.image] : [], isActive: form.isActive, customization: { colors, personalizationOptions: form.personalizationOptions.split(",").map((item) => item.trim()).filter(Boolean), areas: form.areas.split(",").map((item) => item.trim()).filter(Boolean), allowCustomSize: true } });
  }
  function changeName(value: string) { const slug = value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); setForm((current) => ({ ...current, name: value, ...(id ? {} : { slug }) })); }

  return <>
    <PageHeading eyebrow="CATÁLOGO" title={id ? "Editar producto" : "Nuevo producto"} description="Completa los datos que verán tus clientes." action={<button className="button button-secondary" type="button" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Volver</button>} />
    <form className="panel editor-form" onSubmit={submit}>
      <div className="form-section"><h2>Información del producto</h2><div className="form-grid"><label>Nombre<input required value={form.name} onChange={(e) => changeName(e.target.value)} placeholder="Cartera tejida rosa" /></label><label>Slug / URL<input required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="cartera-tejida-rosa" /></label><label>Categoría<select required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}><option value="">Selecciona una categoría</option>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label><label>Código SKU (opcional)<input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="ANH-001" /></label><label className="span-2">Descripción<textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe el producto y sus materiales." /></label><label>Precio en USD (opcional)<input type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="Se puede dejar por definir" /></label><label>Stock (opcional)<input type="number" min="0" step="1" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} placeholder="Se puede dejar sin límite" /></label></div></div>
      <div className="form-section"><h2>Foto principal</h2><div className="upload-row">{form.image ? <img className="upload-preview" src={resolveImage(form.image)} alt="Vista previa" /> : <span className="upload-placeholder"><ImagePlus size={22} />Sin foto</span>}<div><label className="button button-secondary upload-button"><Upload size={16} /> Subir foto<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => e.target.files?.[0] && uploadMutation.mutate(e.target.files[0])} /></label><p className="muted">JPG, PNG o WebP. Máximo 8 MB.</p></div></div></div>
      <div className="form-section"><h2>Opciones de personalización</h2><div className="form-grid"><label className="span-2">Colores (nombre:código hexadecimal, separados por coma)<input value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} placeholder="Crudo:#e7d9c6, Negro:#292729" /></label><label className="span-2">Tipos de personalización (separados por coma)<textarea rows={2} value={form.personalizationOptions} onChange={(e) => setForm({ ...form, personalizationOptions: e.target.value })} /></label><label className="span-2">Área de impresión (separadas por coma)<input value={form.areas} onChange={(e) => setForm({ ...form, areas: e.target.value })} placeholder="Un lado, Dos lados" /></label></div><p className="muted">Estas opciones aparecerán en la página de detalle del producto. Para carteras puedes dejar el área vacía.</p></div>
      <label className="toggle-row"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /><span><b>Visible en la tienda</b><small>Los productos ocultos se conservan en administración.</small></span></label>
      {error && <p className="form-error">{error}</p>}
      <div className="form-actions"><button type="button" className="button button-secondary" onClick={() => navigate("/productos")}>Cancelar</button><button type="submit" className="button button-primary" disabled={mutation.isPending || uploadMutation.isPending}><Save size={16} />{mutation.isPending ? "Guardando…" : "Guardar producto"}</button></div>
    </form>
  </>;
}

function CategoriesPage({ categories }: { categories: Category[] }) {
  const client = useQueryClient();
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");
  const save = useMutation({ mutationFn: (body: Record<string, unknown>) => editing ? api.patch(`/admin/categories/${editing.id}`, body) : api.post("/admin/categories", body), onSuccess: () => { client.invalidateQueries({ queryKey: ["categories"] }); setEditing(null); setName(""); setDescription(""); setSortOrder(0); setIsActive(true); }, onError: (reason) => setError(apiError(reason)) });
  const remove = useMutation({ mutationFn: (id: string) => api.delete(`/admin/categories/${id}`), onSuccess: () => client.invalidateQueries({ queryKey: ["categories"] }), onError: (reason) => setError(apiError(reason)) });
  function startEdit(category: Category) { setEditing(category); setName(category.name); setDescription(category.description); setSortOrder(category.sortOrder); setIsActive(category.isActive); }
  function submit(event: FormEvent) { event.preventDefault(); const slug = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); save.mutate({ name, slug, description, sortOrder, isActive }); }
  return <>
    <PageHeading eyebrow="ORGANIZACIÓN" title="Categorías" description="Ordena los productos en las colecciones de la tienda." />
    <div className="two-column-layout"><section className="panel"><div className="panel-heading"><div><h2>Colecciones</h2><p className="muted">{categories.length} categorías</p></div></div>{categories.length ? <div className="category-list">{categories.map((category) => <article className="category-row" key={category.id}><div className="category-mark"><Boxes size={20} /></div><div className="category-info"><b>{category.name}</b><small>{category.description || "Sin descripción"}</small><span>{category.productCount ?? 0} productos · Orden {category.sortOrder}</span></div><span className={`status-pill ${category.isActive ? "published" : "draft"}`}>{category.isActive ? "Visible" : "Oculta"}</span><button className="icon-button" onClick={() => startEdit(category)} title="Editar"><Settings2 size={16} /></button><button className="icon-button danger" onClick={() => window.confirm(`¿Eliminar la categoría ${category.name}?`) && remove.mutate(category.id)} title="Eliminar"><Trash2 size={16} /></button></article>)}</div> : <EmptyState title="Crea tu primera categoría" text="Después podrás asignar productos a cada colección." />}</section>
      <form className="panel category-form" onSubmit={submit}><div className="panel-heading"><div><h2>{editing ? "Editar categoría" : "Nueva categoría"}</h2><p className="muted">Define el nombre y su descripción.</p></div>{editing && <button type="button" className="icon-button" onClick={() => { setEditing(null); setName(""); setDescription(""); setSortOrder(0); setIsActive(true); }}><X size={17} /></button>}</div><label>Nombre<input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Carteras tejidas" /></label><label>Descripción<textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Una breve descripción para la tienda." /></label><label>Orden de aparición<input type="number" min="0" step="1" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} /></label><label className="toggle-row"><input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} /><span><b>Visible en la tienda</b><small>Las categorías ocultas no aparecen en el catálogo público.</small></span></label>{error && <p className="form-error">{error}</p>}<button className="button button-primary button-wide" disabled={save.isPending}><Save size={16} />{editing ? "Guardar cambios" : "Crear categoría"}</button></form></div>
  </>;
}

function ContentPage({ content }: { content: SiteContent[] }) {
  const client = useQueryClient();
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  useEffect(() => { setDrafts(Object.fromEntries(content.map((item) => [item.key, typeof item.value === "string" ? item.value : JSON.stringify(item.value, null, 2) ?? ""]))); }, [content]);
  const save = useMutation({ mutationFn: ({ key, value }: { key: string; value: unknown }) => api.put(`/admin/content/${encodeURIComponent(key)}`, { value }), onSuccess: () => { setNotice("Contenido guardado."); client.invalidateQueries({ queryKey: ["content"] }); window.setTimeout(() => setNotice(""), 2500); }, onError: (reason) => setNotice(apiError(reason)) });
  return <>
    <PageHeading eyebrow="SITIO WEB" title="Contenido web" description="Edita los textos principales que aparecen en la tienda pública." action={<a className="button button-secondary" href={storeUrl} target="_blank" rel="noreferrer"><ArrowUpRight size={16} /> Ver cambios en la tienda</a>} />
    <section className="panel"><div className="content-intro"><span className="quick-icon"><FileText size={20} /></span><div><h2>Textos de la página principal</h2><p className="muted">Los cambios se guardan en la API y se muestran en la tienda al actualizarla.</p></div></div>{notice && <p className={notice.includes("guardado") ? "success-message" : "form-error"}>{notice}</p>}{content.length ? <div className="content-fields">{content.map((item) => <article className="content-field" key={item.key}><div><label htmlFor={`content-${item.key}`}>{contentLabel(item.key)}</label><code>{item.key}</code></div><textarea id={`content-${item.key}`} rows={3} value={drafts[item.key] ?? ""} onChange={(e) => setDrafts({ ...drafts, [item.key]: e.target.value })} /><button className="button button-secondary" onClick={() => save.mutate({ key: item.key, value: drafts[item.key] ?? "" })} disabled={save.isPending}><Save size={15} /> Guardar</button></article>)}</div> : <EmptyState title="Aún no hay textos conectados" text="La API agregará los campos editables al completar la configuración inicial." />}</section>
    <div className="help-note"><CircleHelp size={17} /><p><b>¿Quieres añadir más campos?</b> Puedes extender esta lista con nuevos textos e imágenes del sitio desde el catálogo de contenido.</p></div>
  </>;
}

function contentLabel(key: string) {
  const labels: Record<string, string> = { announcementText: "Franja superior", heroTitle: "Título principal", heroSubtitle: "Subtítulo principal", aboutTitle: "Título de la sección Nosotros", aboutText: "Texto de la sección Nosotros", contactTitle: "Título de contacto", contactDescription: "Texto de contacto" };
  return labels[key] ?? key;
}

function EmptyState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return <div className="empty-state"><span><ArrowDownToLine size={20} /></span><h3>{title}</h3><p>{text}</p>{action}</div>;
}

function resolveImage(url: string) {
  if (/^https?:\/\//i.test(url)) return url;
  const base = (import.meta.env.VITE_API_URL || "http://localhost:4000/api/v1").replace(/\/api\/v\d+\/?$/, "");
  if (url.startsWith("/uploads/")) return `${base}${url}`;
  return `${storeUrl}${url.startsWith("/") ? url : `/${url}`}`;
}
