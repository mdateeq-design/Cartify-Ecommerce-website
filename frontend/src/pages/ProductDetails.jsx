
import React, {useState, useEffect, useContext} from 'react'; import axios from 'axios'; import {useParams} from 'react-router-dom'; import {CartContext} from '../context/CartContext';
const ProductDetails = () => {
  const {id} = useParams(); const [product, setProduct] = useState(null); const {addToCart} = useContext(CartContext);
  useEffect(()=>{ axios.get(`http://localhost:5002/api/products/${id}`).then(res=>setProduct(res.data)); }, [id]);
  if(!product) return <div>Loading...</div>;
  return <div className="max-w-7xl mx-auto py-12 px-4 flex gap-8"><img src={product.image} className="w-1/2 rounded-xl object-cover"/><div className="w-1/2"><h1 className="text-3xl font-bold mb-4">{product.name}</h1><p className="text-2xl font-bold mb-4">${product.price}</p><p className="mb-8">{product.description}</p><button onClick={()=>addToCart(product.id)} className="bg-blue-600 text-white px-8 py-3 rounded">Add to Cart</button></div></div>;
}; export default ProductDetails;