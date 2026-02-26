import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import {
  FiPlus, FiSearch, FiEdit2, FiTrash2, FiX, FiUser, FiUsers,
  FiMail, FiPhone, FiMapPin, FiBriefcase, FiCalendar, FiEye,
  FiSun, FiMoon, FiDatabase, FiLayers, FiZap, FiShield,
  FiArrowRight, FiChevronRight, FiActivity, FiUserCheck,
  FiHash, FiGlobe
} from 'react-icons/fi';
import './App.css';

const API = 'http://localhost:8000/api/users';

const AVATAR_COLORS = [
  '#7c6cff', '#ec4899', '#22d3ee', '#f59e0b', '#10b981', '#f43f5e', '#8b5cf6', '#06b6d4'
];
function getAvatarColor(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}
function getInitials(name) {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

// ═══════════════════════════════════════════
//  ONBOARDING SLIDES
// ═══════════════════════════════════════════
const SLIDES = [
  {
    icon: <FiDatabase />,
    iconClass: 'onboard-icon-purple',
    title: <>Welcome to <span className="gradient-text">User Manager</span></>,
    desc: 'A powerful and beautiful MERN stack CRUD application. Manage your users with an elegant interface backed by MongoDB.',
    features: null,
  },
  {
    icon: <FiZap />,
    iconClass: 'onboard-icon-pink',
    title: <>Packed with <span className="gradient-text">Features</span></>,
    desc: 'Everything you need to manage user data efficiently and beautifully.',
    features: [
      { icon: <FiPlus />, text: 'Create users' },
      { icon: <FiEdit2 />, text: 'Edit details' },
      { icon: <FiTrash2 />, text: 'Delete records' },
      { icon: <FiSearch />, text: 'Smart search' },
      { icon: <FiSun />, text: 'Light & Dark mode' },
      { icon: <FiShield />, text: 'Data validation' },
    ],
  },
  {
    icon: <FiLayers />,
    iconClass: 'onboard-icon-cyan',
    title: <>Ready to <span className="gradient-text">Get Started?</span></>,
    desc: 'Your data is stored securely in MongoDB. Start managing your users now with full CRUD operations.',
    features: null,
  },
];

// ═══════════════════════════════════════════
//  APP
// ═══════════════════════════════════════════
function App() {
  // ── state ────────────────────────────
  const [onboardStep, setOnboardStep] = useState(0);
  const [showOnboard, setShowOnboard] = useState(true);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const emptyForm = { name: '', email: '', age: '', phone: '', gender: '', address: '', occupation: '', status: 'Active' };
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [viewUser, setViewUser] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // ── theme ────────────────────────────
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme); // Save theme preference
  }, [theme]);
  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  // ── fetch ────────────────────────────
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(API);
      setUsers(data);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  // ── form helpers ─────────────────────
  const openCreate = () => { setEditingUser(null); setForm(emptyForm); setShowForm(true); };
  const openEdit = (u) => {
    setEditingUser(u);
    setForm({ name: u.name, email: u.email, age: u.age, phone: u.phone || '', gender: u.gender || '', address: u.address || '', occupation: u.occupation || '', status: u.status || 'Active' });
    setShowForm(true);
  };
  const closeForm = () => { setShowForm(false); setEditingUser(null); setForm(emptyForm); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.age) { toast.warn('Name, email and age are required'); return; }
    try {
      if (editingUser) {
        await axios.put(`${API}/${editingUser._id}`, form);
        toast.success('User updated successfully!');
      } else {
        await axios.post(API, form);
        toast.success('User created successfully!');
      }
      closeForm();
      fetchUsers();
    } catch (err) { toast.error(err.response?.data?.error || 'Something went wrong'); }
  };

  // ── delete ───────────────────────────
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await axios.delete(`${API}/${deleteTarget._id}`);
      toast.success('User deleted successfully!');
      setDeleteTarget(null);
      fetchUsers();
    } catch { toast.error('Failed to delete user'); }
  };

  // ── computed ─────────────────────────
  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    (u.occupation || '').toLowerCase().includes(search.toLowerCase())
  );
  const activeCount = users.filter(u => u.status === 'Active').length;
  const avgAge = users.length ? Math.round(users.reduce((s, u) => s + u.age, 0) / users.length) : 0;

  // ═════════════════════════════════════
  //  RENDER
  // ═════════════════════════════════════

  /* ── ONBOARDING ────────────────────── */
  if (showOnboard) {
    const slide = SLIDES[onboardStep];
    const isLast = onboardStep === SLIDES.length - 1;
    return (
      <div className="onboarding-overlay" data-theme={theme}>
        <div className="onboarding-wrapper">
          <div className="onboarding-content" key={onboardStep}>
            <div className={`onboard-icon-wrap ${slide.iconClass}`}>{slide.icon}</div>
            <h1>{slide.title}</h1>
            <p>{slide.desc}</p>

            {slide.features && (
              <div className="onboard-features">
                {slide.features.map((f, i) => (
                  <div className="onboard-feature" key={i}>
                    <span className="onboard-feature-icon">{f.icon}</span>
                    {f.text}
                  </div>
                ))}
              </div>
            )}

            <div className="onboard-dots">
              {SLIDES.map((_, i) => (
                <div key={i} className={`onboard-dot ${i === onboardStep ? 'active' : ''}`} />
              ))}
            </div>

            <div className="onboard-actions">
              {onboardStep > 0 && (
                <button className="btn-onboard btn-onboard-ghost" onClick={() => setOnboardStep(s => s - 1)}>
                  Back
                </button>
              )}
              {isLast ? (
                <button className="btn-onboard btn-onboard-primary" onClick={() => setShowOnboard(false)}>
                  Get Started <FiArrowRight />
                </button>
              ) : (
                <button className="btn-onboard btn-onboard-primary" onClick={() => setOnboardStep(s => s + 1)}>
                  Continue <FiChevronRight />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ── MAIN APP ──────────────────────── */
  return (
    <div className="app">
      <div className="container">
        {/* Top Bar */}
        <div className="top-bar">
          <div className="brand">
            <div className="brand-logo"><FiDatabase /></div>
            <div>
              <h1>User Manager</h1>
              <span>MERN Stack CRUD</span>
            </div>
          </div>
          <button className="theme-toggle" onClick={toggleTheme} title="Toggle theme">
            {theme === 'dark' ? <FiSun /> : <FiMoon />}
          </button>
        </div>

        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-top">
              <div className="stat-icon stat-icon-purple"><FiUsers /></div>
              <span className="stat-badge stat-badge-green">Live</span>
            </div>
            <div className="stat-value">{users.length}</div>
            <div className="stat-label">Total Users</div>
          </div>
          <div className="stat-card">
            <div className="stat-top">
              <div className="stat-icon stat-icon-cyan"><FiUserCheck /></div>
            </div>
            <div className="stat-value">{activeCount}</div>
            <div className="stat-label">Active Users</div>
          </div>
          <div className="stat-card">
            <div className="stat-top">
              <div className="stat-icon stat-icon-pink"><FiGlobe /></div>
            </div>
            <div className="stat-value">{new Set(users.map(u => u.email.split('@')[1])).size}</div>
            <div className="stat-label">Email Domains</div>
          </div>
          <div className="stat-card">
            <div className="stat-top">
              <div className="stat-icon stat-icon-amber"><FiActivity /></div>
            </div>
            <div className="stat-value">{avgAge}</div>
            <div className="stat-label">Average Age</div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="toolbar">
          <div className="search-box">
            <FiSearch className="search-icon" />
            <input
              placeholder="Search by name, email, or occupation…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button className="btn-primary" onClick={openCreate}>
            <FiPlus /> Add User
          </button>
        </div>

        {/* Table */}
        <div className="table-card">
          {loading ? (
            <div className="loading"><div className="spinner" /><p>Loading users…</p></div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><FiUsers /></div>
              <h3>{search ? 'No matching users' : 'No users yet'}</h3>
              <p>{search ? 'Try a different search term' : 'Click "Add User" to create your first user'}</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th><FiHash style={{ fontSize: '0.7rem' }} /></th>
                  <th>User</th>
                  <th>Email</th>
                  <th>Age</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u, i) => (
                  <tr key={u._id}>
                    <td style={{ color: 'var(--text-muted)', fontWeight: 500, fontSize: '0.82rem' }}>{i + 1}</td>
                    <td>
                      <div className="user-name-cell">
                        <div className="user-avatar" style={{ background: getAvatarColor(u.name) }}>{getInitials(u.name)}</div>
                        <div>
                          <div className="user-name">{u.name}</div>
                          {u.occupation && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.occupation}</div>}
                        </div>
                      </div>
                    </td>
                    <td className="user-email">{u.email}</td>
                    <td><span className="user-age">{u.age}</span></td>
                    <td className="user-phone">{u.phone || '—'}</td>
                    <td>
                      <span className={`status-badge ${u.status === 'Active' ? 'status-active' : 'status-inactive'}`}>
                        <span className="status-dot" />
                        {u.status || 'Active'}
                      </span>
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button className="btn-icon btn-view" title="View details" onClick={() => setViewUser(u)}><FiEye /></button>
                        <button className="btn-icon btn-edit" title="Edit user" onClick={() => openEdit(u)}><FiEdit2 /></button>
                        <button className="btn-icon btn-delete" title="Delete user" onClick={() => setDeleteTarget(u)}><FiTrash2 /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ═══ CREATE / EDIT MODAL ═══ */}
      {showForm && (
        <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && closeForm()}>
          <div className="modal-wrapper" onMouseDown={(e) => e.target === e.currentTarget && closeForm()}>
            <div className="modal" onMouseDown={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>
                  <span className="modal-header-icon">{editingUser ? <FiEdit2 /> : <FiPlus />}</span>
                  {editingUser ? 'Edit User' : 'New User'}
                </h2>
                <button className="modal-close" onClick={closeForm}><FiX /></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleSubmit}>
                  <div className="form-row">
                    <div className="form-group">
                      <label><FiUser className="label-icon" /> Full Name *</label>
                      <input placeholder="e.g. Ismail Ibrahim" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} autoFocus />
                    </div>
                    <div className="form-group">
                      <label><FiMail className="label-icon" /> Email Address *</label>
                      <input type="email" placeholder="e.g. ismail@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label><FiCalendar className="label-icon" /> Age *</label>
                      <input type="number" placeholder="e.g. 25" min="1" max="150" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label><FiPhone className="label-icon" /> Phone</label>
                      <input type="tel" placeholder="e.g. +252 61 234 5678" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label><FiUsers className="label-icon" /> Gender</label>
                      <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label><FiShield className="label-icon" /> Status</label>
                      <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label><FiBriefcase className="label-icon" /> Occupation</label>
                      <input placeholder="e.g. Software Engineer" value={form.occupation} onChange={e => setForm({ ...form, occupation: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label><FiMapPin className="label-icon" /> Address</label>
                      <input placeholder="e.g. Mogadishu, Somalia" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
                    </div>
                  </div>
                  <div className="form-actions">
                    <button type="button" className="btn-cancel" onClick={closeForm}>Cancel</button>
                    <button type="submit" className="btn-submit">{editingUser ? 'Update User' : 'Create User'}</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══ VIEW DETAIL MODAL ═══ */}
      {viewUser && (
        <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && setViewUser(null)}>
          <div className="modal-wrapper" onMouseDown={(e) => e.target === e.currentTarget && setViewUser(null)}>
            <div className="modal" onMouseDown={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>
                  <span className="modal-header-icon"><FiEye /></span>
                  User Details
                </h2>
                <button className="modal-close" onClick={() => setViewUser(null)}><FiX /></button>
              </div>
              <div className="modal-body">
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
                  <div className="user-avatar" style={{ background: getAvatarColor(viewUser.name), width: 52, height: 52, fontSize: '1.1rem', borderRadius: 14 }}>
                    {getInitials(viewUser.name)}
                  </div>
                  <div>
                    <div style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)' }}>{viewUser.name}</div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--accent)' }}>{viewUser.email}</div>
                  </div>
                  <span className={`status-badge ${viewUser.status === 'Active' ? 'status-active' : 'status-inactive'}`} style={{ marginLeft: 'auto' }}>
                    <span className="status-dot" />{viewUser.status || 'Active'}
                  </span>
                </div>
                <div className="detail-grid">
                  <div className="detail-item">
                    <div className="detail-label"><FiCalendar /> Age</div>
                    <div className="detail-value">{viewUser.age} years old</div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-label"><FiPhone /> Phone</div>
                    <div className="detail-value">{viewUser.phone || 'Not provided'}</div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-label"><FiUsers /> Gender</div>
                    <div className="detail-value">{viewUser.gender || 'Not specified'}</div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-label"><FiBriefcase /> Occupation</div>
                    <div className="detail-value">{viewUser.occupation || 'Not provided'}</div>
                  </div>
                  <div className="detail-item full-width">
                    <div className="detail-label"><FiMapPin /> Address</div>
                    <div className="detail-value">{viewUser.address || 'Not provided'}</div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-label"><FiCalendar /> Created</div>
                    <div className="detail-value">{viewUser.createdAt ? new Date(viewUser.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A'}</div>
                  </div>
                  <div className="detail-item">
                    <div className="detail-label"><FiActivity /> Updated</div>
                    <div className="detail-value">{viewUser.updatedAt ? new Date(viewUser.updatedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A'}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══ DELETE CONFIRMATION MODAL ═══ */}
      {deleteTarget && (
        <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && setDeleteTarget(null)}>
          <div className="modal-wrapper" onMouseDown={(e) => e.target === e.currentTarget && setDeleteTarget(null)}>
            <div className="modal" onMouseDown={e => e.stopPropagation()} style={{ maxWidth: 420 }}>
              <div className="confirm-modal">
                <div className="confirm-icon"><FiTrash2 /></div>
                <h2>Delete User?</h2>
                <p>Are you sure you want to delete <strong>{deleteTarget.name}</strong>? This action cannot be undone.</p>
                <div className="form-actions">
                  <button className="btn-cancel" onClick={() => setDeleteTarget(null)}>Cancel</button>
                  <button className="btn-danger" onClick={confirmDelete}>Delete</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <ToastContainer position="bottom-right" autoClose={3000} hideProgressBar={false} newestOnTop closeOnClick pauseOnHover theme={theme} />
    </div>
  );
}

export default App;
