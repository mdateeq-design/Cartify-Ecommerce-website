
import React, {useState, useContext} from 'react'; import {AuthContext} from '../context/AuthContext'; import {useNavigate} from 'react-router-dom';
const Login = () => {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const {login} = useContext(AuthContext); const nav = useNavigate();
  const submit = async(e) => { e.preventDefault(); if(await login(email, password)) nav('/'); };
  return <div className="max-w-sm mx-auto py-20"><h1 className="text-2xl font-bold mb-6">Login</h1><form onSubmit={submit} className="space-y-4"><input type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} className="w-full p-2 border"/><input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} className="w-full p-2 border"/><button className="w-full bg-blue-600 text-white py-2 rounded">Login</button></form></div>;
}; export default Login;