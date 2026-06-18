const fs = require('fs');
const path = require('path');

const clientDir = path.join(__dirname, 'frontend');
const srcDir = path.join(clientDir, 'src');

fs.mkdirSync(path.join(srcDir, 'components'), { recursive: true });
fs.mkdirSync(path.join(srcDir, 'pages'), { recursive: true });
fs.mkdirSync(path.join(srcDir, 'context'), { recursive: true });

fs.writeFileSync(path.join(clientDir, 'tailwind.config.js'), `
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: { extend: {} },
  plugins: [],
}`);

fs.writeFileSync(path.join(clientDir, 'postcss.config.js'), `
export default { plugins: { tailwindcss: {}, autoprefixer: {} } }`);

fs.writeFileSync(path.join(srcDir, 'index.css'), `
@tailwind base; @tailwind components; @tailwind utilities;
@layer base { body { @apply bg-gray-50 text-gray-900 antialiased; } }
.glass { background: rgba(255, 255, 255, 0.7); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); border-bottom: 1px solid rgba(255, 255, 255, 0.3); }`);

fs.writeFileSync(path.join(srcDir, 'context', 'AuthContext.jsx'), `
import React, { createContext, useState, useEffect } from 'react'; import axios from 'axios'; import toast from 'react-hot-toast';
export const AuthContext = createContext();
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) axios.get('http://localhost:5002/api/auth/profile', {headers:{Authorization:\`Bearer \${token}\`}})
      .then(res => setUser(res.data)).catch(() => localStorage.removeItem('token'));
  }, []);
  const login = async (email, password) => {
    try { const res = await axios.post('http://localhost:5002/api/auth/login', {email, password});
      localStorage.setItem('token', res.data.token); setUser(res.data.user); toast.success('Logged in!'); return true;
    } catch (err) { toast.error(err.response?.data?.message || 'Login failed'); return false; }
  };
  const register = async (name, email, password) => {
    try { await axios.post('http://localhost:5002/api/auth/register', {name, email, password}); toast.success('Registered!'); return true; } 
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); return false; }
  };
  const logout = () => { localStorage.removeItem('token'); setUser(null); toast.success('Logged out'); };
  return <AuthContext.Provider value={{user, login, register, logout}}>{children}</AuthContext.Provider>;
};`);

fs.writeFileSync(path.join(srcDir, 'context', 'CartContext.jsx'), `
import React, { createContext, useState, useEffect, useContext } from 'react'; import axios from 'axios'; import { AuthContext } from './AuthContext'; import toast from 'react-hot-toast';
export const CartContext = createContext();
export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext); const [cart, setCart] = useState([]); const [wishlist, setWishlist] = useState([]);
  const fetchCart = async () => { try { const res = await axios.get('http://localhost:5002/api/cart', {headers:{Authorization:\`Bearer \${localStorage.getItem('token')}\`}}); setCart(res.data); } catch(e){} };
  const fetchWishlist = async () => { try { const res = await axios.get('http://localhost:5002/api/wishlist', {headers:{Authorization:\`Bearer \${localStorage.getItem('token')}\`}}); setWishlist(res.data); } catch(e){} };
  useEffect(() => { if (user) { fetchCart(); fetchWishlist(); } else { setCart([]); setWishlist([]); } }, [user]);
  const addToCart = async (product_id, quantity=1) => {
    if(!user) return toast.error('Login to add to cart');
    try { await axios.post('http://localhost:5002/api/cart', {product_id, quantity}, {headers:{Authorization:\`Bearer \${localStorage.getItem('token')}\`}}); fetchCart(); toast.success('Added'); } catch(e){}
  };
  const toggleWishlist = async (productId) => {
    if(!user) return toast.error('Login first');
    try {
      const exists = wishlist.find(i => i.id === productId);
      if(exists) { await axios.delete(\`http://localhost:5002/api/wishlist/\${exists.wishlist_id}\`, {headers:{Authorization:\`Bearer \${localStorage.getItem('token')}\`}}); toast.success('Removed'); }
      else { await axios.post('http://localhost:5002/api/wishlist', {product_id: productId}, {headers:{Authorization:\`Bearer \${localStorage.getItem('token')}\`}}); toast.success('Added'); }
      fetchWishlist();
    } catch(e){}
  };
  return <CartContext.Provider value={{cart, wishlist, fetchCart, addToCart, toggleWishlist}}>{children}</CartContext.Provider>;
};`);

