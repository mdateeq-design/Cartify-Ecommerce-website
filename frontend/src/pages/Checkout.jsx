
import React, {useContext, useState} from 'react'; import {CartContext} from '../context/CartContext'; import axios from 'axios'; import {useNavigate} from 'react-router-dom'; import toast from 'react-hot-toast';
const Checkout = () => {
  const {cart, fetchCart} = useContext(CartContext); const nav = useNavigate(); const [form, setForm] = useState({shipping_name:'', shipping_city:''});
  const total = cart.reduce((a, c)=>a + c.price*c.quantity, 0);
  const submit = async(e) => {
    e.preventDefault();
    try { await axios.post('http://localhost:5002/api/orders', {...form, total_amount: total, items: cart.map(i=>({product_id:i.id, quantity:i.quantity, price:i.price}))}, {headers:{Authorization:`Bearer ${localStorage.getItem('token')}`}}); toast.success('Order placed'); fetchCart(); nav('/dashboard'); }catch(e){}
  };
  return <div className="max-w-xl mx-auto py-12 px-4"><h1 className="text-3xl font-bold mb-8">Checkout</h1><form onSubmit={submit} className="space-y-4"><input required placeholder="Name" className="w-full border p-2" onChange={e=>setForm({...form, shipping_name:e.target.value})}/><input required placeholder="City" className="w-full border p-2" onChange={e=>setForm({...form, shipping_city:e.target.value})}/><button className="w-full bg-blue-600 text-white py-3 rounded">Place Order</button></form></div>;
}; export default Checkout;