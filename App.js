import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useParams } from 'react-router-dom';
import './App.css';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('userEmail'));
  const userEmail = localStorage.getItem('userEmail');
  const isAdmin = userEmail === 'admin@guni.ac.in'; // Replace with your admin email

  return (
    <Router>
      {isLoggedIn && (
        <nav className="navbar">
          <Link to="/">Home</Link>
          <Link to="/view">Items</Link>
          <Link to="/search">🔎 Search</Link>
          <Link to="/add">Add Item</Link>
          <Link to="/my-items">📦 My Items</Link>
          <Link to="/profile">Profile</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Help</Link>
          {isAdmin && <Link to="/admin" style={{color: 'yellow'}}>Admin</Link>}
          <button onClick={() => { localStorage.clear(); window.location.href = '/'; }}>Logout</button>
        </nav>
      )}

      <Routes>
        <Route path="/" element={isLoggedIn ? <Home /> : <Auth setIsLoggedIn={setIsLoggedIn} />} />
        <Route path="/view" element={<ViewItems userEmail={userEmail} />} />
        <Route path="/add" element={<AddItem userEmail={userEmail} />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/my-items" element={<MyItems userEmail={userEmail} />} />
        // Find this line in your App.js routes and update it:
<Route path="/claim/:id" element={<ClaimItem userEmail={userEmail} />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/profile" element={<Profile email={userEmail} />} />
        <Route path="/admin" element={<AdminDashboard isAdmin={isAdmin} />} />
      </Routes>

      <Footer />
    </Router>
  );
}

/* ---------------- AUTH & HOME ---------------- */
function Auth({ setIsLoggedIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const handleAuth = async (isReg) => {
    try {
      await axios.post(`http://localhost:5000/${isReg ? 'register' : 'login'}`, { email, password });
      if (!isReg) { localStorage.setItem('userEmail', email); setIsLoggedIn(true); }
      else alert("Registered!");
    } catch (e) { alert("Error"); }
  };
  return (
    <div className="auth-container">
      <h2>Welcome to Guni Portal</h2>
      <input placeholder="Email" onChange={e => setEmail(e.target.value)} />
      <input type="password" placeholder="Password" onChange={e => setPassword(e.target.value)} />
      <button onClick={() => handleAuth(false)}>Login</button>
      <button onClick={() => handleAuth(true)}>Register</button>
    </div>
  );
}

function Home() {
  return (
    <div className="page">
      <h1>Ganpat University Lost & Found</h1>
      <div className="home-hero">
        <img src="https://img.youtube.com/vi/OsoXEo1wpYI/maxresdefault.jpg" alt="Guni" />
      </div>
      <div className="home-info">
        <div className="info-card"><h3>🔍 Find Items</h3></div>
        <div className="info-card"><h3>➕ Report Item</h3></div>
        <div className="info-card"><h3>🔒 Secure System</h3></div>
      </div>
    </div>
  );
}

/* ---------------- NEW PAGES ---------------- */

function SearchPage() {
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState('');
  useEffect(() => { axios.get('http://localhost:5000/items').then(res => setItems(res.data)); }, []);

  return (
    <div className="page">
      <h1>Search Items</h1>
      <input placeholder="Search by name..." onChange={e => setQuery(e.target.value)} />
      <div className="grid">
        {items.filter(i => i.title.toLowerCase().includes(query.toLowerCase())).map(i => (
          <div className="card" key={i._id}>
            
            {/* --- ADD THIS LINE BELOW --- */}
            {i.imageUrl && <img src={i.imageUrl} alt="item" style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '5px', marginBottom: '10px' }} />}
            
            <h3>{i.title}</h3>
            <Link to={`/claim/${i._id}`}><button>View Details / Claim</button></Link>
          </div>
        ))}
      </div>
    </div>
  );
}function MyItems({ userEmail }) {
  const [items, setItems] = useState([]);
  useEffect(() => { axios.get('http://localhost:5000/items').then(res => setItems(res.data.filter(i => i.addedBy === userEmail))); }, [userEmail]);
  return (
    <div className="page">
      <h1>My Items</h1>
      <div className="grid">{items.map(i => <div className="card" key={i._id}><h3>{i.title}</h3></div>)}</div>
    </div>
  );
}
function ClaimItem({ userEmail }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const handleClaim = async () => {
    try {
      // Actually send the request to the server
      await axios.put(`http://localhost:5000/items/claim/${id}`, { email: userEmail });
      
      alert("Item claimed successfully!");
      navigate('/view'); // Redirect to view items
    } catch (error) {
      console.error("Error claiming item:", error);
      alert("Failed to claim item.");
    }
  };

  return (
    <div className="page">
      <h1>Claim Item</h1>
      <p>Are you sure you want to claim this item? The admin will be notified.</p>
      <button onClick={handleClaim}>Confirm Claim</button>
    </div>
  );
}