fs.writeFileSync(path.join(srcDir, 'components', 'Navbar.jsx'), `
import React, { useContext } from 'react'; import { Link, useNavigate } from 'react-router-dom'; import { FiShoppingCart, FiHeart, FiUser, FiLogOut } from 'react-icons/fi'; import { AuthContext } from '../context/AuthContext'; import { CartContext } from '../context/CartContext';
const Navbar = () => {
  const { user, logout } = useContext(AuthContext); const { cart, wishlist } = useContext(CartContext); const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/login'); };
  const cartCount = cart.reduce((a, c) => a + c.quantity, 0);
  return (
    <nav className="fixed w-full z-50 glass transition-all duration-300"><div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><div className="flex justify-between items-center h-16">
      <Link to="/" className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">Cartify</Link>
      <div className="hidden md:flex space-x-8"><Link to="/" className="text-gray-700 hover:text-blue-600 font-medium">Home</Link><Link to="/shop" className="text-gray-700 hover:text-blue-600 font-medium">Shop</Link></div>
      <div className="flex items-center space-x-6">
        {user ? (
          <>
            {user.role === 'admin' && <Link to="/admin" className="text-gray-700 font-medium">Admin</Link>}
            <Link to="/wishlist" className="relative"><FiHeart className="w-6 h-6"/>{wishlist.length>0 && <span className="absolute -top-2 -right-2 bg-pink-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">{wishlist.length}</span>}</Link>
            <Link to="/cart" className="relative"><FiShoppingCart className="w-6 h-6"/>{cartCount>0 && <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">{cartCount}</span>}</Link>
            <div className="relative group"><button><FiUser className="w-6 h-6"/></button><div className="absolute right-0 w-48 mt-2 bg-white rounded-md shadow-xl hidden group-hover:block"><div className="p-2 border-b">{user.name}</div><Link to="/dashboard" className="block p-2 hover:bg-gray-100">Dashboard</Link><button onClick={handleLogout} className="block p-2 text-red-600 hover:bg-gray-100 w-full text-left">Logout</button></div></div>
          </>
        ) : (<><Link to="/login" className="font-medium">Login</Link><Link to="/register" className="bg-blue-600 text-white px-4 py-2 rounded">Sign Up</Link></>)}
      </div>
    </div></div></nav>
  );
}; export default Navbar;`);

fs.writeFileSync(path.join(srcDir, 'components', 'Footer.jsx'), `
import React from 'react';
const Footer = () => <footer className="bg-gray-900 text-white p-8 text-center mt-12">© 2026 Cartify. All rights reserved.</footer>;
export default Footer;`);

fs.writeFileSync(path.join(srcDir, 'components', 'ProductCard.jsx'), `
import React, {useContext} from 'react'; import {FiHeart, FiShoppingCart} from 'react-icons/fi'; import {Link} from 'react-router-dom'; import {CartContext} from '../context/CartContext';
const ProductCard = ({product}) => {
  const {addToCart, toggleWishlist, wishlist} = useContext(CartContext);
  const isW = wishlist.some(i => i.id === product.id);
  return (
    <div className="bg-white rounded-xl shadow border p-4 flex flex-col">
      <div className="relative h-48 mb-4">
        <Link to={\`/product/\${product.id}\`}><img src={product.image} className="w-full h-full object-cover rounded"/></Link>
        <button onClick={()=>toggleWishlist(product.id)} className={\`absolute top-2 right-2 p-2 rounded-full \${isW?'bg-pink-100 text-pink-500':'bg-white'}\`}><FiHeart/></button>
      </div>
      <h3 className="font-bold text-gray-900 truncate">{product.name}</h3>
      <div className="flex justify-between items-center mt-auto pt-4">
        <span className="text-xl font-bold">\${product.price}</span>
        <button onClick={()=>addToCart(product.id)} className="bg-gray-900 text-white p-2 rounded hover:bg-blue-600"><FiShoppingCart/></button>
      </div>
    </div>
  );
}; export default ProductCard;`);

