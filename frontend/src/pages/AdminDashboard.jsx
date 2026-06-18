
import React, {useState, useEffect} from 'react'; import axios from 'axios';
const AdminDashboard = () => {
  const [orders, setOrders] = useState([]);
  useEffect(()=>{ axios.get('http://localhost:5002/api/orders', {headers:{Authorization:`Bearer ${localStorage.getItem('token')}`}}).then(res=>setOrders(res.data)); }, []);
  const updateStatus = async(id, status) => { await axios.put(`http://localhost:5002/api/orders/${id}`, {status}, {headers:{Authorization:`Bearer ${localStorage.getItem('token')}`}}); window.location.reload(); };
  return <div className="max-w-6xl mx-auto py-12 px-4"><h1 className="text-3xl font-bold mb-8">Admin Dashboard - Orders</h1><table className="w-full text-left border"><thead><tr className="bg-gray-100"><th>ID</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead><tbody>{orders.map(o=><tr key={o.id} className="border-t"><td>{o.id}</td><td>${o.total_amount}</td><td>{o.status}</td><td><select value={o.status} onChange={e=>updateStatus(o.id, e.target.value)} className="border p-1"><option>Pending</option><option>Processing</option><option>Shipped</option><option>Delivered</option></select></td></tr>)}</tbody></table></div>;
}; export default AdminDashboard;