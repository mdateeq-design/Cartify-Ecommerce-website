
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
}; export default Home;