fs.writeFileSync(path.join(srcDir, 'pages', 'Home.jsx'), `
import React, {useState, useEffect} from 'react'; import axios from 'axios'; import ProductCard from '../components/ProductCard'; import {Link} from 'react-router-dom';
const Home = () => {
  const [products, setProducts] = useState([]);
  useEffect(()=>{ axios.get('http://localhost:5002/api/products').then(res=>setProducts(res.data.slice(0,8))); }, []);
  return (
    <div>
      <section className="bg-gray-900 text-white py-24 text-center"><h1 className="text-5xl font-bold mb-4">Welcome to Cartify</h1><p className="mb-8">Discover premium products.</p><Link to="/shop" className="bg-blue-600 px-6 py-3 rounded">Shop Now</Link></section>
      <section className="py-16 max-w-7xl mx-auto px-4"><h2 className="text-3xl font-bold mb-8">Trending Products</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">{products.map(p=><ProductCard key={p.id} product={p}/>)}</div>
      </section>
    </div>
  );
}; export default Home;`);

fs.writeFileSync(path.join(srcDir, 'pages', 'Shop.jsx'), `
import React, {useState, useEffect} from 'react'; import axios from 'axios'; import ProductCard from '../components/ProductCard';
const Shop = () => {
  const [products, setProducts] = useState([]);
  useEffect(()=>{ axios.get('http://localhost:5002/api/products').then(res=>setProducts(res.data)); }, []);
  return <div className="max-w-7xl mx-auto py-12 px-4"><h1 className="text-3xl font-bold mb-8">All Products</h1><div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-6">{products.map(p=><ProductCard key={p.id} product={p}/>)}</div></div>;
}; export default Shop;`);

fs.writeFileSync(path.join(srcDir, 'pages', 'ProductDetails.jsx'), `
import React, {useState, useEffect, useContext} from 'react'; import axios from 'axios'; import {useParams} from 'react-router-dom'; import {CartContext} from '../context/CartContext';
const ProductDetails = () => {
  const {id} = useParams(); const [product, setProduct] = useState(null); const {addToCart} = useContext(CartContext);
  useEffect(()=>{ axios.get(\`http://localhost:5002/api/products/\${id}\`).then(res=>setProduct(res.data)); }, [id]);
  if(!product) return <div>Loading...</div>;
  return <div className="max-w-7xl mx-auto py-12 px-4 flex gap-8"><img src={product.image} className="w-1/2 rounded-xl object-cover"/><div className="w-1/2"><h1 className="text-3xl font-bold mb-4">{product.name}</h1><p className="text-2xl font-bold mb-4">\${product.price}</p><p className="mb-8">{product.description}</p><button onClick={()=>addToCart(product.id)} className="bg-blue-600 text-white px-8 py-3 rounded">Add to Cart</button></div></div>;
}; export default ProductDetails;`);

fs.writeFileSync(path.join(srcDir, 'pages', 'Cart.jsx'), `
import React, {useContext} from 'react'; import {CartContext} from '../context/CartContext'; import {Link} from 'react-router-dom';
const Cart = () => {
  const {cart, addToCart} = useContext(CartContext);
  const total = cart.reduce((a, c)=>a + c.price*c.quantity, 0);
  if(!cart.length) return <div className="text-center py-20">Cart is empty. <Link to="/shop" className="text-blue-600">Shop now</Link></div>;
  return <div className="max-w-4xl mx-auto py-12 px-4"><h1 className="text-3xl font-bold mb-8">Cart</h1>{cart.map(c=>(<div key={c.id} className="flex justify-between border-b py-4 items-center"><img src={c.image} className="w-16 h-16"/><p>{c.name}</p><p>\${c.price} x {c.quantity}</p><button onClick={()=>addToCart(c.id, -c.quantity)} className="text-red-500">Remove</button></div>))}<div className="text-right mt-8 text-2xl font-bold">Total: \${total.toFixed(2)}</div><div className="text-right mt-4"><Link to="/checkout" className="bg-blue-600 text-white px-6 py-2 rounded">Checkout</Link></div></div>;
}; export default Cart;`);

