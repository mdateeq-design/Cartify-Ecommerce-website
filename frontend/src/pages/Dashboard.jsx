
import React, {useState, useEffect} from 'react'; import axios from 'axios';
const Dashboard = () => {
  const [orders, setOrders] = useState([]);
  useEffect(()=>{ axios.get('http://localhost:5002/api/orders', {headers:{Authorization:`Bearer ${localStorage.getItem('token')}`}}).then(res=>setOrders(res.data)); }, []);
  return <div className="max-w-4xl mx-auto py-12 px-4"><h1 className="text-3xl font-bold mb-8">My Orders</h1>{orders.map(o=><div key={o.id} className="border p-4 mb-4 rounded">Order #{o.id} - ${o.total_amount} - <span className="font-bold">{o.status}</span></div>)}</div>;
}; export default Dashboard;