function About() { return <div className="page"><h1>About Us</h1><p>GUNI Portal helps students recover lost items.</p></div>; }
function Contact() { return <div className="page"><h1>Contact</h1><p>Email: support@guni.ac.in</p></div>; }
function Profile({ email }) { return <div className="page"><h1>Profile</h1><p>Email: {email}</p></div>; }
function AdminDashboard({ isAdmin }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:5000/items').then(res => setItems(res.data));
  }, []);

  // 1. Function to handle the reset
  const handleReset = async (id) => {
    await axios.put(`http://localhost:5000/admin/reset/${id}`);
    setItems(items.map(item => item._id === id ? { ...item, status: 'Available' } : item));
  };

  // 2. Function to handle the delete (THIS WAS MISSING)
  const deleteItem = async (id) => {
    await axios.delete(`http://localhost:5000/admin/delete/${id}`);
    setItems(items.filter(item => item._id !== id));
  };

  if (!isAdmin) return <div className="page">Unauthorized Access</div>;

  return (
    <div className="page">
      <h1>Admin Dashboard</h1>
      <div className="grid">
        {items.map(i => (
          <div className="card" key={i._id}>
            <h3>{i.title}</h3>
            <p><strong>Status:</strong> {i.status}</p>
            
            <div className="admin-btn-group">
              {/* Reset Button */}
              {i.status !== 'Available' && (
                <button className="reset-btn" onClick={() => handleReset(i._id)}>
                  Reset to Available
                </button>
              )}
              
              {/* Delete Button */}
              <button className="delete-btn" onClick={() => deleteItem(i._id)}>
                Delete Item
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
/* ---------------- EXISTING COMPONENTS ---------------- */
function ViewItems({ userEmail }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:5000/items').then(res => setItems(res.data));
  }, []);

  const deleteItem = async (id, owner) => {
    if (owner !== userEmail) return alert("You cannot delete this!");
    await axios.delete(`http://localhost:5000/items/${id}/${userEmail}`);
    setItems(items.filter(i => i._id !== id));
  };

  return (
    <div className="page">
      <h1>Found Items</h1>
      <div className="grid">
        {items.map(i => (
          <div className="card" key={i._id}>
            {/* Display the Image if it exists */}
            {i.imageUrl && <img src={i.imageUrl} alt="item" style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '5px' }} />}
            
            <h3>{i.title}</h3>
            <p><strong>Description:</strong> {i.desc}</p>
            <p><strong>Location:</strong> {i.location}</p>

            {/* Delete button only if the user owns the item */}
            {i.addedBy === userEmail && (
              <button className="delete-btn" onClick={() => deleteItem(i._id, i.addedBy)}>Delete</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
function AddItem({ userEmail }) {
  const [data, setData] = useState({ title: '', location: '', desc: '', image: null });
  const navigate = useNavigate();
  const submit = async () => {
    const f = new FormData();
    Object.keys(data).forEach(k => f.append(k, data[k]));
    f.append('email', userEmail);
    await axios.post('http://localhost:5000/items', f);
    navigate('/view');
  };
  return (
    <div className="page">
      <h1>Report Lost Item</h1>
      <input placeholder="Title" onChange={e => setData({...data, title: e.target.value})} />
      <input placeholder="Location" onChange={e => setData({...data, location: e.target.value})} />
      <textarea placeholder="Description" onChange={e => setData({...data, desc: e.target.value})} />
      <input type="file" onChange={e => setData({...data, image: e.target.files[0]})} />
      <button onClick={submit}>Submit</button>
    </div>
  );
}

function Footer() { return <footer className="footer"><p>© 2026 Ganpat University | Lost & Found Portal</p></footer>; }

export default App;