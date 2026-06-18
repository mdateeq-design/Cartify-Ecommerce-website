
import React, { createContext, useState, useEffect, useContext } from 'react'; import axios from 'axios'; import { AuthContext } from './AuthContext'; import toast from 'react-hot-toast';
export const CartContext = createContext();
export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext); const [cart, setCart] = useState([]); const [wishlist, setWishlist] = useState([]);
  const fetchCart = async () => { try { const res = await axios.get('http://localhost:5002/api/cart', {headers:{Authorization:`Bearer ${localStorage.getItem('token')}`}}); setCart(res.data); } catch(e){} };
  const fetchWishlist = async () => { try { const res = await axios.get('http://localhost:5002/api/wishlist', {headers:{Authorization:`Bearer ${localStorage.getItem('token')}`}}); setWishlist(res.data); } catch(e){} };
  useEffect(() => { if (user) { fetchCart(); fetchWishlist(); } else { setCart([]); setWishlist([]); } }, [user]);
  const addToCart = async (product_id, quantity=1) => {
    if(!user) return toast.error('Login to add to cart');
    try { await axios.post('http://localhost:5002/api/cart', {product_id, quantity}, {headers:{Authorization:`Bearer ${localStorage.getItem('token')}`}}); fetchCart(); toast.success('Added'); } catch(e){}
  };
  const toggleWishlist = async (productId) => {
    if(!user) return toast.error('Login first');
    try {
      const exists = wishlist.find(i => i.id === productId);
      if(exists) { await axios.delete(`http://localhost:5002/api/wishlist/${exists.wishlist_id}`, {headers:{Authorization:`Bearer ${localStorage.getItem('token')}`}}); toast.success('Removed'); }
      else { await axios.post('http://localhost:5002/api/wishlist', {product_id: productId}, {headers:{Authorization:`Bearer ${localStorage.getItem('token')}`}}); toast.success('Added'); }
      fetchWishlist();
    } catch(e){}
  };
  return <CartContext.Provider value={{cart, wishlist, fetchCart, addToCart, toggleWishlist}}>{children}</CartContext.Provider>;
};