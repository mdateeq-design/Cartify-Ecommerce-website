
import React, {useContext} from 'react'; import {CartContext} from '../context/CartContext'; import ProductCard from '../components/ProductCard';
const Wishlist = () => {
  const {wishlist} = useContext(CartContext);
  return <div className="max-w-7xl mx-auto py-12 px-4"><h1 className="text-3xl font-bold mb-8">Wishlist</h1><div className="grid grid-cols-4 gap-6">{wishlist.map(p=><ProductCard key={p.id} product={p}/>)}</div></div>;
}; export default Wishlist;