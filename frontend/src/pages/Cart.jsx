
import React, {useContext} from 'react'; import {CartContext} from '../context/CartContext'; import {Link} from 'react-router-dom';
const Cart = () => {
  const {cart, addToCart} = useContext(CartContext);
  const total = cart.reduce((a, c)=>a + c.price*c.quantity, 0);
  if(!cart.length) return <div className="text-center py-20">Cart is empty. <Link to="/shop" className="text-blue-600">Shop now</Link></div>;
  return <div className="max-w-4xl mx-auto py-12 px-4"><h1 className="text-3xl font-bold mb-8">Cart</h1>{cart.map(c=>(<div key={c.id} className="flex justify-between border-b py-4 items-center"><img src={c.image} className="w-16 h-16"/><p>{c.name}</p><p>${c.price} x {c.quantity}</p><button onClick={()=>addToCart(c.id, -c.quantity)} className="text-red-500">Remove</button></div>))}<div className="text-right mt-8 text-2xl font-bold">Total: ${total.toFixed(2)}</div><div className="text-right mt-4"><Link to="/checkout" className="bg-blue-600 text-white px-6 py-2 rounded">Checkout</Link></div></div>;
}; export default Cart;