fs.writeFileSync(path.join(srcDir, 'pages', 'Checkout.jsx'), `
import React, {useContext, useState} from 'react'; import {CartContext} from '../context/CartContext'; import axios from 'axios'; import {useNavigate} from 'react-router-dom'; import toast from 'react-hot-toast';
const Checkout = () => {
  const {cart, fetchCart} = useContext(CartContext); const nav = useNavigate(); const [form, setForm] = useState({shipping_name:'', shipping_city:''});
  const total = cart.reduce((a, c)=>a + c.price*c.quantity, 0);
  const submit = async(e) => {
    e.preventDefault();
    try { await axios.post('http://localhost:5002/api/orders', {...form, total_amount: total, items: cart.map(i=>({product_id:i.id, quantity:i.quantity, price:i.price}))}, {headers:{Authorization:\`Bearer \${localStorage.getItem('token')}\`}}); toast.success('Order placed'); fetchCart(); nav('/dashboard'); }catch(e){}
  };
  return <div className="max-w-xl mx-auto py-12 px-4"><h1 className="text-3xl font-bold mb-8">Checkout</h1><form onSubmit={submit} className="space-y-4"><input required placeholder="Name" className="w-full border p-2" onChange={e=>setForm({...form, shipping_name:e.target.value})}/><input required placeholder="City" className="w-full border p-2" onChange={e=>setForm({...form, shipping_city:e.target.value})}/><button className="w-full bg-blue-600 text-white py-3 rounded">Place Order</button></form></div>;
}; export default Checkout;`);

fs.writeFileSync(path.join(srcDir, 'pages', 'Login.jsx'), `
import React, {useState, useContext} from 'react'; import {AuthContext} from '../context/AuthContext'; import {useNavigate} from 'react-router-dom';
const Login = () => {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const {login} = useContext(AuthContext); const nav = useNavigate();
  const submit = async(e) => { e.preventDefault(); if(await login(email, password)) nav('/'); };
  return <div className="max-w-sm mx-auto py-20"><h1 className="text-2xl font-bold mb-6">Login</h1><form onSubmit={submit} className="space-y-4"><input type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} className="w-full p-2 border"/><input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} className="w-full p-2 border"/><button className="w-full bg-blue-600 text-white py-2 rounded">Login</button></form></div>;
}; export default Login;`);

fs.writeFileSync(path.join(srcDir, 'pages', 'Register.jsx'), `
import React, {useState, useContext} from 'react'; import {AuthContext} from '../context/AuthContext'; import {useNavigate} from 'react-router-dom';
const Register = () => {
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const {register} = useContext(AuthContext); const nav = useNavigate();
  const submit = async(e) => { e.preventDefault(); if(await register(name, email, password)) nav('/login'); };
  return <div className="max-w-sm mx-auto py-20"><h1 className="text-2xl font-bold mb-6">Register</h1><form onSubmit={submit} className="space-y-4"><input placeholder="Name" value={name} onChange={e=>setName(e.target.value)} className="w-full p-2 border"/><input type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} className="w-full p-2 border"/><input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} className="w-full p-2 border"/><button className="w-full bg-blue-600 text-white py-2 rounded">Register</button></form></div>;
}; export default Register;`);

fs.writeFileSync(path.join(srcDir, 'pages', 'Dashboard.jsx'), `
import React, {useState, useEffect} from 'react'; import axios from 'axios';
const Dashboard = () => {
  const [orders, setOrders] = useState([]);
  useEffect(()=>{ axios.get('http://localhost:5002/api/orders', {headers:{Authorization:\`Bearer \${localStorage.getItem('token')}\`}}).then(res=>setOrders(res.data)); }, []);
  return <div className="max-w-4xl mx-auto py-12 px-4"><h1 className="text-3xl font-bold mb-8">My Orders</h1>{orders.map(o=><div key={o.id} className="border p-4 mb-4 rounded">Order #{o.id} - \${o.total_amount} - <span className="font-bold">{o.status}</span></div>)}</div>;
}; export default Dashboard;`);

