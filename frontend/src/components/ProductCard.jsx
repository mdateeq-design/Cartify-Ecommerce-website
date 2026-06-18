
import React, {useContext} from 'react'; import {FiHeart, FiShoppingCart} from 'react-icons/fi'; import {Link} from 'react-router-dom'; import {CartContext} from '../context/CartContext';
const ProductCard = ({product}) => {
  const {addToCart, toggleWishlist, wishlist} = useContext(CartContext);
  const isW = wishlist.some(i => i.id === product.id);
  return (
    <div className="bg-white rounded-xl shadow border p-4 flex flex-col">
      <div className="relative h-48 mb-4">
        <Link to={`/product/${product.id}`}><img src={product.image} className="w-full h-full object-cover rounded"/></Link>
        <button onClick={()=>toggleWishlist(product.id)} className={`absolute top-2 right-2 p-2 rounded-full ${isW?'bg-pink-100 text-pink-500':'bg-white'}`}><FiHeart/></button>
      </div>
      <h3 className="font-bold text-gray-900 truncate">{product.name}</h3>
      <div className="flex justify-between items-center mt-auto pt-4">
        <span className="text-xl font-bold">${product.price}</span>
        <button onClick={()=>addToCart(product.id)} className="bg-gray-900 text-white p-2 rounded hover:bg-blue-600"><FiShoppingCart/></button>
      </div>
    </div>
  );
}; export default ProductCard;