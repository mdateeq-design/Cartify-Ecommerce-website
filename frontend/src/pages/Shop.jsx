
import React, {useState, useEffect} from 'react'; import axios from 'axios'; import ProductCard from '../components/ProductCard';
const Shop = () => {
  const [products, setProducts] = useState([]);
  useEffect(()=>{ axios.get('http://localhost:5002/api/products').then(res=>setProducts(res.data)); }, []);
  return <div className="max-w-7xl mx-auto py-12 px-4"><h1 className="text-3xl font-bold mb-8">All Products</h1><div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-6">{products.map(p=><ProductCard key={p.id} product={p}/>)}</div></div>;
}; export default Shop;