import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import DetailedGuideEditor from '../components/DetailedGuideEditor';
import { 
  Compass, 
  BookOpen, 
  FileText, 
  Info, 
  BarChart3, 
  LogOut, 
  Plus, 
  Pencil, 
  Trash2, 
  Save, 
  X,
  ChevronRight,
  User,
  Settings,
  Bell,
  Image as ImageIcon,
  Video,
  Camera,
  Users,
  Mail,
  Play,
  Upload,
  Menu,
  Map,
  ShieldCheck,
  LayoutDashboard
} from 'lucide-react';
import logo from '../assets/logo.png';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem('activeDashboardTab') || 'homepage';
  });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const navigate = useNavigate();

  const token = localStorage.getItem('adminToken');

  useEffect(() => {
    if (!token) {
      navigate('/login');
    }
  }, [token, navigate]);

  useEffect(() => {
    localStorage.setItem('activeDashboardTab', activeTab);
  }, [activeTab]);

  const fetchData = useCallback(async (tab) => {
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/${tab}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const result = await response.json();
      if ((tab === 'guides' || tab === 'blogs' || tab === 'stats' || tab === 'itineraries') && !Array.isArray(result)) {
        setData(result[tab] || []);
      } else {
        setData(result);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchData(activeTab);
    }
  }, [activeTab, token, fetchData]);

  const getImageUrl = (path) => {
    if (!path) return null; // Return null instead of empty string
    if (typeof path !== 'string') return null;
    if (path.startsWith('http')) return path;
    
    // If it already has the full API URL, return as is
    if (path.includes(import.meta.env.VITE_API_URL)) return path;

    // Handle legacy paths or specific prefixes
    if (path.startsWith('/src/assets/') || path.startsWith('/public/')) {
      const filename = path.split('/').pop();
      return `${import.meta.env.VITE_API_URL}/uploads/${filename}`;
    }

    // Standardize path: remove leading slash and 'uploads/' prefix
    let cleanPath = path;
    if (cleanPath.startsWith('/')) cleanPath = cleanPath.substring(1);
    if (cleanPath.startsWith('uploads/')) cleanPath = cleanPath.substring(8);
    
    return `${import.meta.env.VITE_API_URL}/uploads/${cleanPath}`;
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/login');
  };

  const handleUpdate = async (updatedData, id = null) => {
    setLoading(true);
    try {
      const url = id 
        ? `${import.meta.env.VITE_API_URL}/api/${activeTab}/${id}`
        : `${import.meta.env.VITE_API_URL}/api/${activeTab}`;
      
      let method = id ? 'PUT' : 'POST';
      
      // Use PUT for single resources or when updating the entire list
      const singleResources = ['homepage', 'about', 'stats', 'media', 'footer', 'collaborations'];
      if (singleResources.includes(activeTab) || (Array.isArray(updatedData) && ['guides', 'blogs', 'itineraries'].includes(activeTab))) {
        method = 'PUT';
      }
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updatedData)
      });

      if (response.ok) {
        showStatus(id ? 'Updated successfully!' : (method === 'PUT' ? 'Changes saved!' : 'Created successfully!'));
        fetchData(activeTab);
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Update failed');
      }
    } catch (err) {
      console.error(err);
      alert('Error updating data');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item? This action cannot be undone.')) return;
    
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/${activeTab}/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        showStatus('Deleted successfully!');
        fetchData(activeTab);
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Deletion failed');
      }
    } catch (err) {
      console.error(err);
      alert('Error deleting item');
    } finally {
      setLoading(false);
    }
  };

  const showStatus = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3000);
  };

  const handleImageUpload = async (e, onUploadSuccess) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const result = await response.json();
      if (response.ok) {
        showStatus('Image uploaded successfully!');
        onUploadSuccess(result.url);
      } else {
        alert(result.message || 'Upload failed');
      }
    } catch (err) {
      console.error(err);
      alert('Error uploading image');
    } finally {
      setLoading(false);
    }
  };

  const sidebarItems = [
    { id: 'homepage', label: 'Home Page', icon: <LayoutDashboard /> },
    { id: 'about', label: 'About Us', icon: <Info /> },
    { id: 'media', label: 'Media Library', icon: <ImageIcon /> },
    { id: 'guides', label: 'Travel Guides', icon: <BookOpen /> },
    { id: 'itineraries', label: 'Itineraries', icon: <Map /> },
    { id: 'blogs', label: 'Blog Articles', icon: <FileText /> },
    { id: 'post-admit', label: 'Guide Enquiries', icon: <Mail /> },
    { id: 'contact', label: 'Contact Us', icon: <Users /> },
    { id: 'newsletter', label: 'Newsletter', icon: <Bell /> },
    { id: 'footer', label: 'Site Footer', icon: <Settings /> },
    { id: 'stats', label: 'Analytics', icon: <BarChart3 /> },
  ];

  const renderSectionHeader = (title, icon, colorClass = "bg-indigo-50 text-indigo-600") => (
    <div className="flex items-center gap-4 mb-10">
      <div className={`w-14 h-14 ${colorClass} rounded-2xl flex items-center justify-center shadow-sm border border-white/50`}>
        {React.cloneElement(icon, { size: 28 })}
      </div>
      <div>
        <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-none mb-2">{title}</h3>
        <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">Module Configuration</p>
      </div>
    </div>
  );

  return (
    <div className="h-screen bg-[#f8fafc] flex font-sans text-slate-900 overflow-hidden relative">
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 w-80 bg-[#0f172a] text-slate-300 flex flex-col z-50 transition-all duration-300 lg:relative lg:translate-x-0 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="p-6 border-b border-slate-800/50 flex-shrink-0 relative">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-8 group cursor-pointer">
              <div className="w-16 h-16 flex items-center justify-center shrink-0">
                <img src={logo} alt="Logo" className="h-14 w-auto object-contain brightness-200 transition-transform duration-300 group-hover:scale-110" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-white text-base font-bold tracking-tight leading-none truncate">The Travellers</span>
                <span className="text-brand-yellow text-xs font-bold tracking-wide mt-1">Together</span>
              </div>
            </div>
            <div className="pt-3 border-t border-slate-800/40">
              <h2 className="text-slate-500 text-[9px] font-black uppercase tracking-[0.25em]">Admin Dashboard</h2>
            </div>
            <button 
              onClick={() => setIsSidebarOpen(false)}
              className="lg:hidden absolute top-6 right-6 p-2 text-slate-500 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <nav className="flex-1 px-4 py-8 overflow-y-auto custom-scrollbar">
          <p className="px-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Main Navigation</p>
          <ul className="space-y-1.5">
            {sidebarItems.map((item) => (
              <li key={item.id}>
                <button 
                  onClick={() => {
                    setActiveTab(item.id);
                    if (window.innerWidth < 1024) setIsSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3.5 px-4 py-4 rounded-2xl transition-all duration-300 group ${
                    activeTab === item.id 
                    ? "bg-amber-400 text-slate-900 shadow-xl shadow-amber-500/20 scale-[1.02]" 
                    : "hover:bg-slate-800/50 hover:text-white hover:translate-x-1"
                  }`}
                >
                  <span className={`${activeTab === item.id ? "text-slate-900" : "text-slate-500 group-hover:text-amber-400"} transition-colors`}>
                    {React.cloneElement(item.icon, { size: 22 })}
                  </span>
                  <span className="font-bold text-sm tracking-tight">{item.label}</span>
                  {activeTab === item.id && (
                    <motion.div layoutId="activeTab" className="ml-auto">
                      <ChevronRight size={18} className="opacity-50" />
                    </motion.div>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-6 border-t border-slate-800/50 flex-shrink-0">
          {/* <div className="bg-slate-800/30 rounded-2xl p-4 mb-4 border border-slate-700/50">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1 text-center">Server Status</p>
            <div className="flex items-center justify-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-lg shadow-emerald-500/50"></span>
              <span className="text-[11px] font-bold text-emerald-500 uppercase tracking-wider">Live & Connected</span>
            </div>
          </div> */}
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-3 bg-red-500/10 text-red-500 px-4 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all duration-300 group shadow-lg shadow-red-500/5"
          >
            <LogOut size={18} className="group-hover:rotate-12 transition-transform" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 h-full overflow-y-auto flex flex-col custom-scrollbar">
        {/* Top Header */}
        <header className="h-24 bg-white/90 border-b border-slate-100 px-6 lg:px-12 flex items-center justify-between sticky top-0 z-40 backdrop-blur-xl flex-shrink-0">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-3 bg-slate-50 text-slate-600 hover:bg-slate-100 rounded-2xl transition-all shadow-sm"
            >
              <Menu size={24} />
            </button>
            <div className="flex items-center gap-3 text-slate-300 text-xs font-black uppercase tracking-[0.2em]">
              <span className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer hidden sm:inline">Admin</span>
              <ChevronRight size={14} className="hidden sm:inline" />
              <span className="text-slate-900 bg-amber-400 px-3 py-1.5 rounded-lg">
                {sidebarItems.find(i => i.id === activeTab)?.label || activeTab}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 lg:gap-8">
            {/* <div className="flex gap-2">
              <button className="p-3 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-2xl transition-all relative group">
                <Bell size={22} className="group-hover:rotate-12 transition-transform" />
                <span className="absolute top-3 right-3 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white shadow-sm"></span>
              </button>
              <button className="hidden sm:block p-3 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-2xl transition-all group">
                <Settings size={22} className="group-hover:rotate-45 transition-transform duration-500" />
              </button>
            </div> */}
            
            <div className="h-10 w-px bg-slate-100 hidden sm:block"></div>
            
            <div className="flex items-center gap-4 pl-2 relative">
              <div 
                className="flex items-center gap-4 group cursor-pointer"
                onClick={() => setIsProfileOpen(!isProfileOpen)}
              >
                <div className="text-right hidden md:block transition-transform group-hover:-translate-x-1">
                  <p className="text-sm font-black text-slate-900 leading-none mb-1.5 uppercase tracking-tight">Super Admin</p>
                  <div className="flex items-center justify-end gap-1.5">
                    <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Administrator</p>
                  </div>
                </div>
                <div className="relative">
                  <div className="w-12 h-12 bg-gradient-to-br from-indigo-50 to-slate-100 rounded-2xl flex items-center justify-center border-2 border-white shadow-md group-hover:shadow-indigo-500/20 transition-all group-hover:scale-105">
                    <User size={24} className="text-slate-900" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-amber-400 rounded-full border-2 border-white shadow-sm"></div>
                </div>
              </div>

              {/* Profile Dropdown */}
              <AnimatePresence>
                {isProfileOpen && (
                  <>
                    <div 
                      className="fixed inset-0 z-10" 
                      onClick={() => setIsProfileOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute top-full right-0 mt-4 w-48 bg-white rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-slate-100 p-2 z-20 overflow-hidden"
                    >
                      <button 
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors text-xs font-black uppercase tracking-widest"
                      >
                        <LogOut size={16} />
                        Sign Out
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Dynamic Content */}
        <div className="p-6 lg:p-12 max-w-[1600px] mx-auto">
          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-12">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl lg:text-4xl font-black text-slate-900 tracking-tighter">
              {sidebarItems.find(i => i.id === activeTab)?.label || activeTab}
            </h1>
              </div>
              <p className="text-slate-400 font-bold text-sm lg:text-base tracking-tight">Empower your platform with real-time content orchestration.</p>
            </div>
            
            <AnimatePresence>
              {message && (
                <motion.div 
                  initial={{ opacity: 0, y: -20, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.9 }}
                  className="bg-emerald-500 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl shadow-emerald-500/30 flex items-center gap-3 border border-emerald-400/20"
                >
                  <div className="w-6 h-6 bg-white/20 rounded-lg flex items-center justify-center">
                    <Save size={14} />
                  </div>
                  {message}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="grid grid-cols-1 gap-12 relative">
            <AnimatePresence>
              {loading && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-white/80 backdrop-blur-sm z-[100] flex items-center justify-center"
                >
                  <div className="w-16 h-16 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                </motion.div>
              )}
            </AnimatePresence>
              {/* Guide Enquiries (Leads) Management */}
              {activeTab === 'post-admit' && data && Array.isArray(data) && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-6 lg:p-12 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    {renderSectionHeader("Guide Enquiries", <Mail />)}
                    <div className="flex items-center gap-4">
                      <div className="bg-indigo-50 text-indigo-600 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest border border-indigo-100">
                        {data.length} Total Enquiries
                      </div>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-separate border-spacing-y-4">
                      <thead>
                        <tr>
                          <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Enquiry Details</th>
                          <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Guide Requested</th>
                          <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Timestamp</th>
                          <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.map((lead) => (
                          <tr key={lead.id} className="group hover:bg-slate-50/50 transition-all duration-300">
                            <td className="bg-slate-50/50 group-hover:bg-white px-8 py-6 rounded-l-[2rem] border-y border-l border-slate-100 group-hover:border-indigo-100 transition-all">
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-indigo-600 shadow-sm border border-slate-100">
                                  <User size={20} />
                                </div>
                                <div>
                                  <p className="font-black text-slate-900 tracking-tight">{lead.email}</p>
                                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Verified User</p>
                                </div>
                              </div>
                            </td>
                            <td className="bg-slate-50/50 group-hover:bg-white px-8 py-6 border-y border-slate-100 group-hover:border-indigo-100 transition-all">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600">
                                  <BookOpen size={14} />
                                </div>
                                <span className="font-bold text-slate-700">{lead.guide || 'General Interest'}</span>
                              </div>
                            </td>
                            <td className="bg-slate-50/50 group-hover:bg-white px-8 py-6 border-y border-slate-100 group-hover:border-indigo-100 transition-all">
                              <div className="space-y-1">
                                <p className="text-sm font-bold text-slate-600">{new Date(lead.createdAt).toLocaleDateString()}</p>
                                <p className="text-[10px] text-slate-400 font-medium">{new Date(lead.createdAt).toLocaleTimeString()}</p>
                              </div>
                            </td>
                            <td className="bg-slate-50/50 group-hover:bg-white px-8 py-6 rounded-r-[2rem] border-y border-r border-slate-100 group-hover:border-indigo-100 text-right transition-all">
                              <button 
                                onClick={() => handleDelete(lead.id)}
                                className="p-3 text-rose-500 hover:bg-rose-50 rounded-xl transition-all opacity-0 group-hover:opacity-100 hover:scale-110"
                                title="Delete Enquiry"
                              >
                                <Trash2 size={20} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

              {/* Contact Messages Management */}
              {activeTab === 'contact' && data && Array.isArray(data) && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-6 lg:p-12 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    {renderSectionHeader("Contact Us", <Users />, "bg-blue-50 text-blue-600")}
                    <div className="flex items-center gap-4">
                      <div className="bg-blue-50 text-blue-600 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest border border-blue-100">
                        {data.length} Total Messages
                      </div>
                      <div className="bg-green-50 text-green-600 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest border border-green-100">
                        {data.filter(c => c.status === 'unread').length} Unread
                      </div>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-separate border-spacing-y-4">
                      <thead>
                        <tr>
                          <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Contact Details</th>
                          <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Subject & Message</th>
                          <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Timestamp</th>
                          <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.length === 0 ? (
                          <tr>
                            <td colSpan="4" className="text-center py-20">
                              <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <Users size={40} className="text-slate-400" />
                              </div>
                              <p className="text-slate-400 font-bold text-lg">No contact messages yet</p>
                              <p className="text-slate-300 text-sm mt-2">Messages from your contact form will appear here</p>
                            </td>
                          </tr>
                        ) : (
                          data.map((contact) => (
                            <tr key={contact.id} className="group hover:bg-slate-50/50 transition-all duration-300">
                              <td className="bg-slate-50/50 group-hover:bg-white px-8 py-6 rounded-l-[2rem] border-y border-l border-slate-100 group-hover:border-blue-100 transition-all">
                                <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-blue-600 shadow-sm border border-slate-100">
                                    <User size={20} />
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-2 mb-1">
                                      <p className="font-black text-slate-900 tracking-tight">{contact.name}</p>
                                      {contact.status === 'unread' && (
                                        <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-[8px] font-black uppercase tracking-wider">
                                          New
                                        </span>
                                      )}
                                    </div>
                                    <a href={`mailto:${contact.email}`} className="text-blue-600 hover:text-blue-700 text-sm font-medium hover:underline flex items-center gap-1">
                                      <Mail size={12} />
                                      {contact.email}
                                    </a>
                                  </div>
                                </div>
                              </td>
                              <td className="bg-slate-50/50 group-hover:bg-white px-8 py-6 border-y border-slate-100 group-hover:border-blue-100 transition-all">
                                <div className="space-y-2 max-w-md">
                                  <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                                      <FileText size={12} className="text-blue-600" />
                                    </div>
                                    <span className="font-bold text-slate-700 text-sm">{contact.subject}</span>
                                  </div>
                                  <p className="text-slate-600 text-sm line-clamp-2 pl-8">{contact.message}</p>
                                </div>
                              </td>
                              <td className="bg-slate-50/50 group-hover:bg-white px-8 py-6 border-y border-slate-100 group-hover:border-blue-100 transition-all">
                                <div className="space-y-1">
                                  <p className="text-sm font-bold text-slate-600">{new Date(contact.createdAt).toLocaleDateString()}</p>
                                  <p className="text-[10px] text-slate-400 font-medium">{new Date(contact.createdAt).toLocaleTimeString()}</p>
                                </div>
                              </td>
                              <td className="bg-slate-50/50 group-hover:bg-white px-8 py-6 rounded-r-[2rem] border-y border-r border-slate-100 group-hover:border-blue-100 text-right transition-all">
                                <div className="flex items-center justify-end gap-2">
                                  <button 
                                    onClick={async () => {
                                      try {
                                        const response = await fetch(`${import.meta.env.VITE_API_URL}/api/contact/${contact.id}/status`, {
                                          method: 'PUT',
                                          headers: {
                                            'Content-Type': 'application/json',
                                            'Authorization': `Bearer ${token}`
                                          },
                                          body: JSON.stringify({ status: contact.status === 'read' ? 'unread' : 'read' })
                                        });
                                        if (response.ok) {
                                          fetchData('contact');
                                          setMessage('Status updated!');
                                          setTimeout(() => setMessage(''), 3000);
                                        }
                                      } catch (err) {
                                        console.error(err);
                                      }
                                    }}
                                    className="p-3 text-blue-600 hover:bg-blue-50 rounded-xl transition-all hover:scale-110"
                                    title={contact.status === 'read' ? 'Mark as Unread' : 'Mark as Read'}
                                  >
                                    <ShieldCheck size={20} />
                                  </button>
                                  <button 
                                    onClick={() => handleDelete(contact.id)}
                                    className="p-3 text-rose-500 hover:bg-rose-50 rounded-xl transition-all hover:scale-110"
                                    title="Delete Message"
                                  >
                                    <Trash2 size={20} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

              {/* Newsletter Subscribers Management */}
              {activeTab === 'newsletter' && data && Array.isArray(data) && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-6 lg:p-12 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100">
                  {/* Header Section */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-12">
                    {renderSectionHeader("Newsletter Subscribers", <Bell />, "bg-orange-50 text-orange-600")}
                    <div className="flex flex-wrap items-center gap-4">
                      <div className="bg-gradient-to-br from-orange-50 to-orange-100 text-orange-700 px-6 py-3 rounded-2xl font-black text-sm border border-orange-200 shadow-sm">
                        <div className="flex items-center gap-3">
                          <Users size={18} />
                          <span>{data.length} Total Subscriber{data.length !== 1 ? 's' : ''}</span>
                        </div>
                      </div>
                      <button 
                        onClick={() => {
                          const emails = data.map(s => s.email).join(', ');
                          navigator.clipboard.writeText(emails);
                          showStatus('All emails copied to clipboard!');
                        }}
                        className="flex items-center gap-2 bg-indigo-50 text-indigo-600 px-5 py-3 rounded-2xl font-bold text-sm hover:bg-indigo-100 transition-all border border-indigo-100 shadow-sm hover:shadow-md"
                        title="Copy all emails"
                      >
                        <Mail size={16} />
                        <span className="hidden sm:inline">Copy All Emails</span>
                      </button>
                    </div>
                  </div>

                  {/* Stats Cards */}
                  {data.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                      <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-2xl border border-blue-200 shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-blue-600 shadow-sm">
                            <Users size={22} />
                          </div>
                          <span className="text-xs font-black text-blue-600 uppercase tracking-wider">Total</span>
                        </div>
                        <p className="text-3xl font-black text-blue-900">{data.length}</p>
                        <p className="text-xs text-blue-600 font-bold mt-1">Active Subscribers</p>
                      </div>

                      <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-2xl border border-green-200 shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-green-600 shadow-sm">
                            <Bell size={22} />
                          </div>
                          <span className="text-xs font-black text-green-600 uppercase tracking-wider">Today</span>
                        </div>
                        <p className="text-3xl font-black text-green-900">
                          {data.filter(s => {
                            const today = new Date().toDateString();
                            return new Date(s.createdAt).toDateString() === today;
                          }).length}
                        </p>
                        <p className="text-xs text-green-600 font-bold mt-1">New Today</p>
                      </div>

                      <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-2xl border border-purple-200 shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-purple-600 shadow-sm">
                            <Mail size={22} />
                          </div>
                          <span className="text-xs font-black text-purple-600 uppercase tracking-wider">Week</span>
                        </div>
                        <p className="text-3xl font-black text-purple-900">
                          {data.filter(s => {
                            const weekAgo = new Date();
                            weekAgo.setDate(weekAgo.getDate() - 7);
                            return new Date(s.createdAt) >= weekAgo;
                          }).length}
                        </p>
                        <p className="text-xs text-purple-600 font-bold mt-1">This Week</p>
                      </div>

                      <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-2xl border border-orange-200 shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-orange-600 shadow-sm">
                            <ShieldCheck size={22} />
                          </div>
                          <span className="text-xs font-black text-orange-600 uppercase tracking-wider">Month</span>
                        </div>
                        <p className="text-3xl font-black text-orange-900">
                          {data.filter(s => {
                            const monthAgo = new Date();
                            monthAgo.setMonth(monthAgo.getMonth() - 1);
                            return new Date(s.createdAt) >= monthAgo;
                          }).length}
                        </p>
                        <p className="text-xs text-orange-600 font-bold mt-1">This Month</p>
                      </div>
                    </div>
                  )}

                  {/* Subscribers Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-separate border-spacing-y-3">
                      <thead>
                        <tr>
                          <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] bg-slate-50 rounded-l-2xl">#</th>
                          <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] bg-slate-50">Subscriber Email</th>
                          <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] bg-slate-50">Subscribed Date</th>
                          <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] bg-slate-50">Status</th>
                          <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] bg-slate-50 rounded-r-2xl text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.length === 0 ? (
                          <tr>
                            <td colSpan="5" className="text-center py-20">
                              <div className="w-32 h-32 bg-gradient-to-br from-orange-50 to-orange-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                                <Bell size={48} className="text-orange-500" />
                              </div>
                              <p className="text-slate-600 font-black text-xl mb-2">No Newsletter Subscribers Yet</p>
                              <p className="text-slate-400 text-sm max-w-md mx-auto">
                                When visitors subscribe to your newsletter through the website form, they will appear here. 
                                You can manage and export subscriber emails from this dashboard.
                              </p>
                            </td>
                          </tr>
                        ) : (
                          data.map((subscriber, index) => (
                            <tr key={subscriber.id} className="group hover:bg-slate-50/50 transition-all duration-300">
                              <td className="bg-white group-hover:bg-slate-50 px-6 py-5 rounded-l-2xl border border-slate-100 group-hover:border-indigo-200 transition-all">
                                <div className="w-10 h-10 bg-gradient-to-br from-indigo-100 to-indigo-200 rounded-xl flex items-center justify-center text-indigo-700 font-black text-sm shadow-sm">
                                  {index + 1}
                                </div>
                              </td>
                              <td className="bg-white group-hover:bg-slate-50 px-6 py-5 border-y border-slate-100 group-hover:border-indigo-200 transition-all">
                                <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-xl flex items-center justify-center text-indigo-600 shadow-sm border border-indigo-200">
                                    <Mail size={20} />
                                  </div>
                                  <div>
                                    <a 
                                      href={`mailto:${subscriber.email}`} 
                                      className="text-slate-700 hover:text-indigo-600 font-bold text-base hover:underline transition-all"
                                    >
                                      {subscriber.email}
                                    </a>
                                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">
                                      Verified Subscriber
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="bg-white group-hover:bg-slate-50 px-6 py-5 border-y border-slate-100 group-hover:border-indigo-200 transition-all">
                                <div className="space-y-1">
                                  <p className="text-sm font-bold text-slate-700">
                                    {new Date(subscriber.createdAt).toLocaleDateString('en-US', { 
                                      month: 'short', 
                                      day: 'numeric', 
                                      year: 'numeric' 
                                    })}
                                  </p>
                                  <p className="text-xs text-slate-400 font-medium">
                                    {new Date(subscriber.createdAt).toLocaleTimeString('en-US', { 
                                      hour: '2-digit', 
                                      minute: '2-digit' 
                                    })}
                                  </p>
                                </div>
                              </td>
                              <td className="bg-white group-hover:bg-slate-50 px-6 py-5 border-y border-slate-100 group-hover:border-indigo-200 transition-all">
                                <span className="inline-flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-xl font-bold text-xs border border-green-200 shadow-sm">
                                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                                  Active
                                </span>
                              </td>
                              <td className="bg-white group-hover:bg-slate-50 px-6 py-5 rounded-r-2xl border border-slate-100 group-hover:border-indigo-200 text-right transition-all">
                                <div className="flex items-center justify-end gap-2">
                                  <button 
                                    onClick={() => {
                                      navigator.clipboard.writeText(subscriber.email);
                                      showStatus('Email copied to clipboard!');
                                    }}
                                    className="p-3 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all opacity-0 group-hover:opacity-100 hover:scale-110"
                                    title="Copy Email"
                                  >
                                    <Mail size={18} />
                                  </button>
                                  <button 
                                    onClick={() => {
                                      if (window.confirm(`Are you sure you want to unsubscribe ${subscriber.email}? This action cannot be undone.`)) {
                                        handleDelete(subscriber.id);
                                      }
                                    }}
                                    className="p-3 text-rose-500 hover:bg-rose-50 rounded-xl transition-all opacity-0 group-hover:opacity-100 hover:scale-110"
                                    title="Remove Subscriber"
                                  >
                                    <Trash2 size={18} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Export Section */}
                  {data.length > 0 && (
                    <div className="mt-10 p-6 bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl border border-slate-200">
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-indigo-600 shadow-sm">
                            <Mail size={22} />
                          </div>
                          <div>
                            <p className="text-sm font-black text-slate-700">Export Subscriber List</p>
                            <p className="text-xs text-slate-500 mt-1">Download or copy all subscriber emails</p>
                          </div>
                        </div>
                        <div className="flex gap-3">
                          <button 
                            onClick={() => {
                              const emails = data.map(s => s.email).join('\n');
                              const blob = new Blob([emails], { type: 'text/plain' });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement('a');
                              a.href = url;
                              a.download = `newsletter-subscribers-${new Date().toISOString().split('T')[0]}.txt`;
                              a.click();
                              showStatus('Subscriber list downloaded!');
                            }}
                            className="flex items-center gap-2 bg-white text-slate-700 px-5 py-3 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all border border-slate-200 shadow-sm hover:shadow-md"
                          >
                            <Upload size={16} />
                            Download TXT
                          </button>
                          <button 
                            onClick={() => {
                              const csv = 'Email,Subscribed Date,Status\n' + 
                                data.map(s => `${s.email},${new Date(s.createdAt).toISOString()},Active`).join('\n');
                              const blob = new Blob([csv], { type: 'text/csv' });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement('a');
                              a.href = url;
                              a.download = `newsletter-subscribers-${new Date().toISOString().split('T')[0]}.csv`;
                              a.click();
                              showStatus('CSV file downloaded!');
                            }}
                            className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-3 rounded-xl font-bold text-sm hover:bg-indigo-700 transition-all shadow-sm hover:shadow-md"
                          >
                            <Upload size={16} />
                            Export CSV
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Travel Guides Management - DETAILED */}
              {activeTab === 'guides' && data && Array.isArray(data) && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-6 lg:p-12 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    {renderSectionHeader("Travel Guides", <BookOpen />)}
                    <button 
                      onClick={() => {
                        const newGuide = { 
                          country: '',
                          title: 'New Guide', 
                          slug: `new-guide-${Date.now()}`, 
                          subtitle: '', 
                          heroImage: '', 
                          intro: [''], 
                          quickOverview: [],
                          sections: [],
                          faqs: [],
                          region: 'TRENDING',
                          category: 'TRAVEL GUIDES'
                        };
                        setData([...data, newGuide]);
                      }}
                      className="flex items-center justify-center gap-3 bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-500/20 hover:scale-[1.02] active:scale-[0.98]"
                    >
                      + ADD
                    </button>
                  </div>

                  <div className="space-y-8">
                    {data.map((guide, idx) => (
                      <DetailedGuideEditor
                        key={guide.id || idx}
                        guide={guide}
                        idx={idx}
                        data={data}
                        setData={setData}
                        handleUpdate={handleUpdate}
                        handleDelete={handleDelete}
                        handleImageUpload={handleImageUpload}
                        getImageUrl={getImageUrl}
                      />
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Itineraries Management */}
              {activeTab === 'itineraries' && data && Array.isArray(data) && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-6 lg:p-12 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    {renderSectionHeader("Global Itineraries", <Map />)}
                    <button 
                      onClick={() => {
                        const newItinerary = { 
                          title: 'New Itinerary', 
                          slug: `new-itinerary-${Date.now()}`, 
                          description: '', 
                          duration: '', 
                          difficulty: 'Moderate', 
                          bestTime: '', 
                          image: '', 
                          highlights: [],
                          days: []
                        };
                        setData([...data, newItinerary]);
                      }}
                      className="flex items-center justify-center gap-3 bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-500/20 hover:scale-[1.02]"
                    >
                      + ADD
                    </button>
                  </div>

                  <div className="space-y-10">
                    {data.map((itinerary, idx) => (
                      <div key={idx} className="p-8 lg:p-10 bg-slate-50/50 rounded-[2.5rem] border border-slate-100 space-y-8 relative group hover:bg-white hover:shadow-2xl hover:border-indigo-100 transition-all duration-500">
                        <div className="absolute top-8 right-8 flex gap-3 opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0 z-20">
                          <button 
                            onClick={() => {
                              if (itinerary.id) {
                                handleDelete(itinerary.id);
                              } else {
                                const newData = data.filter((_, i) => i !== idx);
                                setData(newData);
                                handleUpdate(newData);
                              }
                            }}
                            className="p-4 bg-white text-rose-500 rounded-2xl shadow-lg border border-rose-50 hover:bg-rose-500 hover:text-white transition-all transform hover:scale-110"
                          >
                            <Trash2 size={20} />
                          </button>
                          <button 
                            onClick={() => handleUpdate(itinerary, itinerary.id)}
                            className="p-4 bg-white text-emerald-600 rounded-2xl shadow-lg border border-emerald-50 hover:bg-emerald-600 hover:text-white transition-all transform hover:scale-110"
                          >
                            <Save size={20} />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                          {/* Image Column */}
                          <div className="lg:col-span-4 space-y-6">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Display Visual</label>
                            <div className="relative group/img aspect-[4/3] rounded-[2.5rem] overflow-hidden border-4 border-white shadow-2xl bg-slate-200">
                              {itinerary.image ? (
                                <img src={getImageUrl(itinerary.image)} alt="" className="w-full h-full object-cover transition-transform duration-700 group-hover/img:scale-110" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-400">
                                  <ImageIcon size={64} strokeWidth={1} />
                                </div>
                              )}
                              <label className="absolute inset-0 bg-indigo-900/60 opacity-0 group-hover/img:opacity-100 transition-all flex flex-col items-center justify-center cursor-pointer backdrop-blur-sm">
                                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-indigo-600 mb-3 shadow-xl transform scale-90 group-hover/img:scale-100 transition-transform duration-500">
                                  <Upload size={28} />
                                </div>
                                <span className="text-white text-[10px] font-black uppercase tracking-widest">Update Photo</span>
                                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, (url) => {
                                  const newData = [...data];
                                  newData[idx] = { ...newData[idx], image: url };
                                  setData(newData);
                                  handleUpdate(newData); 
                                })} />
                              </label>
                            </div>
                          </div>

                          {/* Content Column */}
                          <div className="lg:col-span-8 space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Itinerary Title</label>
                                <input 
                                  type="text" 
                                  className="w-full bg-white border border-slate-100 p-5 rounded-2xl font-black text-slate-900 text-lg focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all shadow-sm" 
                                  defaultValue={itinerary.title} 
                                  onBlur={(e) => {
                                    const newData = [...data];
                                    newData[idx] = { 
                                      ...newData[idx], 
                                      title: e.target.value,
                                      slug: e.target.value.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '')
                                    };
                                    setData(newData);
                                  }} 
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Duration</label>
                                <input 
                                  type="text" 
                                  className="w-full bg-white border border-slate-100 p-5 rounded-2xl font-bold text-slate-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all shadow-sm" 
                                  placeholder="e.g. 7 Days"
                                  defaultValue={itinerary.duration} 
                                  onBlur={(e) => {
                                    const newData = [...data];
                                    newData[idx] = { ...newData[idx], duration: e.target.value };
                                    setData(newData);
                                  }} 
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Difficulty</label>
                                <select 
                                  className="w-full bg-white border border-slate-100 p-5 rounded-2xl font-bold text-slate-900 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all shadow-sm" 
                                  defaultValue={itinerary.difficulty} 
                                  onChange={(e) => {
                                    const newData = [...data];
                                    newData[idx] = { ...newData[idx], difficulty: e.target.value };
                                    setData(newData);
                                  }}
                                >
                                  <option value="Easy">Easy</option>
                                  <option value="Moderate">Moderate</option>
                                  <option value="Challenging">Challenging</option>
                                  <option value="Hard">Hard</option>
                                </select>
                              </div>
                              <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Best Time to Visit</label>
                                <input 
                                  type="text" 
                                  className="w-full bg-white border border-slate-100 p-5 rounded-2xl font-bold text-slate-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all shadow-sm" 
                                  placeholder="e.g. January - March"
                                  defaultValue={itinerary.bestTime} 
                                  onBlur={(e) => {
                                    const newData = [...data];
                                    newData[idx] = { ...newData[idx], bestTime: e.target.value };
                                    setData(newData);
                                  }} 
                                />
                              </div>
                            </div>

                            <div className="space-y-2">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Description</label>
                              <textarea 
                                className="w-full bg-white border border-slate-100 p-6 rounded-2xl h-32 text-sm font-medium text-slate-600 leading-relaxed focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all shadow-sm" 
                                defaultValue={itinerary.description} 
                                onBlur={(e) => {
                                  const newData = [...data];
                                  newData[idx] = { ...newData[idx], description: e.target.value };
                                  setData(newData);
                                }} 
                              />
                            </div>

                            {/* Highlights Section */}
                            <div className="p-6 bg-emerald-50/50 rounded-3xl border border-emerald-100 space-y-4">
                              <div className="flex items-center justify-between">
                                <h4 className="font-black text-emerald-600 uppercase tracking-widest text-[10px] flex items-center gap-2">
                                  <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                                  Journey Highlights
                                </h4>
                                <button 
                                  onClick={() => {
                                    const newData = [...data];
                                    newData[idx] = { 
                                      ...newData[idx], 
                                      highlights: [...(newData[idx].highlights || []), "New highlight"] 
                                    };
                                    setData(newData);
                                  }}
                                  className="bg-emerald-600 text-white p-2 rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-500/10"
                                >
                                  <Plus size={16} />
                                </button>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {itinerary.highlights?.map((highlight, hIdx) => (
                                  <div key={hIdx} className="flex gap-2 group/hl">
                                    <input 
                                      type="text" 
                                      className="flex-1 bg-white border border-emerald-100 p-3 rounded-xl text-xs font-bold text-slate-700 focus:ring-2 focus:ring-emerald-500/10 outline-none" 
                                      defaultValue={highlight} 
                                      onBlur={(e) => {
                                        const newData = [...data];
                                        const newHighlights = [...newData[idx].highlights];
                                        newHighlights[hIdx] = e.target.value;
                                        newData[idx].highlights = newHighlights;
                                        setData(newData);
                                      }} 
                                    />
                                    <button 
                                      onClick={() => {
                                        const newData = [...data];
                                        newData[idx].highlights = newData[idx].highlights.filter((_, i) => i !== hIdx);
                                        setData(newData);
                                        handleUpdate(newData);
                                      }}
                                      className="p-3 text-rose-500 hover:bg-rose-50 rounded-xl transition-all opacity-0 group-hover/hl:opacity-100"
                                    >
                                      <Trash2 size={16} />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Day-by-Day Schedule Section */}
                            <div className="p-6 bg-amber-50/50 rounded-3xl border border-amber-100 space-y-4">
                              <div className="flex items-center justify-between">
                                <h4 className="font-black text-amber-700 uppercase tracking-widest text-[10px] flex items-center gap-2">
                                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                                  Day-by-Day Schedule
                                </h4>
                                <button 
                                  onClick={() => {
                                    const newData = [...data];
                                    const currentDays = newData[idx].days || [];
                                    const nextDayNum = currentDays.length + 1;
                                    newData[idx] = { 
                                      ...newData[idx], 
                                      days: [...currentDays, { 
                                        day: nextDayNum, 
                                        title: `Day ${nextDayNum} Title`, 
                                        activity: '', 
                                        tips: '' 
                                      }] 
                                    };
                                    setData(newData);
                                  }}
                                  className="bg-amber-600 text-white p-2 rounded-xl hover:bg-amber-700 transition-all shadow-lg shadow-amber-500/10"
                                >
                                  <Plus size={16} />
                                </button>
                              </div>
                              
                              <div className="space-y-4">
                                {itinerary.days?.map((day, dIdx) => (
                                  <div key={dIdx} className="p-4 bg-white rounded-2xl border border-amber-100 space-y-3 relative group/day shadow-sm">
                                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                                      <span className="text-xs font-bold text-amber-700">Day {day.day}</span>
                                      <button 
                                        onClick={() => {
                                          const newData = [...data];
                                          const filteredDays = newData[idx].days.filter((_, i) => i !== dIdx)
                                            .map((d, i) => ({ ...d, day: i + 1 })); // Re-number days
                                          newData[idx].days = filteredDays;
                                          setData(newData);
                                        }}
                                        className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                                      >
                                        <Trash2 size={16} />
                                      </button>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                                      <div className="md:col-span-2 space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block ml-1">Day #</label>
                                        <input 
                                          type="number" 
                                          className="w-full bg-slate-50 border border-slate-200 p-2 rounded-xl text-xs font-bold text-slate-700 focus:ring-2 focus:ring-amber-500/10 outline-none" 
                                          defaultValue={day.day} 
                                          onBlur={(e) => {
                                            const newData = [...data];
                                            const newDays = [...newData[idx].days];
                                            newDays[dIdx] = { ...newDays[dIdx], day: parseInt(e.target.value) || dIdx + 1 };
                                            newData[idx].days = newDays;
                                            setData(newData);
                                          }} 
                                        />
                                      </div>
                                      
                                      <div className="md:col-span-10 space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block ml-1">Title</label>
                                        <input 
                                          type="text" 
                                          className="w-full bg-slate-50 border border-slate-200 p-2 rounded-xl text-xs font-bold text-slate-700 focus:ring-2 focus:ring-amber-500/10 outline-none" 
                                          defaultValue={day.title} 
                                          onBlur={(e) => {
                                            const newData = [...data];
                                            const newDays = [...newData[idx].days];
                                            newDays[dIdx] = { ...newDays[dIdx], title: e.target.value };
                                            newData[idx].days = newDays;
                                            setData(newData);
                                          }} 
                                        />
                                      </div>
                                    </div>

                                    <div className="space-y-1">
                                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block ml-1">Activity / Description</label>
                                      <textarea 
                                        className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl text-xs text-slate-600 focus:ring-2 focus:ring-amber-500/10 outline-none h-20 leading-relaxed resize-none" 
                                        defaultValue={day.activity} 
                                        onBlur={(e) => {
                                          const newData = [...data];
                                          const newDays = [...newData[idx].days];
                                          newDays[dIdx] = { ...newDays[dIdx], activity: e.target.value };
                                          newData[idx].days = newDays;
                                          setData(newData);
                                        }} 
                                      />
                                    </div>

                                    <div className="space-y-1">
                                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block ml-1">Local Tip</label>
                                      <input 
                                        type="text" 
                                        className="w-full bg-slate-50 border border-slate-200 p-2 rounded-xl text-xs text-slate-500 italic focus:ring-2 focus:ring-amber-500/10 outline-none" 
                                        defaultValue={day.tips || ""} 
                                        placeholder="e.g. Visit the Arctic Cathedral in the evening."
                                        onBlur={(e) => {
                                          const newData = [...data];
                                          const newDays = [...newData[idx].days];
                                          newDays[dIdx] = { ...newDays[dIdx], tips: e.target.value };
                                          newData[idx].days = newDays;
                                          setData(newData);
                                        }} 
                                      />
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-16 flex justify-center">
                    <button 
                      onClick={() => handleUpdate(data)}
                      className="flex items-center gap-4 bg-slate-900 text-white px-16 py-6 rounded-[2rem] font-black hover:bg-indigo-600 transition-all shadow-2xl shadow-slate-900/20 uppercase tracking-[0.2em] text-sm hover:scale-105 active:scale-95"
                    >
                      <Save size={24} />
                      Save
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Blog Articles Management */}
              {activeTab === 'blogs' && data && Array.isArray(data) && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-6 lg:p-12 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    {renderSectionHeader("Global Blog Articles", <FileText />)}
                    <button 
                      onClick={() => {
                        const newBlog = { 
                          title: 'New Blog Article', 
                          slug: `new-blog-article-${Date.now()}`, 
                          excerpt: '', 
                          content: '', 
                          author: 'Super Admin', 
                          date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }), 
                          category: 'Travel Intelligence', 
                          image: '', 
                          readTime: '5 min read' 
                        };
                        setData([...data, newBlog]);
                      }}
                      className="flex items-center justify-center gap-3 bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-500/20 hover:scale-[1.02] active:scale-[0.98]"
                    >
                      + ADD
                    </button>
                  </div>

                  <div className="space-y-10">
                    {data.map((blog, idx) => (
                      <div key={idx} className="p-8 lg:p-10 bg-slate-50/50 rounded-[2.5rem] border border-slate-100 space-y-8 relative group hover:bg-white hover:shadow-2xl hover:border-indigo-100 transition-all duration-500">
                        <div className="absolute top-8 right-8 flex gap-3 opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0 z-20">
                          <button 
                            onClick={() => {
                              if (blog.id) {
                                handleDelete(blog.id);
                              } else {
                                const newData = data.filter((_, i) => i !== idx);
                                setData(newData);
                                handleUpdate(newData);
                              }
                            }}
                            className="p-4 bg-white text-rose-500 rounded-2xl shadow-lg border border-rose-50 hover:bg-rose-500 hover:text-white transition-all transform hover:scale-110"
                            title="Delete Article"
                          >
                            <Trash2 size={20} />
                          </button>
                          <button 
                            onClick={() => handleUpdate(blog, blog.id)}
                            className="p-4 bg-white text-emerald-600 rounded-2xl shadow-lg border border-emerald-50 hover:bg-emerald-600 hover:text-white transition-all transform hover:scale-110"
                            title="Save Changes"
                          >
                            <Save size={20} />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                          {/* Image Column */}
                          <div className="lg:col-span-4 space-y-6">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Featured Visual</label>
                            <div className="relative group/img aspect-video rounded-[2.5rem] overflow-hidden border-4 border-white shadow-2xl bg-slate-200">
                              {blog.image ? (
                                <img src={getImageUrl(blog.image)} alt="" className="w-full h-full object-cover transition-transform duration-700 group-hover/img:scale-110" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-400">
                                  <ImageIcon size={64} strokeWidth={1} />
                                </div>
                              )}
                              <label className="absolute inset-0 bg-indigo-900/60 opacity-0 group-hover/img:opacity-100 transition-all flex flex-col items-center justify-center cursor-pointer backdrop-blur-sm">
                                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-indigo-600 mb-3 shadow-xl transform scale-90 group-hover/img:scale-100 transition-transform duration-500">
                                  <Upload size={28} />
                                </div>
                                <span className="text-white text-[10px] font-black uppercase tracking-widest">Update Thumbnail</span>
                                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, (url) => {
                                  const newData = [...data];
                                  newData[idx] = { ...newData[idx], image: url };
                                  setData(newData);
                                  handleUpdate(newData); 
                                })} />
                              </label>
                            </div>
                            <div className="bg-white/50 p-4 rounded-2xl border border-slate-100 shadow-inner">
                              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2 ml-1">Direct Path Reference</label>
                              <input 
                                type="text" 
                                className="w-full bg-white border border-slate-200 p-3 rounded-xl text-[10px] font-mono text-slate-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" 
                                placeholder="/uploads/..."
                                defaultValue={blog.image} 
                                onBlur={(e) => {
                                  const newData = [...data];
                                  newData[idx].image = e.target.value;
                                  setData(newData);
                                }} 
                              />
                            </div>
                          </div>

                          {/* Content Column */}
                          <div className="lg:col-span-8 space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Article Headline</label>
                                <input 
                                  type="text" 
                                  className="w-full bg-white border border-slate-100 p-5 rounded-2xl font-black text-slate-900 text-lg focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all shadow-sm focus:shadow-md" 
                                  defaultValue={blog.title} 
                                  onBlur={(e) => {
                                    const newData = [...data];
                                    newData[idx] = { 
                                      ...newData[idx], 
                                      title: e.target.value,
                                      slug: e.target.value.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '')
                                    };
                                    setData(newData);
                                  }} 
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Author Credit</label>
                                <input 
                                  type="text" 
                                  className="w-full bg-white border border-slate-100 p-5 rounded-2xl font-bold text-slate-600 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all shadow-sm focus:shadow-md" 
                                  defaultValue={blog.author} 
                                  onBlur={(e) => {
                                    const newData = [...data];
                                    newData[idx] = { ...newData[idx], author: e.target.value };
                                    setData(newData);
                                  }} 
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                              <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Taxonomy / Category</label>
                                <input 
                                  type="text" 
                                  className="w-full bg-white border border-slate-100 p-4 rounded-xl text-sm font-black text-indigo-600 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" 
                                  defaultValue={blog.category} 
                                  onBlur={(e) => {
                                    const newData = [...data];
                                    newData[idx] = { ...newData[idx], category: e.target.value };
                                    setData(newData);
                                  }} 
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Read Metrics</label>
                                <input 
                                  type="text" 
                                  className="w-full bg-white border border-slate-100 p-4 rounded-xl text-sm font-bold text-slate-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" 
                                  defaultValue={blog.readTime} 
                                  onBlur={(e) => {
                                    const newData = [...data];
                                    newData[idx] = { ...newData[idx], readTime: e.target.value };
                                    setData(newData);
                                  }} 
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Publication Date</label>
                                <input 
                                  type="text" 
                                  className="w-full bg-white border border-slate-100 p-4 rounded-xl text-sm font-bold text-slate-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" 
                                  defaultValue={blog.date} 
                                  onBlur={(e) => {
                                    const newData = [...data];
                                    newData[idx] = { ...newData[idx], date: e.target.value };
                                    setData(newData);
                                  }} 
                                />
                              </div>
                            </div>

                            <div className="space-y-2">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Brief Excerpt</label>
                              <textarea 
                                className="w-full bg-white border border-slate-100 p-5 rounded-2xl h-24 text-sm font-medium text-slate-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all leading-relaxed shadow-sm" 
                                defaultValue={blog.excerpt} 
                                onBlur={(e) => {
                                  const newData = [...data];
                                  newData[idx] = { ...newData[idx], excerpt: e.target.value };
                                  setData(newData);
                                }} 
                              />
                            </div>

                            <div className="space-y-2">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Article Body</label>
                              <textarea 
                                className="w-full bg-white border border-slate-100 p-6 rounded-2xl h-96 text-sm text-slate-900 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all leading-relaxed shadow-sm font-normal placeholder:text-slate-300" 
                                placeholder="Write your article content here..."
                                defaultValue={blog.content} 
                                onBlur={(e) => {
                                  const newData = [...data];
                                  // Auto-convert markdown-style to HTML
                                  let content = e.target.value;
                                  
                                  // Convert ## Heading to <h2>
                                  content = content.replace(/^## (.+)$/gm, '<h2>$1</h2>');
                                  
                                  // Convert ### Heading to <h3>
                                  content = content.replace(/^### (.+)$/gm, '<h3>$1</h3>');
                                  
                                  // Convert bullet points (- item) to <li>
                                  content = content.replace(/^- (.+)$/gm, '<li>$1</li>');
                                  
                                  // Wrap consecutive <li> items in <ul>
                                  content = content.replace(/(<li>.*<\/li>\n?)+/g, (match) => `<ul>${match}</ul>`);
                                  
                                  // Convert double line breaks to paragraph breaks
                                  const lines = content.split('\n');
                                  let inList = false;
                                  let inHeading = false;
                                  let formatted = [];
                                  let currentParagraph = [];
                                  
                                  lines.forEach((line, i) => {
                                    const trimmed = line.trim();
                                    
                                    // Check if line is already HTML
                                    if (trimmed.startsWith('<h2>') || trimmed.startsWith('<h3>')) {
                                      if (currentParagraph.length > 0) {
                                        formatted.push('<p>' + currentParagraph.join(' ') + '</p>');
                                        currentParagraph = [];
                                      }
                                      formatted.push(trimmed);
                                    } else if (trimmed.startsWith('<ul>') || trimmed.startsWith('<li>')) {
                                      if (currentParagraph.length > 0) {
                                        formatted.push('<p>' + currentParagraph.join(' ') + '</p>');
                                        currentParagraph = [];
                                      }
                                      formatted.push(trimmed);
                                    } else if (trimmed === '') {
                                      if (currentParagraph.length > 0) {
                                        formatted.push('<p>' + currentParagraph.join(' ') + '</p>');
                                        currentParagraph = [];
                                      }
                                    } else if (!trimmed.startsWith('<')) {
                                      currentParagraph.push(trimmed);
                                    } else {
                                      formatted.push(trimmed);
                                    }
                                  });
                                  
                                  // Add remaining paragraph
                                  if (currentParagraph.length > 0) {
                                    formatted.push('<p>' + currentParagraph.join(' ') + '</p>');
                                  }
                                  
                                  content = formatted.join('\n');
                                  
                                  newData[idx] = { ...newData[idx], content: content };
                                  setData(newData);
                                }} 
                              />
                            </div>

                            {/* HTML Preview Section */}
                            {blog.content && (
                              <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Content Preview</label>
                                <div className="bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 p-8 rounded-2xl shadow-inner">
                                  <div 
                                    className="prose prose-sm max-w-none prose-headings:font-bold prose-h2:text-2xl prose-h2:text-slate-900 prose-h2:mb-4 prose-h3:text-xl prose-h3:text-slate-800 prose-h3:mb-3 prose-p:text-slate-600 prose-p:leading-relaxed prose-p:mb-4 prose-ul:list-disc prose-ul:ml-6 prose-li:text-slate-600 prose-li:mb-2"
                                    dangerouslySetInnerHTML={{ __html: blog.content }}
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-16 flex justify-center">
                    <button 
                      onClick={() => handleUpdate(data)}
                      className="flex items-center gap-4 bg-slate-900 text-white px-16 py-6 rounded-[2rem] font-black hover:bg-indigo-600 transition-all shadow-2xl shadow-slate-900/20 uppercase tracking-[0.2em] text-sm hover:scale-105 active:scale-95"
                    >
                      <Save size={24} />
                      Save
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Media Library Management */}
              {activeTab === 'media' && data && (
                <div className="grid grid-cols-1 gap-12">
                  {/* Video Content */}
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-6 lg:p-12 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                      {renderSectionHeader("Cinematic Library", <Play />)}
                      <button 
                        onClick={() => handleUpdate(data)}
                        className="flex items-center justify-center gap-3 bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-500/20 hover:scale-[1.02]"
                      >
                        <Save size={18} />
                        Save
                      </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                      {/* Instagram Reels */}
                      <div className="space-y-8 bg-slate-50/50 p-8 rounded-[2rem] border border-slate-100">
                        <div className="flex items-center justify-between">
                          <h4 className="font-black text-slate-900 uppercase tracking-widest text-sm flex items-center gap-3">
                            <div className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-pulse shadow-lg shadow-indigo-500/50"></div>
                            Instagram Reels
                          </h4>
                          <button 
                            onClick={() => {
                              const currentVideos = data.videos || { instagram: { items: [] }, youtube: { items: [] } };
                              const currentInstagram = currentVideos.instagram || { items: [] };
                              const newItems = [...(currentInstagram.items || []), { title: 'New Reel', link: '', thumbnail: '' }];
                              setData({ 
                                ...data, 
                                videos: { 
                                  ...currentVideos, 
                                  instagram: { ...currentInstagram, items: newItems } 
                                } 
                              });
                            }}
                            className="bg-indigo-600 text-white p-2.5 rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/20"
                          >
                            <Plus size={18} />
                          </button>
                        </div>
                        
                        <div className="space-y-6">
                          {data.videos?.instagram?.items?.map((reel, idx) => (
                            <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm group hover:shadow-md transition-all relative">
                              <button 
                                onClick={() => {
                                  const newItems = data.videos.instagram.items.filter((_, i) => i !== idx);
                                  const updatedData = { ...data, videos: { ...data.videos, instagram: { ...data.videos.instagram, items: newItems } } };
                                  setData(updatedData);
                                  handleUpdate(updatedData);
                                }}
                                className="absolute -top-2 -right-2 p-2 bg-white text-rose-500 rounded-full shadow-md border border-rose-50 opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-50 z-10"
                              >
                                <Trash2 size={14} />
                              </button>
                              <div className="flex gap-4 items-start">
                                <div className="w-24 aspect-[4/5] rounded-xl bg-slate-200 overflow-hidden relative group/thumb border border-slate-200 shadow-inner">
                                    <img 
                                      src={getImageUrl(reel.thumbnail) || 'https://via.placeholder.com/400x500?text=Upload+Thumb'} 
                                      className="w-full h-full object-cover" 
                                      onError={(e) => { e.target.src = 'https://via.placeholder.com/400x500?text=Broken+Img'; }}
                                    />
                                  <label className="absolute inset-0 bg-indigo-900/60 opacity-0 group-hover/thumb:opacity-100 transition-opacity flex items-center justify-center cursor-pointer backdrop-blur-sm">
                                    <Upload size={16} className="text-white" />
                                    <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, (url) => {
                                      const newItems = [...data.videos.instagram.items];
                                      newItems[idx] = { ...newItems[idx], thumbnail: url };
                                      const updatedData = { ...data, videos: { ...data.videos, instagram: { ...data.videos.instagram, items: newItems } } };
                                      setData(updatedData);
                                      handleUpdate(updatedData);
                                    })} />
                                  </label>
                                </div>
                                <div className="flex-1 space-y-4">
                                  <div className="space-y-1">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Video Title</label>
                                    <input type="text" className="w-full bg-slate-50 border border-slate-100 p-3 rounded-xl text-xs font-bold focus:bg-white transition-all outline-none focus:ring-2 focus:ring-indigo-500/10" 
                                      defaultValue={reel.title} onBlur={(e) => {
                                        const newItems = [...data.videos.instagram.items];
                                        newItems[idx] = { ...newItems[idx], title: e.target.value };
                                        setData({ ...data, videos: { ...data.videos, instagram: { ...data.videos.instagram, items: newItems } } });
                                      }} />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Instagram Link</label>
                                    <input type="text" className="w-full bg-slate-50 border border-slate-100 p-3 rounded-xl text-xs font-mono focus:bg-white transition-all outline-none focus:ring-2 focus:ring-indigo-500/10" 
                                      defaultValue={reel.link} onBlur={(e) => {
                                        const newItems = [...data.videos.instagram.items];
                                        newItems[idx] = { ...newItems[idx], link: e.target.value };
                                        setData({ ...data, videos: { ...data.videos, instagram: { ...data.videos.instagram, items: newItems } } });
                                      }} />
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                          
                        </div>
                      </div>

                      {/* YouTube Films */}
                      <div className="space-y-8 bg-slate-50/50 p-8 rounded-[2rem] border border-slate-100">
                        <div className="flex items-center justify-between">
                          <h4 className="font-black text-slate-900 uppercase tracking-widest text-sm flex items-center gap-3">
                            <div className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-pulse shadow-lg shadow-rose-500/50"></div>
                            YouTube Travel Films
                          </h4>
                          <button 
                            onClick={() => {
                              const currentVideos = data.videos || { instagram: { items: [] }, youtube: { items: [] } };
                              const currentYoutube = currentVideos.youtube || { items: [] };
                              const newItems = [...(currentYoutube.items || []), { title: 'New Film', link: '', thumbnail: '' }];
                              setData({ 
                                ...data, 
                                videos: { 
                                  ...currentVideos, 
                                  youtube: { ...currentYoutube, items: newItems } 
                                } 
                              });
                            }}
                            className="bg-rose-600 text-white p-2.5 rounded-xl hover:bg-rose-700 transition-all shadow-lg shadow-rose-500/20"
                          >
                            <Plus size={18} />
                          </button>
                        </div>

                        <div className="space-y-6">
                          {data.videos?.youtube?.items?.map((film, idx) => (
                            <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm group hover:shadow-md transition-all relative">
                              <button 
                                onClick={() => {
                                  const newItems = data.videos.youtube.items.filter((_, i) => i !== idx);
                                  const updatedData = { ...data, videos: { ...data.videos, youtube: { ...data.videos.youtube, items: newItems } } };
                                  setData(updatedData);
                                  handleUpdate(updatedData);
                                }}
                                className="absolute -top-2 -right-2 p-2 bg-white text-rose-500 rounded-full shadow-md border border-rose-50 opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-50 z-10"
                              >
                                <Trash2 size={14} />
                              </button>
                              <div className="flex gap-4 items-start">
                                <div className="w-24 aspect-video rounded-xl bg-slate-200 overflow-hidden relative group/thumb border border-slate-200 shadow-inner">
                                  <img 
                                    src={getImageUrl(film.thumbnail) || 'https://via.placeholder.com/800x450?text=Upload+Thumb'} 
                                    className="w-full h-full object-cover" 
                                    onError={(e) => { e.target.src = 'https://via.placeholder.com/800x450?text=Broken+Img'; }}
                                  />
                                  <label className="absolute inset-0 bg-indigo-900/60 opacity-0 group-hover/thumb:opacity-100 transition-opacity flex items-center justify-center cursor-pointer backdrop-blur-sm">
                                    <Upload size={16} className="text-white" />
                                    <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, (url) => {
                                      const newItems = [...data.videos.youtube.items];
                                      newItems[idx] = { ...newItems[idx], thumbnail: url };
                                      const updatedData = { ...data, videos: { ...data.videos, youtube: { ...data.videos.youtube, items: newItems } } };
                                      setData(updatedData);
                                      handleUpdate(updatedData);
                                    })} />
                                  </label>
                                </div>
                                <div className="flex-1 space-y-4">
                                  <div className="space-y-1">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Film Title</label>
                                    <input type="text" className="w-full bg-slate-50 border border-slate-100 p-3 rounded-xl text-sm font-bold focus:bg-white transition-all outline-none focus:ring-2 focus:ring-indigo-500/10" 
                                      defaultValue={film.title} onBlur={(e) => {
                                        const newItems = [...data.videos.youtube.items];
                                        newItems[idx] = { ...newItems[idx], title: e.target.value };
                                        setData({ ...data, videos: { ...data.videos, youtube: { ...data.videos.youtube, items: newItems } } });
                                      }} />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">YouTube Link</label>
                                    <input type="text" className="w-full bg-slate-50 border border-slate-100 p-3 rounded-xl text-xs font-mono focus:bg-white transition-all outline-none focus:ring-2 focus:ring-indigo-500/10" 
                                      defaultValue={film.link} onBlur={(e) => {
                                        const newItems = [...data.videos.youtube.items];
                                        newItems[idx] = { ...newItems[idx], link: e.target.value };
                                        setData({ ...data, videos: { ...data.videos, youtube: { ...data.videos.youtube, items: newItems } } });
                                      }} />
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* Gallery Section */}
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white p-6 lg:p-12 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                      <div className="flex flex-wrap items-center gap-6">
                        {renderSectionHeader("Journeys Captured", <ImageIcon />)}
                        <label className="flex items-center gap-3 bg-indigo-600 text-white px-8 py-4 rounded-2xl text-xs font-black uppercase tracking-widest cursor-pointer hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-500/20 hover:scale-[1.02]">
                          + ADD
                          <input type="file" className="hidden" accept="image/*" multiple onChange={(e) => {
                            Array.from(e.target.files).forEach(file => {
                               handleImageUpload({ target: { files: [file] } }, (url) => {
                                  setData(prev => {
                                    const newImgs = [...(prev.gallery?.images || []), url];
                                    return { ...prev, gallery: { ...prev.gallery, images: newImgs } };
                                  });
                               });
                            });
                          }} />
                        </label>
                      </div>
                      <button 
                        onClick={() => handleUpdate(data)}
                        className="flex items-center justify-center gap-3 bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-500/20 hover:scale-[1.02]"
                      >
                        <Save size={18} />
                        Save
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
                      {data.gallery?.images?.map((img, idx) => (
                        <div key={idx} className="relative group aspect-square rounded-[2rem] overflow-hidden border-4 border-white shadow-lg hover:shadow-2xl transition-all duration-500">
                          <img src={getImageUrl(img)} alt="" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                          <div className="absolute inset-0 bg-indigo-900/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center backdrop-blur-[2px]">
                            <div className="flex gap-2">
                               <button 
                                onClick={() => {
                                  const newImgs = data.gallery.images.filter((_, i) => i !== idx);
                                  const updatedData = { ...data, gallery: { ...data.gallery, images: newImgs } };
                                  setData(updatedData);
                                  handleUpdate(updatedData);
                                }}
                                className="p-4 bg-white text-rose-500 rounded-2xl shadow-xl transform translate-y-4 group-hover:translate-y-0 transition-all delay-75 hover:bg-rose-500 hover:text-white"
                              >
                                <Trash2 size={20} />
                              </button>
                              <label className="p-4 bg-white text-indigo-600 rounded-2xl shadow-xl transform translate-y-4 group-hover:translate-y-0 transition-all cursor-pointer hover:bg-indigo-600 hover:text-white">
                                <Upload size={20} />
                                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, (url) => {
                                  const newImgs = [...data.gallery.images];
                                  newImgs[idx] = url;
                                  setData({ ...data, gallery: { ...data.gallery, images: newImgs } });
                                })} />
                              </label>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </div>
              )}

              {/* Footer Management */}
              {activeTab === 'footer' && data && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-6 lg:p-12 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    {renderSectionHeader("Global Footer Architecture", <Settings />)}
                    <button 
                      onClick={() => handleUpdate(data)} 
                      className="flex items-center justify-center gap-3 bg-indigo-600 text-white px-10 py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-500/20 hover:scale-[1.02]"
                    >
                      <Save size={20} />
                      Save
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-12">
                    {/* Top Row: Brand & Newsletter */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                      <div className="space-y-8 bg-slate-50/50 p-10 rounded-[3rem] border border-slate-100 shadow-inner">
                        <div className="flex items-center gap-4 mb-2">
                          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                            <ImageIcon size={20} />
                          </div>
                          <h4 className="font-black text-slate-900 uppercase tracking-[0.2em] text-sm">Identity & Narrative</h4>
                        </div>
                        <div className="space-y-6">
                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Legal Brand Name</label>
                            <input type="text" className="w-full bg-white border border-slate-200 p-5 rounded-2xl font-black text-slate-900 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all shadow-sm" 
                              defaultValue={data.brand?.name} onBlur={(e) => setData({ ...data, brand: { ...data.brand, name: e.target.value } })} />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Brand Mission Statement</label>
                            <textarea className="w-full bg-white border border-slate-200 p-5 rounded-2xl h-44 font-medium text-slate-600 leading-relaxed focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all shadow-sm" 
                              defaultValue={data.brand?.description} onBlur={(e) => setData({ ...data, brand: { ...data.brand, description: e.target.value } })} />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-8 bg-indigo-600 p-10 rounded-[3rem] shadow-2xl shadow-indigo-500/20 text-white">
                        <div className="flex items-center gap-4 mb-2">
                          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                            <Mail size={20} />
                          </div>
                          <h4 className="font-black uppercase tracking-[0.2em] text-sm">Audience Retention</h4>
                        </div>
                        <div className="space-y-6">
                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-indigo-200 uppercase tracking-widest ml-2">Call to Action</label>
                            <input type="text" className="w-full bg-white/10 border border-white/10 p-5 rounded-2xl font-black text-white focus:bg-white/20 focus:border-white/20 outline-none transition-all" 
                              defaultValue={data.newsletter?.title} onBlur={(e) => setData({ ...data, newsletter: { ...data.newsletter, title: e.target.value } })} />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-indigo-200 uppercase tracking-widest ml-2">Sub-narrative</label>
                            <input type="text" className="w-full bg-white/10 border border-white/10 p-5 rounded-2xl font-medium text-indigo-50 focus:bg-white/20 focus:border-white/20 outline-none transition-all" 
                              defaultValue={data.newsletter?.description} onBlur={(e) => setData({ ...data, newsletter: { ...data.newsletter, description: e.target.value } })} />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-indigo-200 uppercase tracking-widest ml-2">Interaction Button Text</label>
                            <input type="text" className="w-full bg-white border-none p-5 rounded-2xl font-black text-indigo-600 outline-none transition-all shadow-xl" 
                              defaultValue={data.newsletter?.buttonText} onBlur={(e) => setData({ ...data, newsletter: { ...data.newsletter, buttonText: e.target.value } })} />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Middle Row: Links Columns */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                      <div className="bg-slate-50/50 p-10 rounded-[3rem] border border-slate-100 space-y-8">
                        <div className="flex items-center justify-between border-b border-slate-200 pb-6">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600 shadow-sm">
                              <LayoutDashboard size={20} />
                            </div>
                            <h4 className="font-black text-slate-900 uppercase tracking-[0.2em] text-sm">Navigation Core</h4>
                          </div>
                          <button 
                            onClick={() => {
                              const newLinks = [...(data.exploreLinks || []), { label: 'New Link', url: '#', isExternal: false }];
                              setData({ ...data, exploreLinks: newLinks });
                            }} 
                            className="bg-white text-emerald-600 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-600 hover:text-white transition-all shadow-sm border border-emerald-50"
                          >
                            + ADD
                          </button>
                        </div>
                        <div className="grid grid-cols-1 gap-4">
                          {data.exploreLinks?.map((link, idx) => (
                            <div key={idx} className="flex flex-col gap-4 p-5 bg-white rounded-[2rem] border border-slate-100 shadow-sm group hover:shadow-xl hover:border-emerald-100 transition-all duration-300">
                              <div className="space-y-1">
                                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Label</label>
                                <input type="text" className="w-full text-xs font-bold text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-transparent focus:border-emerald-200 focus:bg-white transition-all outline-none" 
                                  defaultValue={link.label} onBlur={(e) => {
                                    const newLinks = [...data.exploreLinks];
                                    newLinks[idx] = { ...newLinks[idx], label: e.target.value };
                                    setData({ ...data, exploreLinks: newLinks });
                                  }} />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Route Path</label>
                                <div className="flex gap-2">
                                  <input type="text" className="flex-1 bg-slate-50 border border-transparent p-3.5 rounded-xl text-xs font-mono text-slate-500 focus:border-emerald-200 focus:bg-white transition-all outline-none" 
                                    defaultValue={link.url} onBlur={(e) => {
                                      const newLinks = [...data.exploreLinks];
                                      newLinks[idx] = { ...newLinks[idx], url: e.target.value };
                                      setData({ ...data, exploreLinks: newLinks });
                                    }} />
                                  <button 
                                    onClick={() => {
                                      const newLinks = data.exploreLinks.filter((_, i) => i !== idx);
                                      setData({ ...data, exploreLinks: newLinks });
                                      handleUpdate({ ...data, exploreLinks: newLinks });
                                    }} 
                                    className="p-3.5 text-rose-500 hover:bg-rose-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                                  >
                                    <Trash2 size={20} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="bg-slate-50/50 p-10 rounded-[3rem] border border-slate-100 space-y-8">
                        <div className="flex items-center justify-between border-b border-slate-200 pb-6">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 shadow-sm">
                              <Users size={20} />
                            </div>
                            <h4 className="font-black text-slate-900 uppercase tracking-[0.2em] text-sm">Corporate Matrix</h4>
                          </div>
                          <button 
                            onClick={() => {
                              const newLinks = [...(data.companyLinks || []), { label: 'New Link', url: '#', isExternal: false }];
                              setData({ ...data, companyLinks: newLinks });
                            }} 
                            className="bg-white text-blue-600 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all shadow-sm border border-blue-50"
                          >
                            + ADD
                          </button>
                        </div>
                        <div className="grid grid-cols-1 gap-4">
                          {data.companyLinks?.map((link, idx) => (
                            <div key={idx} className="flex flex-col gap-4 p-5 bg-white rounded-[2rem] border border-slate-100 shadow-sm group hover:shadow-xl hover:border-blue-100 transition-all duration-300">
                              <div className="space-y-1">
                                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Label</label>
                                <input type="text" className="w-full text-xs font-bold text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-transparent focus:border-blue-200 focus:bg-white transition-all outline-none" 
                                  defaultValue={link.label} onBlur={(e) => {
                                    const newLinks = [...data.companyLinks];
                                    newLinks[idx] = { ...newLinks[idx], label: e.target.value };
                                    setData({ ...data, companyLinks: newLinks });
                                  }} />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Route Path</label>
                                <div className="flex gap-2">
                                  <input type="text" className="flex-1 bg-slate-50 border border-transparent p-3.5 rounded-xl text-xs font-mono text-slate-500 focus:border-blue-200 focus:bg-white transition-all outline-none" 
                                    defaultValue={link.url} onBlur={(e) => {
                                      const newLinks = [...data.companyLinks];
                                      newLinks[idx] = { ...newLinks[idx], url: e.target.value };
                                      setData({ ...data, companyLinks: newLinks });
                                    }} />
                                  <button 
                                    onClick={() => {
                                      const newLinks = data.companyLinks.filter((_, i) => i !== idx);
                                      setData({ ...data, companyLinks: newLinks });
                                      handleUpdate({ ...data, companyLinks: newLinks });
                                    }} 
                                    className="p-3.5 text-rose-500 hover:bg-rose-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                                  >
                                    <Trash2 size={20} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Row: Social Ecosystem */}
                    <div className="bg-slate-50/50 p-10 rounded-[3rem] border border-slate-100 space-y-10 shadow-inner">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-6">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center text-rose-600 shadow-sm">
                            <Camera size={20} />
                          </div>
                          <h4 className="font-black text-slate-900 uppercase tracking-[0.2em] text-sm">Social Ecosystem</h4>
                        </div>
                        <button 
                          onClick={() => {
                            const newSocials = [...(data.socialLinks || []), { platform: 'New Platform', url: '#', icon: 'facebook' }];
                            setData({ ...data, socialLinks: newSocials });
                          }} 
                          className="bg-white text-rose-600 px-8 py-4 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-rose-600 hover:text-white transition-all shadow-md border border-rose-50"
                        >
                          + ADD
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {data.socialLinks?.map((social, idx) => (
                          <div key={idx} className="flex flex-col gap-6 p-8 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm group hover:shadow-2xl hover:border-rose-100 transition-all duration-500 relative">
                            <button 
                              onClick={() => {
                                const newSocials = data.socialLinks.filter((_, i) => i !== idx);
                                setData({ ...data, socialLinks: newSocials });
                                handleUpdate({ ...data, socialLinks: newSocials });
                              }} 
                              className="absolute top-6 right-6 p-2.5 text-rose-500 hover:bg-rose-50 rounded-full transition-all opacity-0 group-hover:opacity-100 shadow-sm border border-rose-50"
                            >
                              <Trash2 size={16} />
                            </button>

                            <div className="flex items-center gap-4">
                               <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-indigo-600 group-hover:bg-indigo-50 transition-colors">
                                 {social.icon === 'facebook' && <Plus size={24} />}
                                 {social.icon === 'instagram' && <Camera size={24} />}
                                 {social.icon === 'twitter' && <X size={24} />}
                                 {social.icon === 'youtube' && <Play size={24} />}
                                 {social.icon === 'pinterest' && <ImageIcon size={24} />}
                               </div>
                               <div className="flex-1">
                                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Platform</label>
                                  <input type="text" className="w-full text-sm font-black text-slate-900 bg-transparent border-none p-0 focus:ring-0" 
                                    defaultValue={social.platform} onBlur={(e) => {
                                      const newSocials = [...data.socialLinks];
                                      newSocials[idx] = { ...newSocials[idx], platform: e.target.value };
                                      setData({ ...data, socialLinks: newSocials });
                                    }} />
                               </div>
                            </div>

                            <div className="space-y-4">
                              <div className="space-y-1">
                                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Icon Style</label>
                                <select className="w-full bg-slate-50 border border-transparent p-4 rounded-2xl text-xs font-bold text-slate-600 focus:bg-white focus:border-indigo-100 transition-all cursor-pointer outline-none" 
                                  defaultValue={social.icon} onChange={(e) => {
                                    const newSocials = [...data.socialLinks];
                                    newSocials[idx] = { ...newSocials[idx], icon: e.target.value };
                                    setData({ ...data, socialLinks: newSocials });
                                  }}>
                                  <option value="facebook">Facebook</option>
                                  <option value="instagram">Instagram</option>
                                  <option value="twitter">Twitter</option>
                                  <option value="youtube">YouTube</option>
                                  <option value="pinterest">Pinterest</option>
                                </select>
                              </div>

                              <div className="space-y-1">
                                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Redirect URL</label>
                                <input type="text" className="w-full bg-slate-50 border border-transparent p-4 rounded-2xl text-xs font-mono text-slate-500 focus:bg-white focus:border-indigo-100 transition-all outline-none" 
                                  defaultValue={social.url} onBlur={(e) => {
                                    const newSocials = [...data.socialLinks];
                                    newSocials[idx] = { ...newSocials[idx], url: e.target.value };
                                    setData({ ...data, socialLinks: newSocials });
                                  }} />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Analytics / Journey Stats Management */}
              {activeTab === 'stats' && data && Array.isArray(data) && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-6 lg:p-12 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    {renderSectionHeader("Platform Metrics", <BarChart3 />)}
                    <div className="flex gap-4">
                      <button 
                        onClick={() => {
                          const newStat = { number: '0+', label: 'New Metric' };
                          setData([...data, newStat]);
                        }}
                        className="flex items-center justify-center gap-3 bg-indigo-50 text-indigo-600 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-100 transition-all border border-indigo-100"
                      >
                        + ADD
                      </button>
                      <button 
                        onClick={() => handleUpdate(data)}
                        className="flex items-center justify-center gap-3 bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-500/20 hover:scale-[1.02]"
                      >
                        <Save size={18} />
                        Save
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {data.map((stat, idx) => (
                      <div key={idx} className="p-8 bg-slate-50/50 rounded-[2.5rem] border border-slate-100 space-y-6 relative group hover:bg-white hover:shadow-2xl hover:border-indigo-100 transition-all duration-500">
                        <button 
                          onClick={() => {
                            if (window.confirm('Are you sure you want to delete this metric?')) {
                              const newData = data.filter((_, i) => i !== idx);
                              setData(newData);
                              handleUpdate(newData);
                            }
                          }}
                          className="absolute -top-3 -right-3 p-3 bg-white text-rose-500 rounded-2xl shadow-xl border border-rose-50 opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-500 hover:text-white"
                        >
                          <Trash2 size={18} />
                        </button>
                        
                        <div className="space-y-4 text-center">
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Impact Metric</label>
                            <input 
                              type="text" 
                              className="w-full bg-transparent border-none p-0 text-center font-black text-4xl text-indigo-600 focus:ring-0 transition-all" 
                              defaultValue={stat.number} 
                              onBlur={(e) => {
                                const newData = [...data];
                                newData[idx] = { ...newData[idx], number: e.target.value };
                                setData(newData);
                              }} 
                            />
                          </div>
                          <div className="w-12 h-1 bg-indigo-100 mx-auto rounded-full group-hover:w-20 group-hover:bg-indigo-600 transition-all duration-500"></div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Descriptor</label>
                            <input 
                              type="text" 
                              className="w-full bg-transparent border-none p-0 text-center text-xs font-black text-slate-400 uppercase tracking-widest focus:ring-0 group-hover:text-slate-900 transition-colors" 
                              defaultValue={stat.label} 
                              onBlur={(e) => {
                                const newData = [...data];
                                newData[idx] = { ...newData[idx], label: e.target.value };
                                setData(newData);
                              }} 
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Home Page Management */}
              {activeTab === 'homepage' && data && (
                <div className="space-y-12 pb-20">
                  {/* Hero Experience */}
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-6 lg:p-12 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                      {renderSectionHeader("Hero Experience", <LayoutDashboard />)}
                      <button 
                        onClick={() => handleUpdate(data)} 
                        className="flex items-center justify-center gap-3 bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-500/20 hover:scale-[1.02]"
                      >
                        <Save size={18} />
                        Save
                      </button>
                    </div>

                    <div className="space-y-10">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Main Headline</label>
                          <input type="text" className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl font-black text-slate-900 text-xl focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none shadow-sm" 
                            defaultValue={data.hero?.title} onBlur={(e) => setData(prev => ({ ...prev, hero: { ...prev.hero, title: e.target.value } }))} />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Supporting Narrative</label>
                          <input type="text" className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl font-bold text-slate-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none shadow-sm" 
                            defaultValue={data.hero?.subtitle} onBlur={(e) => setData(prev => ({ ...prev, hero: { ...prev.hero, subtitle: e.target.value } }))} />
                        </div>
                      </div>

                      {/* Recommended Links Management */}
                      <div className="space-y-6">
                        <h4 className="font-black text-slate-900 uppercase tracking-widest text-sm flex items-center gap-3 border-b border-slate-100 pb-4">
                          <div className="w-2 h-2 bg-indigo-600 rounded-full"></div>
                          Strategic Quick Links
                        </h4>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                          {data.hero?.recommendedLinks?.map((link, idx) => (
                            <div key={idx} className="bg-slate-50/50 p-6 rounded-[2rem] border border-slate-100 space-y-4 hover:bg-white hover:shadow-lg transition-all">
                              <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${link.type === 'hotel' ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'}`}>
                                  {link.type === 'hotel' ? <Map size={16} /> : <Compass size={16} />}
                                </div>
                                <span className="font-black text-[10px] uppercase tracking-widest text-slate-400">{link.type} Link Configuration</span>
                              </div>
                              <div className="space-y-3">
                                <div className="space-y-1">
                                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Button Label</label>
                                  <input type="text" className="w-full bg-white border border-slate-200 p-3 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500/10 outline-none" 
                                    defaultValue={link.label} onBlur={(e) => {
                                      const newLinks = [...data.hero.recommendedLinks];
                                      newLinks[idx] = { ...newLinks[idx], label: e.target.value };
                                      setData({ ...data, hero: { ...data.hero, recommendedLinks: newLinks } });
                                    }} />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Destination URL</label>
                                  <input type="text" className="w-full bg-white border border-slate-200 p-3 rounded-xl text-xs font-mono text-indigo-600 focus:ring-2 focus:ring-indigo-500/10 outline-none" 
                                    defaultValue={link.url} onBlur={(e) => {
                                      const newLinks = [...data.hero.recommendedLinks];
                                      newLinks[idx] = { ...newLinks[idx], url: e.target.value };
                                      setData({ ...data, hero: { ...data.hero, recommendedLinks: newLinks } });
                                    }} />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-6">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                          <h4 className="font-black text-slate-900 uppercase tracking-widest text-sm flex items-center gap-3">
                            <div className="w-2 h-2 bg-indigo-600 rounded-full"></div>
                            Cinematic Carousel
                          </h4>
                          <label className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest cursor-pointer hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/20">
                            + ADD
                            <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, (url) => {
                              const newImgs = [...(data.hero.images || []), url];
                              const updatedData = { ...data, hero: { ...data.hero, images: newImgs } };
                              setData(updatedData);
                              handleUpdate(updatedData);
                            })} />
                          </label>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                          {data.hero?.images?.map((img, idx) => (
                            <div key={idx} className="relative group rounded-[2rem] overflow-hidden border-4 border-white shadow-lg hover:shadow-2xl transition-all duration-500 bg-slate-50">
                              <div className="aspect-video w-full overflow-hidden relative">
                                <img src={getImageUrl(img)} alt="" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                <div className="absolute inset-0 bg-indigo-900/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center backdrop-blur-[2px]">
                                  <div className="flex gap-2">
                                    <button 
                                      onClick={() => {
                                        const newImgs = data.hero.images.filter((_, i) => i !== idx);
                                        const updatedData = { ...data, hero: { ...data.hero, images: newImgs } };
                                        setData(updatedData);
                                        handleUpdate(updatedData);
                                      }}
                                      className="p-3 bg-white text-red-500 rounded-xl shadow-xl hover:bg-red-500 hover:text-white transition-all transform translate-y-4 group-hover:translate-y-0"
                                    >
                                      <Trash2 size={18} />
                                    </button>
                                    <label className="p-3 bg-white text-indigo-600 rounded-xl shadow-xl cursor-pointer hover:bg-indigo-600 hover:text-white transition-all transform translate-y-4 group-hover:translate-y-0 delay-75">
                                      <Upload size={18} />
                                      <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, (url) => {
                                        const newImgs = [...data.hero.images];
                                        newImgs[idx] = url;
                                        setData({ ...data, hero: { ...data.hero, images: newImgs } });
                                      })} />
                                    </label>
                                  </div>
                                </div>
                              </div>
                              <div className="p-3">
                                <input 
                                  type="text" 
                                  className="w-full bg-transparent border-none p-0 text-[9px] font-mono text-slate-400 focus:ring-0" 
                                  defaultValue={img} 
                                  onBlur={(e) => {
                                    const newImgs = [...data.hero.images];
                                    newImgs[idx] = e.target.value;
                                    setData({ ...data, hero: { ...data.hero, images: newImgs } });
                                  }} 
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* About Section (Problem/Solution Cards) */}
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="bg-white p-6 lg:p-12 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                      {renderSectionHeader("Strategic Alignment", <BookOpen />)}
                      <button onClick={() => handleUpdate(data)} className="flex items-center gap-3 bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-500/20 hover:scale-[1.02]">
                        <Save size={18} />
                        Save
                      </button>
                    </div>
                    <div className="space-y-10">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Section Headline</label>
                        <input type="text" className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl font-black text-slate-900 focus:bg-white transition-all outline-none" 
                          defaultValue={data.aboutSection?.title} onBlur={(e) => setData({ ...data, aboutSection: { ...data.aboutSection, title: e.target.value } })} />
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                        {/* Problem Card */}
                        {data.aboutSection?.problem && (
                          <div className="p-8 bg-slate-50/50 rounded-[2rem] border border-slate-100 space-y-8 relative group hover:bg-white hover:shadow-xl transition-all duration-500">
                            <button 
                              onClick={() => {
                                if (window.confirm('Are you sure you want to delete the Challenge card?')) {
                                  setData(prev => {
                                    const updatedAbout = { ...prev.aboutSection };
                                    delete updatedAbout.problem;
                                    const updatedData = { ...prev, aboutSection: updatedAbout };
                                    handleUpdate(updatedData);
                                    return updatedData;
                                  });
                                }
                              }}
                              className="absolute -top-3 -right-3 p-3 bg-white text-rose-500 rounded-2xl shadow-xl border border-rose-50 opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-500 hover:text-white z-30"
                            >
                              <Trash2 size={20} />
                            </button>

                            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                              <div className="flex-1 mr-4">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Card Tag</label>
                                <input 
                                  type="text" 
                                  className="w-full bg-white border border-slate-100 p-3 rounded-xl font-black text-rose-600 text-xs focus:ring-2 focus:ring-rose-500/10 outline-none" 
                                  defaultValue={data.aboutSection?.problem?.tag || 'THE CHALLENGE'} 
                                  onBlur={(e) => setData(prev => ({ ...prev, aboutSection: { ...prev.aboutSection, problem: { ...prev.aboutSection.problem, tag: e.target.value } } }))} 
                                />
                              </div>
                              <div className="flex gap-2 items-end">
                                <div className="flex flex-col">
                                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Color</label>
                                  <select 
                                    className="bg-white border border-slate-100 p-2 rounded-xl text-[10px] font-black uppercase outline-none"
                                    defaultValue={data.aboutSection?.problem?.accentColor || 'rose'}
                                    onChange={(e) => setData(prev => ({ ...prev, aboutSection: { ...prev.aboutSection, problem: { ...prev.aboutSection.problem, accentColor: e.target.value } } }))}
                                  >
                                    <option value="blue">Blue</option>
                                    <option value="emerald">Emerald</option>
                                    <option value="amber">Amber</option>
                                    <option value="rose">Rose</option>
                                    <option value="indigo">Indigo</option>
                                    <option value="violet">Violet</option>
                                  </select>
                                </div>
                                <button 
                                  onClick={() => {
                                    setData(prev => {
                                      const newItems = [...(prev.aboutSection.problem.items || []), "New Point"];
                                      return { ...prev, aboutSection: { ...prev.aboutSection, problem: { ...prev.aboutSection.problem, items: newItems } } };
                                    });
                                  }}
                                  className="bg-indigo-50 text-indigo-600 p-2 rounded-xl hover:bg-indigo-100 transition-all"
                                >
                                  <Plus size={16} />
                                </button>
                              </div>
                            </div>
                            
                            <div className="relative group/img aspect-video w-full rounded-2xl overflow-hidden border-2 border-white shadow-lg bg-slate-200 cursor-pointer">
                              {data.aboutSection?.problem?.image ? (
                                <img src={getImageUrl(data.aboutSection.problem.image)} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-110" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-400">
                                  <ImageIcon size={48} strokeWidth={1} />
                                </div>
                              )}
                              <label className="absolute inset-0 bg-indigo-900/60 opacity-0 group-hover/img:opacity-100 transition-all flex flex-col items-center justify-center cursor-pointer backdrop-blur-sm">
                                <Upload size={24} className="text-white mb-2" />
                                <span className="text-white text-[10px] font-black uppercase tracking-widest">Update Visual</span>
                                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, (url) => {
                                  setData(prev => ({ ...prev, aboutSection: { ...prev.aboutSection, problem: { ...prev.aboutSection.problem, image: url } } }));
                                })} />
                              </label>
                            </div>

                            <div className="space-y-4">
                              <input type="text" className="w-full bg-white border border-slate-100 p-4 rounded-xl font-black text-slate-900 focus:ring-2 focus:ring-indigo-500/10 outline-none" 
                                defaultValue={data.aboutSection?.problem?.title} onBlur={(e) => setData(prev => ({ ...prev, aboutSection: { ...prev.aboutSection, problem: { ...prev.aboutSection.problem, title: e.target.value } } }))} />
                              {data.aboutSection?.problem?.items.map((item, idx) => (
                                <div key={idx} className="relative group/item flex items-center gap-2">
                                  <input type="text" className="flex-1 bg-white border border-slate-100 p-3 rounded-xl text-sm font-bold text-slate-600 focus:ring-2 focus:ring-indigo-500/10 outline-none" 
                                    defaultValue={item} onBlur={(e) => {
                                      setData(prev => {
                                        const newItems = [...prev.aboutSection.problem.items];
                                        newItems[idx] = e.target.value;
                                        return { ...prev, aboutSection: { ...prev.aboutSection, problem: { ...prev.aboutSection.problem, items: newItems } } };
                                      });
                                    }} />
                                  <button 
                                    onClick={() => {
                                      setData(prev => {
                                        const newItems = prev.aboutSection.problem.items.filter((_, i) => i !== idx);
                                        const updatedData = { ...prev, aboutSection: { ...prev.aboutSection, problem: { ...prev.aboutSection.problem, items: newItems } } };
                                        handleUpdate(updatedData);
                                        return updatedData;
                                      });
                                    }}
                                    className="p-1.5 bg-rose-500 text-white rounded-full opacity-0 group-hover/item:opacity-100 transition-all shadow-md hover:scale-110 flex-shrink-0"
                                  >
                                    <X size={10} />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Solution Card */}
                        {data.aboutSection?.solution && (
                          <div className="p-8 bg-slate-50/50 rounded-[2rem] border border-slate-100 space-y-8 relative group hover:bg-white hover:shadow-xl transition-all duration-500">
                            <button 
                              onClick={() => {
                                if (window.confirm('Are you sure you want to delete the Solution card?')) {
                                  setData(prev => {
                                    const updatedAbout = { ...prev.aboutSection };
                                    delete updatedAbout.solution;
                                    const updatedData = { ...prev, aboutSection: updatedAbout };
                                    handleUpdate(updatedData);
                                    return updatedData;
                                  });
                                }
                              }}
                              className="absolute -top-3 -right-3 p-3 bg-white text-rose-500 rounded-2xl shadow-xl border border-rose-50 opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-500 hover:text-white z-30"
                            >
                              <Trash2 size={20} />
                            </button>

                            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                              <div className="flex-1 mr-4">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Card Tag</label>
                                <input 
                                  type="text" 
                                  className="w-full bg-white border border-slate-100 p-3 rounded-xl font-black text-emerald-600 text-xs focus:ring-2 focus:ring-emerald-500/10 outline-none" 
                                  defaultValue={data.aboutSection?.solution?.tag || 'OUR SOLUTION'} 
                                  onBlur={(e) => setData(prev => ({ ...prev, aboutSection: { ...prev.aboutSection, solution: { ...prev.aboutSection.solution, tag: e.target.value } } }))} 
                                />
                              </div>
                              <div className="flex gap-2 items-end">
                                <div className="flex flex-col">
                                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Color</label>
                                  <select 
                                    className="bg-white border border-slate-100 p-2 rounded-xl text-[10px] font-black uppercase outline-none"
                                    defaultValue={data.aboutSection?.solution?.accentColor || 'emerald'}
                                    onChange={(e) => setData(prev => ({ ...prev, aboutSection: { ...prev.aboutSection, solution: { ...prev.aboutSection.solution, accentColor: e.target.value } } }))}
                                  >
                                    <option value="blue">Blue</option>
                                    <option value="emerald">Emerald</option>
                                    <option value="amber">Amber</option>
                                    <option value="rose">Rose</option>
                                    <option value="indigo">Indigo</option>
                                    <option value="violet">Violet</option>
                                  </select>
                                </div>
                                <button 
                                  onClick={() => {
                                    setData(prev => {
                                      const newItems = [...(prev.aboutSection.solution.items || []), "New Benefit"];
                                      return { ...prev, aboutSection: { ...prev.aboutSection, solution: { ...prev.aboutSection.solution, items: newItems } } };
                                    });
                                  }}
                                  className="bg-indigo-50 text-indigo-600 p-2 rounded-xl hover:bg-indigo-100 transition-all"
                                >
                                  <Plus size={16} />
                                </button>
                              </div>
                            </div>

                            <div className="relative group/img aspect-video w-full rounded-2xl overflow-hidden border-2 border-white shadow-lg bg-slate-200 cursor-pointer">
                              {data.aboutSection?.solution?.image ? (
                                <img src={getImageUrl(data.aboutSection.solution.image)} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-110" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-400">
                                  <ImageIcon size={48} strokeWidth={1} />
                                </div>
                              )}
                              <label className="absolute inset-0 bg-indigo-900/60 opacity-0 group-hover/img:opacity-100 transition-all flex flex-col items-center justify-center cursor-pointer backdrop-blur-sm">
                                <Upload size={24} className="text-white mb-2" />
                                <span className="text-white text-[10px] font-black uppercase tracking-widest">Update Visual</span>
                                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, (url) => {
                                  setData(prev => ({ ...prev, aboutSection: { ...prev.aboutSection, solution: { ...prev.aboutSection.solution, image: url } } }));
                                })} />
                              </label>
                            </div>

                            <div className="space-y-4">
                              <input type="text" className="w-full bg-white border border-slate-100 p-4 rounded-xl font-black text-slate-900 focus:ring-2 focus:ring-indigo-500/10 outline-none" 
                                defaultValue={data.aboutSection?.solution?.title} onBlur={(e) => setData(prev => ({ ...prev, aboutSection: { ...prev.aboutSection, solution: { ...prev.aboutSection.solution, title: e.target.value } } }))} />
                              <input type="text" className="w-full bg-white border border-slate-100 p-3 rounded-xl text-sm font-bold text-slate-500 focus:ring-2 focus:ring-indigo-500/10 outline-none" 
                                defaultValue={data.aboutSection?.solution?.subtitle} onBlur={(e) => setData(prev => ({ ...prev, aboutSection: { ...prev.aboutSection, solution: { ...prev.aboutSection.solution, subtitle: e.target.value } } }))} />
                              <div className="grid grid-cols-2 gap-3">
                                {data.aboutSection?.solution?.items.map((item, idx) => (
                                  <div key={idx} className="relative group/item flex items-center gap-2">
                                    <input type="text" className="w-full bg-white border border-slate-100 p-3 rounded-xl text-xs font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500/10 outline-none" 
                                      defaultValue={item} onBlur={(e) => {
                                        setData(prev => {
                                          const newItems = [...prev.aboutSection.solution.items];
                                          newItems[idx] = e.target.value;
                                          return { ...prev, aboutSection: { ...prev.aboutSection, solution: { ...prev.aboutSection.solution, items: newItems } } };
                                        });
                                      }} />
                                    <button 
                                      onClick={() => {
                                        setData(prev => {
                                          const newItems = prev.aboutSection.solution.items.filter((_, i) => i !== idx);
                                          const updatedData = { ...prev, aboutSection: { ...prev.aboutSection, solution: { ...prev.aboutSection.solution, items: newItems } } };
                                          handleUpdate(updatedData);
                                          return updatedData;
                                        });
                                      }}
                                      className="p-1.5 bg-rose-500 text-white rounded-full opacity-0 group-hover/item:opacity-100 transition-all shadow-md hover:scale-110 flex-shrink-0"
                                    >
                                      <X size={10} />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Additional Insight Cards Section */}
                      <div className="mt-16 space-y-10">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-6">
                          <h4 className="font-black text-slate-900 uppercase tracking-widest text-sm flex items-center gap-3">
                            <div className="w-2.5 h-2.5 bg-indigo-600 rounded-full animate-pulse shadow-lg shadow-indigo-500/50"></div>
                            Additional Insight Cards
                          </h4>
                          <button 
                            onClick={() => {
                              setData(prev => {
                                const currentAbout = prev.aboutSection || {};
                                const newCards = [...(currentAbout.extraCards || []), { 
                                  tag: 'NEW INSIGHT', 
                                  title: 'New Insight Title', 
                                  subtitle: '', 
                                  items: ['Point 1'], 
                                  image: '',
                                  accentColor: 'blue' 
                                }];
                                return { ...prev, aboutSection: { ...currentAbout, extraCards: newCards } };
                              });
                            }}
                            className="bg-indigo-600 text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-500/20"
                          >
                            + ADD
                          </button>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                          {(data.aboutSection?.extraCards || []).map((card, idx) => (
                            <div key={idx} className="p-8 bg-slate-50/50 rounded-[2.5rem] border border-slate-100 space-y-8 relative group hover:bg-white hover:shadow-2xl transition-all duration-500">
                              <button 
                                onClick={() => {
                                  if (window.confirm('Are you sure you want to delete this insight card?')) {
                                    setData(prev => {
                                      const newCards = prev.aboutSection.extraCards.filter((_, i) => i !== idx);
                                      const updatedData = { ...prev, aboutSection: { ...prev.aboutSection, extraCards: newCards } };
                                      handleUpdate(updatedData);
                                      return updatedData;
                                    });
                                  }
                                }}
                                className="absolute -top-3 -right-3 p-3 bg-white text-rose-500 rounded-2xl shadow-xl border border-rose-50 opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-500 hover:text-white z-30"
                              >
                                <Trash2 size={20} />
                              </button>

                              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                                <div className="flex-1 mr-4">
                                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Card Tag</label>
                                  <input 
                                    type="text" 
                                    className="w-full bg-white border border-slate-100 p-3 rounded-xl font-black text-indigo-600 text-xs focus:ring-2 focus:ring-indigo-500/10 outline-none" 
                                    defaultValue={card.tag} 
                                    onBlur={(e) => {
                                      setData(prev => {
                                        const newCards = [...prev.aboutSection.extraCards];
                                        newCards[idx].tag = e.target.value;
                                        return { ...prev, aboutSection: { ...prev.aboutSection, extraCards: newCards } };
                                      });
                                    }} 
                                  />
                                </div>
                                <div className="flex gap-2 items-end">
                                  <div className="flex flex-col">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Color</label>
                                    <select 
                                      className="bg-white border border-slate-100 p-2 rounded-xl text-[10px] font-black uppercase outline-none"
                                      defaultValue={card.accentColor || 'blue'}
                                      onChange={(e) => {
                                        setData(prev => {
                                          const newCards = [...prev.aboutSection.extraCards];
                                          newCards[idx].accentColor = e.target.value;
                                          return { ...prev, aboutSection: { ...prev.aboutSection, extraCards: newCards } };
                                        });
                                      }}
                                    >
                                      <option value="blue">Blue</option>
                                      <option value="emerald">Emerald</option>
                                      <option value="amber">Amber</option>
                                      <option value="rose">Rose</option>
                                      <option value="indigo">Indigo</option>
                                      <option value="violet">Violet</option>
                                    </select>
                                  </div>
                                  <button 
                                    onClick={() => {
                                      setData(prev => {
                                        const newCards = [...prev.aboutSection.extraCards];
                                        newCards[idx].items = [...(newCards[idx].items || []), "New Point"];
                                        return { ...prev, aboutSection: { ...prev.aboutSection, extraCards: newCards } };
                                      });
                                    }}
                                    className="bg-indigo-50 text-indigo-600 p-3 rounded-xl hover:bg-indigo-100 transition-all"
                                  >
                                    <Plus size={16} />
                                  </button>
                                </div>
                              </div>

                              <div className="relative group/img aspect-video w-full rounded-2xl overflow-hidden border-2 border-white shadow-lg bg-slate-200 cursor-pointer">
                                {card.image ? (
                                  <img src={getImageUrl(card.image)} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-110" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                                    <ImageIcon size={48} strokeWidth={1} />
                                  </div>
                                )}
                                <label className="absolute inset-0 bg-indigo-900/60 opacity-0 group-hover/img:opacity-100 transition-all flex flex-col items-center justify-center cursor-pointer backdrop-blur-sm">
                                  <Upload size={24} className="text-white mb-2" />
                                  <span className="text-white text-[10px] font-black uppercase tracking-widest">Update Visual</span>
                                  <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, (url) => {
                                    setData(prev => {
                                      const newCards = [...prev.aboutSection.extraCards];
                                      newCards[idx].image = url;
                                      return { ...prev, aboutSection: { ...prev.aboutSection, extraCards: newCards } };
                                    });
                                  })} />
                                </label>
                              </div>

                              <div className="space-y-4">
                                <div className="space-y-1">
                                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Main Headline</label>
                                  <input 
                                    type="text" 
                                    className="w-full bg-white border border-slate-100 p-4 rounded-xl font-black text-slate-900 focus:ring-2 focus:ring-indigo-500/10 outline-none" 
                                    defaultValue={card.title} 
                                    onBlur={(e) => {
                                      setData(prev => {
                                        const newCards = [...prev.aboutSection.extraCards];
                                        newCards[idx].title = e.target.value;
                                        return { ...prev, aboutSection: { ...prev.aboutSection, extraCards: newCards } };
                                      });
                                    }} 
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Subtitle / Narrative</label>
                                  <textarea 
                                    className="w-full bg-white border border-slate-100 p-4 rounded-xl text-xs font-bold text-slate-500 focus:ring-2 focus:ring-indigo-500/10 outline-none h-20" 
                                    defaultValue={card.subtitle} 
                                    onBlur={(e) => {
                                      setData(prev => {
                                        const newCards = [...prev.aboutSection.extraCards];
                                        newCards[idx].subtitle = e.target.value;
                                        return { ...prev, aboutSection: { ...prev.aboutSection, extraCards: newCards } };
                                      });
                                    }} 
                                  />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                  {(card.items || []).map((item, iIdx) => (
                                    <div key={iIdx} className="relative group/item flex items-center gap-2">
                                      <input 
                                        type="text" 
                                        className="w-full bg-white border border-slate-100 p-3 rounded-xl text-[10px] font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500/10 outline-none" 
                                        defaultValue={item} 
                                        onBlur={(e) => {
                                          setData(prev => {
                                            const newCards = [...prev.aboutSection.extraCards];
                                            newCards[idx].items[iIdx] = e.target.value;
                                            return { ...prev, aboutSection: { ...prev.aboutSection, extraCards: newCards } };
                                          });
                                        }} 
                                      />
                                      <button 
                                        onClick={() => {
                                          setData(prev => {
                                            const newCards = [...prev.aboutSection.extraCards];
                                            newCards[idx].items = newCards[idx].items.filter((_, i) => i !== iIdx);
                                            const updatedData = { ...prev, aboutSection: { ...prev.aboutSection, extraCards: newCards } };
                                            handleUpdate(updatedData);
                                            return updatedData;
                                          });
                                        }}
                                        className="p-1.5 bg-rose-500 text-white rounded-full opacity-0 group-hover/item:opacity-100 transition-all shadow-md hover:scale-110 flex-shrink-0"
                                      >
                                        <X size={10} />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* What Makes Us Different Section */}
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white p-6 lg:p-12 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                      {renderSectionHeader("Differentiator Pillars", <ShieldCheck />)}
                      <div className="flex gap-4">
                        <button 
                          onClick={() => {
                            setData(prev => {
                              const newCards = [...(prev.whatMakesUsDifferent?.cards || []), { title: 'New Pillar', description: '', items: ['Point 1'], image: '' }];
                              return { ...prev, whatMakesUsDifferent: { ...prev.whatMakesUsDifferent, cards: newCards } };
                            });
                          }}
                          className="bg-indigo-600 text-white px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-500/20"
                        >
                          + ADD
                        </button>
                        <button 
                          onClick={() => handleUpdate(data)} 
                          className="flex items-center justify-center gap-3 bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-500/20 hover:scale-[1.02]"
                        >
                          <Save size={18} />
                          Save Pillars
                        </button>
                      </div>
                    </div>

                    <div className="space-y-12">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Section Headline</label>
                        <input type="text" className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl font-black text-slate-900 text-xl focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none shadow-sm" 
                          defaultValue={data.whatMakesUsDifferent?.title} onBlur={(e) => setData(prev => ({ ...prev, whatMakesUsDifferent: { ...prev.whatMakesUsDifferent, title: e.target.value } }))} />
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {(data.whatMakesUsDifferent?.cards || []).map((card, idx) => (
                          <div key={idx} className="p-8 bg-slate-50/50 rounded-[2rem] border border-slate-100 space-y-6 relative group hover:bg-white hover:shadow-xl transition-all duration-500">
                            <button 
                              onClick={() => {
                                if (window.confirm('Are you sure you want to delete this pillar?')) {
                                  setData(prev => {
                                    const newCards = prev.whatMakesUsDifferent.cards.filter((_, i) => i !== idx);
                                    const updatedData = { ...prev, whatMakesUsDifferent: { ...prev.whatMakesUsDifferent, cards: newCards } };
                                    handleUpdate(updatedData);
                                    return updatedData;
                                  });
                                }
                              }}
                              className="absolute -top-3 -right-3 p-3 bg-white text-rose-500 rounded-2xl shadow-xl border border-rose-50 opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-500 hover:text-white z-30"
                            >
                              <Trash2 size={20} />
                            </button>

                            <div className="flex flex-col gap-4 border-b border-slate-200 pb-6">
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Card Tag</label>
                                  <input 
                                    type="text" 
                                    className="w-full bg-white border border-slate-100 p-3 rounded-xl font-black text-indigo-600 text-xs focus:ring-2 focus:ring-indigo-500/10 outline-none" 
                                    defaultValue={card.tag || 'Core Pillar'} 
                                    onBlur={(e) => {
                                      setData(prev => {
                                        const newCards = [...prev.whatMakesUsDifferent.cards];
                                        newCards[idx].tag = e.target.value;
                                        return { ...prev, whatMakesUsDifferent: { ...prev.whatMakesUsDifferent, cards: newCards } };
                                      });
                                    }} 
                                  />
                                </div>
                                <div className="space-y-1.5">
                                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Theme Color</label>
                                  <select 
                                    className="w-full bg-white border border-slate-100 p-3 rounded-xl text-[10px] font-black uppercase outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all"
                                    defaultValue={card.accentColor || (['blue', 'emerald', 'amber'][idx % 3])}
                                    onChange={(e) => {
                                      setData(prev => {
                                        const newCards = [...prev.whatMakesUsDifferent.cards];
                                        newCards[idx].accentColor = e.target.value;
                                        return { ...prev, whatMakesUsDifferent: { ...prev.whatMakesUsDifferent, cards: newCards } };
                                      });
                                    }}
                                  >
                                    <option value="blue">Blue</option>
                                    <option value="emerald">Emerald</option>
                                    <option value="amber">Amber</option>
                                    <option value="rose">Rose</option>
                                    <option value="indigo">Indigo</option>
                                    <option value="violet">Violet</option>
                                  </select>
                                </div>
                              </div>
                              <div className="flex items-center justify-end">
                                 <button 
                                   onClick={() => {
                                    setData(prev => {
                                      const newCards = [...prev.whatMakesUsDifferent.cards];
                                      newCards[idx].items = [...(newCards[idx].items || []), "New Point"];
                                      return { ...prev, whatMakesUsDifferent: { ...prev.whatMakesUsDifferent, cards: newCards } };
                                    });
                                  }}
                                  className="bg-indigo-600 text-white p-2.5 rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/10"
                                >
                                  <Plus size={16} />
                                </button>
                              </div>
                            </div>

                            <div className="relative group/img aspect-[4/5] w-full rounded-2xl overflow-hidden border-2 border-white shadow-lg bg-slate-200 cursor-pointer">
                              {card.image ? (
                                <img src={getImageUrl(card.image)} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-110" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-400">
                                  <ImageIcon size={48} strokeWidth={1} />
                                </div>
                              )}
                              <label className="absolute inset-0 bg-indigo-900/60 opacity-0 group-hover/img:opacity-100 transition-all flex flex-col items-center justify-center cursor-pointer backdrop-blur-sm">
                                <Upload size={24} className="text-white mb-2" />
                                <span className="text-white text-[10px] font-black uppercase tracking-widest">Update Visual</span>
                                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, (url) => {
                                  setData(prev => {
                                    const newCards = [...prev.whatMakesUsDifferent.cards];
                                    newCards[idx].image = url;
                                    return { ...prev, whatMakesUsDifferent: { ...prev.whatMakesUsDifferent, cards: newCards } };
                                  });
                                })} />
                              </label>
                            </div>

                            <div className="space-y-4">
                              <div className="space-y-1">
                                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Title</label>
                                <input type="text" className="w-full bg-white border border-slate-100 p-3 rounded-xl font-black text-slate-900 text-xs focus:ring-2 focus:ring-indigo-500/10 outline-none" 
                                  defaultValue={card.title} onBlur={(e) => {
                                    setData(prev => {
                                      const newCards = [...prev.whatMakesUsDifferent.cards];
                                      newCards[idx].title = e.target.value;
                                      return { ...prev, whatMakesUsDifferent: { ...prev.whatMakesUsDifferent, cards: newCards } };
                                    });
                                  }} />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Description</label>
                                <textarea className="w-full bg-white border border-slate-100 p-3 rounded-xl text-[11px] font-medium text-slate-500 focus:ring-2 focus:ring-indigo-500/10 outline-none h-20" 
                                  defaultValue={card.description} onBlur={(e) => {
                                    setData(prev => {
                                      const newCards = [...prev.whatMakesUsDifferent.cards];
                                      newCards[idx].description = e.target.value;
                                      return { ...prev, whatMakesUsDifferent: { ...prev.whatMakesUsDifferent, cards: newCards } };
                                    });
                                  }} />
                              </div>
                              <div className="space-y-2">
                                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Key Points</label>
                                {card.items.map((item, iIdx) => (
                                  <div key={iIdx} className="relative group/item flex items-center gap-2">
                                    <input type="text" className="flex-1 bg-white border border-slate-100 p-2.5 rounded-xl text-[10px] font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500/10 outline-none" 
                                      defaultValue={item} onBlur={(e) => {
                                        setData(prev => {
                                          const newCards = [...prev.whatMakesUsDifferent.cards];
                                          newCards[idx].items[iIdx] = e.target.value;
                                          return { ...prev, whatMakesUsDifferent: { ...prev.whatMakesUsDifferent, cards: newCards } };
                                        });
                                      }} />
                                    <button 
                                      onClick={() => {
                                        setData(prev => {
                                          const newCards = [...prev.whatMakesUsDifferent.cards];
                                          newCards[idx].items = newCards[idx].items.filter((_, i) => i !== iIdx);
                                          const updatedData = { ...prev, whatMakesUsDifferent: { ...prev.whatMakesUsDifferent, cards: newCards } };
                                          handleUpdate(updatedData);
                                          return updatedData;
                                        });
                                      }}
                                      className="p-1.5 bg-rose-500 text-white rounded-full opacity-0 group-hover/item:opacity-100 transition-all shadow-md hover:scale-110 flex-shrink-0"
                                    >
                                      <X size={10} />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        ))}

                        {/* Add Card Placeholder */}
                        <button 
                          onClick={() => {
                            setData(prev => {
                              const newCards = [...(prev.whatMakesUsDifferent?.cards || []), { 
                                title: 'New Pillar', 
                                description: '', 
                                items: ['Point 1'], 
                                image: '',
                                tag: 'CORE PILLAR',
                                accentColor: 'blue'
                              }];
                              return { ...prev, whatMakesUsDifferent: { ...prev.whatMakesUsDifferent, cards: newCards } };
                            });
                          }}
                          className="p-8 bg-slate-50/50 rounded-[2rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-4 group hover:bg-white hover:border-indigo-600 transition-all duration-500 min-h-[400px]"
                        >
                          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-indigo-600 group-hover:scale-110 transition-all shadow-sm">
                            <Plus size={32} />
                          </div>
                          <div className="text-center">
                            <p className="font-black text-slate-900 uppercase tracking-widest text-sm">Add New Pillar</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Expand your differentiators</p>
                          </div>
                        </button>
                      </div>
                    </div>
                  </motion.div>

                  {/* Featured Guides Section */}
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white p-6 lg:p-12 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                      {renderSectionHeader("Featured Travel Guides", <BookOpen />)}
                      <button onClick={() => handleUpdate(data)} className="flex items-center gap-3 bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-500/20 hover:scale-[1.02]">
                        <Save size={18} />
                        Save Guides
                      </button>
                    </div>
                    <div className="space-y-6">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Featured Guide Slugs (Comma Separated)</label>
                      <input type="text" className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl font-black text-slate-900 focus:bg-white transition-all outline-none" 
                          defaultValue={data.featuredGuides?.items.join(', ')} 
                          onBlur={(e) => {
                            const newItems = e.target.value.split(',').map(s => s.trim());
                            setData(prev => ({ ...prev, featuredGuides: { ...prev.featuredGuides, items: newItems } }));
                          }} />
                    </div>
                  </motion.div>

                  {/* Collaborations & Featured */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="bg-white p-6 lg:p-12 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100">
                      <div className="flex items-center justify-between mb-8 border-b border-slate-100 pb-6">
                        {renderSectionHeader("Partner Ecosystem", <Users />)}
                        <div className="flex gap-2">
                          <button 
                            onClick={() => {
                              setData(prev => ({ ...prev, collaborations: { ...prev.collaborations, items: [...(prev.collaborations?.items || []), { name: '', logo: '' }] } }));
                            }}
                            className="bg-indigo-50 text-indigo-600 p-3 rounded-2xl hover:bg-indigo-100 transition-all border border-indigo-100"
                          >
                            <Plus size={20} />
                          </button>
                          <button onClick={() => handleUpdate(data)} className="bg-emerald-600 text-white p-3 rounded-2xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-500/20">
                            <Save size={20} />
                          </button>
                        </div>
                      </div>
                      <div className="space-y-4">
                        {data.collaborations?.items.map((brand, idx) => {
                          const brandObj = typeof brand === 'string' ? { name: brand, logo: '' } : brand;
                          return (
                            <div key={idx} className="flex items-center gap-4 bg-slate-50/50 p-4 rounded-2xl group border border-slate-100 transition-all hover:bg-white hover:shadow-lg">
                              {/* Logo Upload/Preview */}
                              <div className="relative group/logo w-16 h-16 bg-white rounded-xl border border-slate-200 overflow-hidden flex items-center justify-center flex-shrink-0 shadow-sm">
                                {brandObj.logo ? (
                                  <img 
                                    src={getImageUrl(brandObj.logo)} 
                                    className="w-full h-full object-contain p-2 transition-transform duration-500 group-hover/logo:scale-110" 
                                    alt={brandObj.name}
                                  />
                                ) : (
                                  <ImageIcon size={24} className="text-slate-300" />
                                )}
                                <label className="absolute inset-0 bg-indigo-900/60 opacity-0 group-hover/logo:opacity-100 transition-opacity flex items-center justify-center cursor-pointer backdrop-blur-sm">
                                  <Upload size={16} className="text-white" />
                                  <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, (url) => {
                                    setData(prev => {
                                      const newItems = [...prev.collaborations.items];
                                      const currentItem = typeof newItems[idx] === 'string' ? { name: newItems[idx], logo: '' } : { ...newItems[idx] };
                                      newItems[idx] = { ...currentItem, logo: url };
                                      const updatedData = { ...prev, collaborations: { ...prev.collaborations, items: newItems } };
                                      handleUpdate(updatedData);
                                      return updatedData;
                                    });
                                  })} />
                                </label>
                              </div>

                              {/* Brand Name */}
                              <div className="flex-1 space-y-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Brand Identity</label>
                                <input 
                                  type="text" 
                                  className="w-full bg-transparent border-none p-0 font-black text-slate-900 focus:ring-0 outline-none text-lg leading-none" 
                                  placeholder="Brand name..."
                                  defaultValue={brandObj.name} 
                                  onBlur={(e) => {
                                    setData(prev => {
                                      const newItems = [...prev.collaborations.items];
                                      const currentItem = typeof newItems[idx] === 'string' ? { name: newItems[idx], logo: '' } : { ...newItems[idx] };
                                      newItems[idx] = { ...currentItem, name: e.target.value };
                                      return { ...prev, collaborations: { ...prev.collaborations, items: newItems } };
                                    });
                                  }} 
                                />
                              </div>

                              {/* Actions */}
                              <button 
                                  onClick={() => {
                                    if (window.confirm('Are you sure you want to delete this brand?')) {
                                      setData(prev => {
                                        const newItems = prev.collaborations.items.filter((_, i) => i !== idx);
                                        const updatedData = { ...prev, collaborations: { ...prev.collaborations, items: newItems } };
                                        handleUpdate(updatedData);
                                        return updatedData;
                                      });
                                    }
                                  }}
                                  className="p-3 text-rose-500 hover:bg-rose-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                                  title="Delete Brand"
                                >
                                <Trash2 size={20} />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-white p-6 lg:p-12 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100">
                      <div className="flex items-center justify-between mb-8 border-b border-slate-100 pb-6">
                        {renderSectionHeader("Audience Engine", <Mail />)}
                        <button onClick={() => handleUpdate(data)} className="bg-emerald-600 text-white p-3 rounded-2xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-500/20">
                          <Save size={20} />
                        </button>
                      </div>
                      <div className="space-y-8">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Subscription Title</label>
                          <input 
                              type="text" 
                              className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl font-black text-slate-900 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all shadow-sm" 
                              defaultValue={data.newsletter?.title} 
                              onBlur={(e) => setData(prev => ({ ...prev, newsletter: { ...prev.newsletter, title: e.target.value } }))} 
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Value Proposition</label>
                            <textarea 
                              className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl h-32 font-medium text-slate-600 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all shadow-sm leading-relaxed" 
                              defaultValue={data.newsletter?.description} 
                              onBlur={(e) => setData(prev => ({ ...prev, newsletter: { ...prev.newsletter, description: e.target.value } }))} 
                            />
                          </div>
                      </div>
                    </motion.div>
                  </div>
                </div>
              )}

              {/* About Us Page Management */}
              {activeTab === 'about' && data && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-6 lg:p-12 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    {renderSectionHeader("About Us Experience", <Info />)}
                    <div className="flex gap-4">
                      <button 
                        onClick={() => {
                          if (window.confirm('Are you sure you want to reset the About Us page content? This will clear all text and images.')) {
                            const resetData = {
                              title: '',
                              description: '',
                              goal: '',
                              profileImage: '',
                              story: { title: '', content: '' }
                            };
                            setData(resetData);
                            handleUpdate(resetData);
                          }
                        }}
                        className="flex items-center justify-center gap-3 bg-rose-50 text-rose-600 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-rose-600 hover:text-white transition-all border border-rose-100"
                      >
                        <Trash2 size={18} />
                        Clear Content
                      </button>
                      <button 
                        onClick={() => handleUpdate(data)} 
                        className="flex items-center justify-center gap-3 bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-500/20 hover:scale-[1.02]"
                      >
                        <Save size={18} />
                        Save
                      </button>
                    </div>
                  </div>
                  <div className="space-y-10">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                      <div className="lg:col-span-7 space-y-8">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Experience Title</label>
                          <input type="text" className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl font-black text-slate-900 text-xl focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none shadow-sm" 
                            defaultValue={data.title} onBlur={(e) => setData(prev => ({ ...prev, title: e.target.value }))} />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Narrative Description</label>
                          <textarea className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl h-64 font-medium text-slate-600 leading-relaxed focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none shadow-sm" 
                            defaultValue={data.description} onBlur={(e) => setData(prev => ({ ...prev, description: e.target.value }))} />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Strategic Goal</label>
                          <input type="text" className="w-full bg-slate-50 border border-slate-100 p-5 rounded-2xl font-black text-slate-900 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none shadow-sm" 
                            defaultValue={data.goal} onBlur={(e) => setData(prev => ({ ...prev, goal: e.target.value }))} />
                        </div>

                        {/* Experience List Section */}
                        <div className="p-6 bg-indigo-50/50 rounded-3xl border border-indigo-100 space-y-4">
                          <div className="flex items-center justify-between">
                            <h4 className="font-black text-indigo-600 uppercase tracking-widest text-[10px] flex items-center gap-2">
                              <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                              Key Expertise Points
                            </h4>
                            <button 
                              onClick={() => {
                                setData(prev => ({ ...prev, experienceList: [...(prev.experienceList || []), "New Point"] }));
                              }}
                              className="bg-indigo-600 text-white p-2 rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/10"
                            >
                              <Plus size={16} />
                            </button>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {(data.experienceList || []).map((point, pIdx) => (
                              <div key={pIdx} className="flex gap-2 group/exp">
                                <input 
                                  type="text" 
                                  className="flex-1 bg-white border border-indigo-100 p-3 rounded-xl text-xs font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500/10 outline-none" 
                                  defaultValue={point} 
                                  onBlur={(e) => {
                                    setData(prev => {
                                      const newList = [...prev.experienceList];
                                      newList[pIdx] = e.target.value;
                                      return { ...prev, experienceList: newList };
                                    });
                                  }} 
                                />
                                <button 
                                    onClick={() => {
                                      if (window.confirm('Are you sure you want to delete this expertise point?')) {
                                        setData(prev => {
                                          const newList = prev.experienceList.filter((_, i) => i !== pIdx);
                                          const updatedData = { ...prev, experienceList: newList };
                                          handleUpdate(updatedData);
                                          return updatedData;
                                        });
                                      }
                                    }}
                                    className="p-3 text-rose-500 hover:bg-rose-50 rounded-xl transition-all opacity-0 group-hover/exp:opacity-100"
                                  >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                      
                      <div className="lg:col-span-5 space-y-6">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Profile Visual</label>
                        <div className="relative group overflow-hidden rounded-[2.5rem] border-4 border-white shadow-2xl bg-slate-50 p-2">
                          <div className="aspect-[4/5] w-full overflow-hidden rounded-[2rem] bg-slate-100 relative">
                            {data.image && getImageUrl(data.image) ? (
                              <img src={getImageUrl(data.image)} alt="" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-400">
                                <ImageIcon size={48} />
                              </div>
                            )}
                            <div className="absolute inset-0 bg-indigo-900/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center backdrop-blur-sm">
                              <label className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-indigo-600 shadow-xl cursor-pointer hover:scale-110 transition-transform">
                                <Upload size={28} />
                                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, (url) => {
                                  setData(prev => {
                                    const updatedData = { ...prev, image: url };
                                    handleUpdate(updatedData);
                                    return updatedData;
                                  });
                                })} />
                              </label>
                            </div>
                          </div>
                          <div className="mt-6 p-4">
                            <input 
                              type="text" 
                              className="w-full bg-white border border-slate-100 p-4 rounded-xl text-[10px] font-mono focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" 
                              placeholder="Profile image path..."
                              defaultValue={data.image} 
                              onBlur={(e) => setData(prev => ({ ...prev, image: e.target.value }))} 
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
              {/* Other sections like stats, guides, blogs would follow similar high-end patterns */}
            </div>
          </div>
        </main>
      </div>
    );
  };
  
  export default Dashboard;
