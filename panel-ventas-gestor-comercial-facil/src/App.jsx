import React, { useEffect, useState, useMemo } from "react";

const STORAGE_KEYS = {
  PRODUCTS: "pv_products_v1",
  SALES: "pv_sales_v1",
};

const uid = () => Math.random().toString(36).slice(2, 9);

function useLocalState(key, defaultValue) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : defaultValue;
    } catch (e) {
      return defaultValue;
    }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(state));
  }, [key, state]);
  return [state, setState];
}

function Sidebar({ section, setSection }) {
  const items = [
    { id: "home", label: "Inicio", icon: "🏠" },
    { id: "products", label: "Productos", icon: "📦" },
    { id: "sales", label: "Ventas", icon: "🧾" },
    { id: "reports", label: "Reportes", icon: "📊" },
  ];
  return (
    <div className="w-64 bg-white border-r p-4 h-screen">
      <h1 className="text-2xl font-bold mb-6">Gestor Comercial Fácil</h1>
      <nav className="space-y-2">
        {items.map((it) => (
          <button
            key={it.id}
            onClick={() => setSection(it.id)}
            className={`flex items-center gap-3 w-full p-3 rounded-md text-left hover:bg-gray-50 transition ${
              section === it.id ? "bg-gray-100 font-semibold" : ""
            }`}
          >
            <span className="text-lg">{it.icon}</span>
            <span>{it.label}</span>
          </button>
        ))}
      </nav>
      <div className="mt-8 text-sm text-gray-600">
        <div className="mb-2">Usuario: <strong>Vendedor</strong></div>
        <div className="text-xs">App simple - datos guardados localmente</div>
      </div>
    </div>
  );
}

