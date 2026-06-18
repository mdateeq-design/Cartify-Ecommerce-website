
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
}; export default Navbar;