'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Package, RefreshCw, Save, ShoppingCart } from 'lucide-react';

type Order = { id: string; status: string; paymentStatus: string; total: number; user: { phone: string }; items: { productName: string; quantity: number }[] };
type Product = { id: string; name: string; slug: string; category: string; description: string; price: number; image: string; stock: number; active: boolean };
type ProductForm = { name: string; slug: string; category: string; description: string; price: string; image: string; stock: string };
const empty: ProductForm = { name: '', slug: '', category: '', description: '', price: '', image: '', stock: '' };

export default function Admin() {
  const [tab, setTab] = useState<'orders' | 'products'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState<ProductForm>(empty);
  const [editing, setEditing] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true); setError('');
    try {
      const response = await fetch(tab === 'orders' ? '/api/admin/orders' : '/api/admin/products');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to load admin data');
      if (tab === 'orders') setOrders(data); else setProducts(data);
    } catch (e) { setError(e instanceof Error ? e.message : 'Admin access unavailable'); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, [tab]);

  async function updateOrder(id: string, status: string) {
    const response = await fetch('/api/admin/orders', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId: id, status }) });
    if (response.ok) void load(); else setError('Could not update order status.');
  }
  function editProduct(product: Product) {
    setEditing(product.id);
    setForm({ name: product.name, slug: product.slug, category: product.category, description: product.description, price: String(product.price), image: product.image, stock: String(product.stock) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  async function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setNotice('');
    const payload = { ...form, price: Number(form.price), stock: Number(form.stock) };
    try {
      const response = await fetch('/api/admin/products', { method: editing ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(editing ? { id: editing, ...payload } : payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save product');
      setForm(empty); setEditing(''); setNotice(editing ? 'Product updated.' : 'Product created.'); void load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save product'); }
  }
  async function toggleProduct(product: Product) {
    const response = await fetch('/api/admin/products', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: product.id, active: !product.active }) });
    if (response.ok) void load(); else setError('Could not update product visibility.');
  }
  const pill = (active: boolean): React.CSSProperties => ({ background: active ? '#171512' : 'white', color: active ? 'white' : '#171512' });

  return <main className="admin-shell" style={{ minHeight: '100vh', background: '#f1f0ec', padding: 30 }}>
    <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: 1200, margin: 'auto' }}><div><Link href="/" className="serif" style={{ fontSize: 28, fontWeight: 800 }}>DIVUZ<span style={{ color: 'var(--orange)' }}>.</span></Link><p style={{ fontSize: 10, letterSpacing: 2, color: '#777' }}>CONTROL ROOM</p></div><button onClick={() => void load()} className="pill"><RefreshCw size={14} style={{ display: 'inline' }} /> Refresh</button></header>
    <div style={{ maxWidth: 1200, margin: '35px auto' }}><h1 className="serif" style={{ fontSize: 54 }}>Good things,<br /><i>in motion.</i></h1>
      <div style={{ display: 'flex', gap: 10, margin: '25px 0' }}><button className="pill" onClick={() => setTab('orders')} style={pill(tab === 'orders')}><ShoppingCart size={14} style={{ display: 'inline' }} /> Orders</button><button className="pill" onClick={() => setTab('products')} style={pill(tab === 'products')}><Package size={14} style={{ display: 'inline' }} /> Products</button></div>
      {error && <p style={{ color: '#b33' }}>{error} — <Link href="/account?next=%2Fadmin">sign in with an administrator account</Link>.</p>}{notice && <p style={{ color: '#176b43' }}>{notice}</p>}
      {tab === 'orders' && <section style={{ background: 'white', borderRadius: 15, padding: 20, overflowX: 'auto' }}><h3>Recent orders</h3>{loading ? 'Loading…' : orders.length === 0 ? 'No orders yet.' : <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, textAlign: 'left' }}><thead><tr>{['Order', 'Customer', 'Items', 'Total', 'Payment', 'Status', 'Update'].map(x => <th key={x} style={{ padding: 12, borderBottom: '1px solid #ddd' }}>{x}</th>)}</tr></thead><tbody>{orders.map(o => <tr key={o.id}><td style={{ padding: 12 }}>{o.id.slice(-8)}</td><td style={{ padding: 12 }}>{o.user.phone}</td><td style={{ padding: 12 }}>{o.items.map(i => `${i.productName} ×${i.quantity}`).join(', ')}</td><td style={{ padding: 12 }}>₹{o.total.toLocaleString('en-IN')}</td><td style={{ padding: 12 }}>{o.paymentStatus}</td><td style={{ padding: 12 }}>{o.status}</td><td style={{ padding: 12 }}><select className="field" value={o.status} onChange={e => void updateOrder(o.id, e.target.value)}>{['CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RETURN_REQUESTED', 'RETURNED'].map(s => <option key={s}>{s}</option>)}</select></td></tr>)}</tbody></table>}</section>}
      {tab === 'products' && <><form onSubmit={saveProduct} style={{ background: 'white', borderRadius: 15, padding: 25, marginBottom: 18 }}><h3>{editing ? 'Modify product' : 'Add product'}</h3><div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 12, margin: '16px 0' }}>{([['name', 'Product name'], ['slug', 'URL slug'], ['category', 'Category'], ['price', 'Price (INR)'], ['stock', 'Stock quantity'], ['image', 'Image URL']] as const).map(([key, label]) => <label key={key} style={{ fontSize: 12 }}>{label}<input className="field" required value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} style={{ display: 'block', width: '100%', marginTop: 5 }} /></label>)}<label style={{ fontSize: 12, gridColumn: '1/-1' }}>Description<textarea className="field" required value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ display: 'block', width: '100%', marginTop: 5, minHeight: 70 }} /></label></div><button className="pill" type="submit"><Save size={14} style={{ display: 'inline' }} /> {editing ? 'Save changes' : 'Create product'}</button>{editing && <button type="button" className="pill" style={{ marginLeft: 8 }} onClick={() => { setEditing(''); setForm(empty); }}>Cancel</button>}</form>
        <section style={{ background: 'white', borderRadius: 15, padding: 20, overflowX: 'auto' }}><h3>Products</h3>{loading ? 'Loading…' : products.length === 0 ? 'No products yet.' : <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, textAlign: 'left' }}><thead><tr>{['Product', 'Category', 'Price', 'Stock', 'Visibility', 'Actions'].map(x => <th key={x} style={{ padding: 12, borderBottom: '1px solid #ddd' }}>{x}</th>)}</tr></thead><tbody>{products.map(p => <tr key={p.id}><td style={{ padding: 12 }}>{p.name}<br /><small>{p.slug}</small></td><td style={{ padding: 12 }}>{p.category}</td><td style={{ padding: 12 }}>₹{p.price.toLocaleString('en-IN')}</td><td style={{ padding: 12 }}>{p.stock}</td><td style={{ padding: 12 }}>{p.active ? 'Visible' : 'Hidden'}</td><td style={{ padding: 12, whiteSpace: 'nowrap' }}><button className="pill" onClick={() => editProduct(p)}>Edit</button> <button className="pill" onClick={() => void toggleProduct(p)}>{p.active ? 'Hide' : 'Show'}</button></td></tr>)}</tbody></table>}</section></>}
    </div><Link href="/" style={{ fontSize: 12, color: '#777' }}><ArrowLeft size={14} style={{ display: 'inline' }} /> Back to storefront</Link>
  </main>;
}