fs.writeFileSync(path.join(srcDir, 'pages', 'AdminDashboard.jsx'), `
import React, {useState, useEffect} from 'react'; import axios from 'axios';
const AdminDashboard = () => {
  const [orders, setOrders] = useState([]);
  useEffect(()=>{ axios.get('http://localhost:5002/api/orders', {headers:{Authorization:\`Bearer \${localStorage.getItem('token')}\`}}).then(res=>setOrders(res.data)); }, []);
  const updateStatus = async(id, status) => { await axios.put(\`http://localhost:5002/api/orders/\${id}\`, {status}, {headers:{Authorization:\`Bearer \${localStorage.getItem('token')}\`}}); window.location.reload(); };
  return <div className="max-w-6xl mx-auto py-12 px-4"><h1 className="text-3xl font-bold mb-8">Admin Dashboard - Orders</h1><table className="w-full text-left border"><thead><tr className="bg-gray-100"><th>ID</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead><tbody>{orders.map(o=><tr key={o.id} className="border-t"><td>{o.id}</td><td>\${o.total_amount}</td><td>{o.status}</td><td><select value={o.status} onChange={e=>updateStatus(o.id, e.target.value)} className="border p-1"><option>Pending</option><option>Processing</option><option>Shipped</option><option>Delivered</option></select></td></tr>)}</tbody></table></div>;
}; export default AdminDashboard;`);

fs.writeFileSync(path.join(srcDir, 'pages', 'Wishlist.jsx'), `
import React, {useContext} from 'react'; import {CartContext} from '../context/CartContext'; import ProductCard from '../components/ProductCard';
const Wishlist = () => {
  const {wishlist} = useContext(CartContext);
  return <div className="max-w-7xl mx-auto py-12 px-4"><h1 className="text-3xl font-bold mb-8">Wishlist</h1><div className="grid grid-cols-4 gap-6">{wishlist.map(p=><ProductCard key={p.id} product={p}/>)}</div></div>;
}; export default Wishlist;`);

fs.writeFileSync(path.join(srcDir, 'App.jsx'), `
import React from 'react'; import {Routes, Route} from 'react-router-dom'; import Navbar from './components/Navbar'; import Footer from './components/Footer'; import Home from './pages/Home'; import Shop from './pages/Shop'; import ProductDetails from './pages/ProductDetails'; import Login from './pages/Login'; import Register from './pages/Register'; import Cart from './pages/Cart'; import Wishlist from './pages/Wishlist'; import Checkout from './pages/Checkout'; import Dashboard from './pages/Dashboard'; import AdminDashboard from './pages/AdminDashboard';
const App = () => (
  <div className="flex flex-col min-h-screen bg-gray-50"><Navbar/><main className="flex-grow pt-16"><Routes><Route path="/" element={<Home/>}/><Route path="/shop" element={<Shop/>}/><Route path="/product/:id" element={<ProductDetails/>}/><Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/><Route path="/cart" element={<Cart/>}/><Route path="/wishlist" element={<Wishlist/>}/><Route path="/checkout" element={<Checkout/>}/><Route path="/dashboard" element={<Dashboard/>}/><Route path="/admin" element={<AdminDashboard/>}/></Routes></main><Footer/></div>
); export default App;`);

fs.writeFileSync(path.join(srcDir, 'main.jsx'), `
import React from 'react'; import ReactDOM from 'react-dom/client'; import {BrowserRouter} from 'react-router-dom'; import App from './App.jsx'; import './index.css'; import {AuthProvider} from './context/AuthContext'; import {CartProvider} from './context/CartContext'; import {Toaster} from 'react-hot-toast';
ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><AuthProvider><CartProvider><BrowserRouter><App/><Toaster position="bottom-right"/></BrowserRouter></CartProvider></AuthProvider></React.StrictMode>);`);

console.log("Frontend rewritten cleanly.");