function ProductsPanel({ products, setProducts }) {
  const [form, setForm] = useState({ name: "", sku: "", price: "", currency: "ARS", priceWholesale: "", stock: "", stockMin: "" });
  const [editingId, setEditingId] = useState(null);

  function resetForm() {
    setForm({ name: "", sku: "", price: "", currency: "ARS", priceWholesale: "", stock: "", stockMin: "" });
    setEditingId(null);
  }

  function onSubmit(e) {
    e.preventDefault();
    if (!form.name || !form.price) return alert("Nombre y precio son obligatorios");
    const newItem = {
      id: editingId || uid(),
      name: form.name,
      sku: form.sku || undefined,
      price: parseFloat(form.price) || 0,
      currency: form.currency || "ARS",
      priceWholesale: parseFloat(form.priceWholesale) || parseFloat(form.price) || 0,
      stock: parseInt(form.stock || 0),
      stockMin: parseInt(form.stockMin || 0),
    };
    if (editingId) {
      setProducts(products.map(p => p.id === editingId ? newItem : p));
    } else {
      setProducts([newItem, ...products]);
    }
    resetForm();
  }

  function onEdit(p) {
    setEditingId(p.id);
    setForm({ name: p.name, sku: p.sku || "", price: String(p.price), currency: p.currency || "ARS", priceWholesale: String(p.priceWholesale || p.price), stock: String(p.stock), stockMin: String(p.stockMin || 0) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function onDelete(id) {
    if (!confirm("Eliminar producto?")) return;
    setProducts(products.filter(p => p.id !== id));
  }

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-4">Productos</h2>
      <form onSubmit={onSubmit} className="bg-white p-4 rounded-md shadow-sm mb-6">
        <div className="grid grid-cols-3 gap-3">
          <input className="p-2 border rounded" placeholder="Nombre" value={form.name} onChange={e=>setForm({...form, name: e.target.value})} />
          <input className="p-2 border rounded" placeholder="SKU (opcional)" value={form.sku} onChange={e=>setForm({...form, sku: e.target.value})} />
          <select className="p-2 border rounded" value={form.currency} onChange={e=>setForm({...form, currency: e.target.value})}>
            <option value="ARS">Pesos (ARS)</option>
            <option value="USD">Dólares (USD)</option>
          </select>
          <input className="p-2 border rounded" placeholder="Precio minorista" value={form.price} onChange={e=>setForm({...form, price: e.target.value})} />
          <input className="p-2 border rounded" placeholder="Precio mayorista" value={form.priceWholesale} onChange={e=>setForm({...form, priceWholesale: e.target.value})} />
          <input className="p-2 border rounded" placeholder="Stock inicial" value={form.stock} onChange={e=>setForm({...form, stock: e.target.value})} />
          <input className="p-2 border rounded" placeholder="Stock minimo" value={form.stockMin} onChange={e=>setForm({...form, stockMin: e.target.value})} />
        </div>
        <div className="mt-3 flex gap-3">
          <button className="px-4 py-2 bg-blue-600 text-white rounded">{editingId ? 'Guardar cambios' : 'Agregar producto'}</button>
          <button type="button" onClick={resetForm} className="px-4 py-2 border rounded">Limpiar</button>
        </div>
      </form>

      <div className="bg-white rounded shadow-sm overflow-auto">
        <table className="w-full text-left table-auto">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-3">Nombre</th>
              <th>SKU</th>
              <th>Precio</th>
              <th>Precio (may)</th>
              <th>Stock</th>
              <th>StockMin</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 && (
              <tr><td colSpan={7} className="p-4 text-gray-500">No hay productos.
              </td></tr>
            )}
            {products.map(p => (
              <tr key={p.id} className={p.stock <= p.stockMin ? 'bg-red-50' : ''}>
                <td className="p-3">{p.name}</td>
                <td>{p.sku || '-'}</td>
                <td>{p.currency === 'USD' ? 'USD $ ' + p.price.toFixed(2) : '$ ' + p.price.toFixed(2)}</td>
                <td>{p.currency === 'USD' ? 'USD $ ' + (p.priceWholesale?.toFixed(2)) : '$ ' + (p.priceWholesale?.toFixed(2))}</td>
                <td>{p.stock}</td>
                <td>{p.stockMin}</td>
                <td className="p-2">
                  <button onClick={() => onEdit(p)} className="mr-2 px-3 py-1 border rounded">Editar</button>
                  <button onClick={() => onDelete(p.id)} className="px-3 py-1 border rounded">Borrar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SalesPanel({ products, setProducts, sales, setSales }) {
  const [type, setType] = useState('retail'); // retail or wholesale
  const [selected, setSelected] = useState('');
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState('');

  useEffect(()=>{
    if (products.length>0) setSelected(products[0].id);
  }, [products.length]);

  function onSell(e){
    e.preventDefault();
    if(!selected) return alert('Seleccioná un producto');
    const p = products.find(x=>x.id===selected);
    if(!p) return alert('Producto no encontrado');
    const q = parseInt(qty||0);
    if(q<=0) return alert('Cantidad inválida');
    if(q > p.stock) return alert('Stock insuficiente');
    const price = type === 'retail' ? p.price : (p.priceWholesale || p.price);
    const total = price * q;
    const sale = { id: uid(), productId: p.id, productName: p.name, qty: q, type, price, total, currency: p.currency || 'ARS', date: new Date().toISOString(), note };
    setSales([sale, ...sales]);
    setProducts(products.map(pp => pp.id===p.id ? {...pp, stock: pp.stock - q} : pp));
    setQty(1); setNote('');
    alert('Venta registrada: ' + (p.currency === 'USD' ? 'USD $ ' : '$ ') + total.toFixed(2));
  }

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-4">Registrar venta</h2>
      <form onSubmit={onSell} className="bg-white p-4 rounded-md shadow-sm mb-6 grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm">Tipo</label>
          <select value={type} onChange={e=>setType(e.target.value)} className="w-full p-2 border rounded">
            <option value="retail">Minorista</option>
            <option value="wholesale">Mayorista</option>
          </select>
        </div>
        <div>
          <label className="block text-sm">Producto</label>
          <select className="w-full p-2 border rounded" value={selected} onChange={e=>setSelected(e.target.value)}>
            {products.map(p=> <option key={p.id} value={p.id}>{p.name} — stock: {p.stock} — {p.currency === 'USD' ? 'USD' : 'ARS'}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm">Cantidad</label>
          <input type="number" min={1} value={qty} onChange={e=>setQty(e.target.value)} className="w-full p-2 border rounded" />
        </div>
        <div>
          <label className="block text-sm">Nota (opcional)</label>
          <input value={note} onChange={e=>setNote(e.target.value)} className="w-full p-2 border rounded" />
        </div>
        <div className="col-span-2 flex gap-3 mt-2">
          <button className="px-4 py-2 bg-green-600 text-white rounded">Registrar venta</button>
          <button type="button" onClick={()=>{setQty(1); setNote('');}} className="px-4 py-2 border rounded">Limpiar</button>
        </div>
      </form>

      <div className="bg-white rounded shadow-sm overflow-auto">
        <table className="w-full text-left table-auto">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-3">Fecha</th>
              <th>Producto</th>
              <th>Tipo</th>
              <th>Cantidad</th>
              <th>Precio</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {sales.length===0 && <tr><td colSpan={6} className="p-4 text-gray-500">No hay ventas registradas.</td></tr>}
            {sales.map(s=> (
              <tr key={s.id}>
                <td className="p-2">{new Date(s.date).toLocaleString()}</td>
                <td>{s.productName}</td>
                <td>{s.type === 'retail' ? 'Minorista' : 'Mayorista'}</td>
                <td>{s.qty}</td>
                <td>{s.currency === 'USD' ? 'USD $ ' + s.price.toFixed(2) : '$ ' + s.price.toFixed(2)}</td>
                <td>{s.currency === 'USD' ? 'USD $ ' + s.total.toFixed(2) : '$ ' + s.total.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ReportsPanel({ products, sales }) {
  const [from, setFrom] = useState(() => new Date().toISOString().slice(0,10));
  const [to, setTo] = useState(() => new Date().toISOString().slice(0,10));

  const filtered = useMemo(()=>{
    const f = new Date(from + 'T00:00:00');
    const t = new Date(to + 'T23:59:59');
    return sales.filter(s => {
      const d = new Date(s.date);
      return d >= f && d <= t;
    });
  }, [sales, from, to]);

  const total = filtered.reduce((acc, s) => acc + s.total, 0);
  // Note: total mixes currencies — we simply sum totals for same-currency sales in UI separate if needed.
  const totalARS = filtered.filter(s=>s.currency!=='USD').reduce((a,b)=>a+b.total,0);
  const totalUSD = filtered.filter(s=>s.currency==='USD').reduce((a,b)=>a+b.total,0);

  const lowStock = products.filter(p => p.stock <= p.stockMin);

  const topProducts = (()=>{
    const m = {};
    for (const s of filtered) {
      m[s.productId] = (m[s.productId] || 0) + s.qty;
    }
    const arr = Object.entries(m).map(([id, qty]) => ({ id, qty, name: (products.find(p=>p.id===id)||{}).name || 'Desconocido'}));
    return arr.sort((a,b)=>b.qty-a.qty).slice(0,5);
  })();

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-4">Reportes</h2>
      <div className="bg-white p-4 rounded shadow-sm mb-4 grid grid-cols-3 gap-3">
        <div>
          <label className="block text-sm">Desde</label>
          <input type="date" value={from} onChange={e=>setFrom(e.target.value)} className="p-2 border rounded w-full" />
        </div>
        <div>
          <label className="block text-sm">Hasta</label>
          <input type="date" value={to} onChange={e=>setTo(e.target.value)} className="p-2 border rounded w-full" />
        </div>
        <div className="flex items-end">
          <div>
            <div className="text-sm text-gray-600">Ventas totales</div>
            <div className="text-2xl font-bold">ARS $ {totalARS.toFixed(2)} — USD $ {totalUSD.toFixed(2)}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded shadow-sm">
          <h3 className="font-semibold mb-2">Productos con bajo stock</h3>
          {lowStock.length === 0 ? <div className="text-sm text-gray-500">No hay productos por debajo del stock mínimo.</div> : (
            <ul className="space-y-2">
              {lowStock.map(p=> (
                <li key={p.id} className="flex justify-between">
                  <span>{p.name}</span>
                  <span className="font-semibold">{p.stock}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white p-4 rounded shadow-sm">
          <h3 className="font-semibold mb-2">Top productos (por cantidad vendida)</h3>
          {topProducts.length === 0 ? <div className="text-sm text-gray-500">Sin ventas en el rango.</div> : (
            <ol className="list-decimal pl-5">
              {topProducts.map(t => (
                <li key={t.id} className="flex justify-between"><span>{t.name}</span><span>{t.qty}</span></li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}

export default function App(){
  const [section, setSection] = useState('home');
  const [products, setProducts] = useLocalState(STORAGE_KEYS.PRODUCTS, []);
  const [sales, setSales] = useLocalState(STORAGE_KEYS.SALES, []);

  useEffect(()=>{
    if(products.length === 0){
      const sample = [
        { id: uid(), name: 'Coca Cola 500ml', sku: 'CC500', price: 250, currency: 'ARS', priceWholesale: 200, stock: 20, stockMin: 5 },
        { id: uid(), name: 'Galletitas', sku: 'G-01', price: 180, currency: 'ARS', priceWholesale: 150, stock: 30, stockMin: 8 },
        { id: uid(), name: 'Cafe Molido 1kg', sku: 'CM1', price: 10, currency: 'USD', priceWholesale: 8, stock: 15, stockMin: 3 },
      ];
      if(!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) setProducts(sample);
    }
  }, []); // eslint-disable-line

  return (
    <div className="flex bg-gray-50 min-h-screen text-gray-800" style={{fontFamily: 'Inter, ui-sans-serif, system-ui'}}>
      <Sidebar section={section} setSection={setSection} />
      <div className="flex-1">
        <div className="border-b p-4 bg-white">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div>
              <h2 className="text-lg font-bold">{section === 'home' ? 'Dashboard' : section.charAt(0).toUpperCase()+section.slice(1)}</h2>
              <div className="text-sm text-gray-500">Sistema simple de ventas y control de stock</div>
            </div>
            <div className="text-sm text-gray-600">Fecha: {new Date().toLocaleDateString()}</div>
          </div>
        </div>

        {section === 'home' && (
          <div className="p-6">
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="bg-white p-4 rounded shadow-sm">
                <div className="text-sm text-gray-500">Productos</div>
                <div className="text-2xl font-bold mt-2">{products.length}</div>
              </div>
              <div className="bg-white p-4 rounded shadow-sm">
                <div className="text-sm text-gray-500">Ventas totales</div>
                <div className="text-2xl font-bold mt-2">ARS $ {sales.filter(s=>s.currency!=='USD').reduce((a,b)=>a+b.total,0).toFixed(2)} — USD $ {sales.filter(s=>s.currency==='USD').reduce((a,b)=>a+b.total,0).toFixed(2)}</div>
              </div>
              <div className="bg-white p-4 rounded shadow-sm">
                <div className="text-sm text-gray-500">Productos bajo stock</div>
                <div className="text-2xl font-bold mt-2">{products.filter(p=>p.stock<=p.stockMin).length}</div>
              </div>
            </div>

            <div className="bg-white p-4 rounded shadow-sm">
              <h3 className="font-semibold mb-2">Accesos rápidos</h3>
              <div className="flex gap-3">
                <button onClick={()=>setSection('products')} className="px-4 py-2 border rounded">Gestionar productos</button>
                <button onClick={()=>setSection('sales')} className="px-4 py-2 border rounded">Registrar venta</button>
                <button onClick={()=>setSection('reports')} className="px-4 py-2 border rounded">Ver reportes</button>
              </div>
            </div>
          </div>
        )}

        {section === 'products' && <ProductsPanel products={products} setProducts={setProducts} />}
        {section === 'sales' && <SalesPanel products={products} setProducts={setProducts} sales={sales} setSales={setSales} />}
        {section === 'reports' && <ReportsPanel products={products} sales={sales} />}
      </div>
    </div>
  );
}