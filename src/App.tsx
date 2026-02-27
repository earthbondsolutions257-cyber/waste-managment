import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Trash2, 
  ShieldAlert, 
  BarChart3, 
  LogOut, 
  PlusCircle, 
  User, 
  Settings,
  Activity,
  Recycle,
  Factory
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Types
interface WasteRecord {
  id: number;
  waste_type: string;
  quantity: number;
  hazard_level: number;
  recyclability_score: number;
  timestamp: string;
}

interface AnalyticsData {
  trends: number[];
  clusters: { type: string; count: number }[];
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState<'admin' | 'industry' | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [view, setView] = useState<'dashboard' | 'add' | 'analytics'>('dashboard');
  
  // Auth State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  // Data State
  const [records, setRecords] = useState<WasteRecord[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);

  // Form State
  const [wasteType, setWasteType] = useState('');
  const [quantity, setQuantity] = useState('');
  const [hazard, setHazard] = useState('1');

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedRole = localStorage.getItem('role');
    if (savedToken && savedRole) {
      setToken(savedToken);
      setRole(savedRole as any);
      setIsLoggedIn(true);
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      fetchRecords();
      fetchAnalytics();
    }
  }, [isLoggedIn]);

  const fetchRecords = async () => {
    try {
      const res = await fetch('/api/waste', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch records');
      const data = await res.json();
      setRecords(data);
    } catch (error) {
      console.error('Error fetching records:', error);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const res = await fetch('/api/analytics', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch analytics');
      const data = await res.json();
      setAnalytics(data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const endpoint = isRegistering ? '/api/auth/register' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role: 'industry' })
      });
      
      const contentType = res.headers.get('content-type');
      let data;
      if (contentType && contentType.includes('application/json')) {
        data = await res.json();
      } else {
        const text = await res.text();
        data = { error: text || 'An unknown error occurred' };
      }

      if (res.ok) {
        if (isRegistering) {
          setIsRegistering(false);
          alert('Registration successful! Please login.');
        } else {
          localStorage.setItem('token', data.token);
          localStorage.setItem('role', data.role);
          setToken(data.token);
          setRole(data.role);
          setIsLoggedIn(true);
        }
      } else {
        alert(data.error || 'Authentication failed');
      }
    } catch (error) {
      console.error('Auth error:', error);
      alert('Connection error. Please try again.');
    }
  };

  const handleAddWaste = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/waste', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ 
        waste_type: wasteType, 
        quantity: parseFloat(quantity), 
        hazard_level: parseInt(hazard) 
      })
    });
    if (res.ok) {
      setView('dashboard');
      fetchRecords();
      setWasteType('');
      setQuantity('');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    setIsLoggedIn(false);
    setToken(null);
    setRole(null);
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4 font-sans">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-[#141414] border border-white/10 rounded-2xl p-8 shadow-2xl"
        >
          <div className="flex justify-center mb-8">
            <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center border border-emerald-500/30">
              <ShieldAlert className="text-emerald-500 w-8 h-8" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-white text-center mb-2">EcoSecure Monitor</h1>
          <p className="text-gray-400 text-center text-sm mb-8">
            {isRegistering ? 'Create your industrial account' : 'Secure Industrial Waste Portal'}
          </p>
          
          <form onSubmit={handleAuth} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Email Address</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#1a1a1a] border border-white/5 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 transition-colors"
                placeholder="industry@company.com"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#1a1a1a] border border-white/5 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 transition-colors"
                placeholder="••••••••"
                required
              />
            </div>
            <button className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-lg transition-all shadow-lg shadow-emerald-900/20">
              {isRegistering ? 'Register' : 'Login'}
            </button>
          </form>
          
          <p className="mt-6 text-center text-sm text-gray-500">
            {isRegistering ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button 
              onClick={() => setIsRegistering(!isRegistering)}
              className="text-emerald-500 hover:underline font-medium"
            >
              {isRegistering ? 'Login here' : 'Register here'}
            </button>
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans flex">
      {/* Sidebar */}
      <aside className="w-64 border-right border-white/5 bg-[#0f0f0f] flex flex-col">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-emerald-500/20 rounded-lg border border-emerald-500/30">
              <Recycle className="text-emerald-500 w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight">EcoSecure</span>
          </div>
          
          <nav className="space-y-2">
            <NavItem 
              icon={<LayoutDashboard size={20} />} 
              label="Dashboard" 
              active={view === 'dashboard'} 
              onClick={() => setView('dashboard')} 
            />
            <NavItem 
              icon={<PlusCircle size={20} />} 
              label="New Record" 
              active={view === 'add'} 
              onClick={() => setView('add')} 
            />
            <NavItem 
              icon={<BarChart3 size={20} />} 
              label="AI Analytics" 
              active={view === 'analytics'} 
              onClick={() => setView('analytics')} 
            />
          </nav>
        </div>
        
        <div className="mt-auto p-6 border-t border-white/5">
          <div className="flex items-center gap-3 mb-6 p-3 bg-white/5 rounded-xl border border-white/5">
            <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center font-bold text-black">
              {email[0]?.toUpperCase()}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-bold truncate">{email}</p>
              <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">{role}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
          >
            <LogOut size={18} />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <header className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-4xl font-bold tracking-tight mb-2">
              {view === 'dashboard' && 'Operations Center'}
              {view === 'add' && 'Waste Registration'}
              {view === 'analytics' && 'Intelligence Hub'}
            </h2>
            <p className="text-gray-500 font-medium">
              {view === 'dashboard' && 'Real-time monitoring of industrial waste streams.'}
              {view === 'add' && 'Input waste parameters for AI recyclability prediction.'}
              {view === 'analytics' && 'Advanced data mining and trend analysis results.'}
            </p>
          </div>
          <div className="flex gap-4">
            <div className="bg-[#141414] border border-white/5 px-4 py-2 rounded-lg flex items-center gap-3">
              <Activity className="text-emerald-500 w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-widest text-gray-400">System Secure</span>
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {view === 'dashboard' && (
            <motion.div 
              key="dash"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            >
              <StatCard title="Total Records" value={records.length.toString()} icon={<Trash2 />} />
              <StatCard title="Avg Recyclability" value={`${(records.reduce((a,b) => a + b.recyclability_score, 0) / (records.length || 1)).toFixed(1)}%`} icon={<Recycle />} />
              <StatCard title="Active Facilities" value="12" icon={<Factory />} />

              <div className="lg:col-span-3 bg-[#141414] border border-white/5 rounded-2xl overflow-hidden mt-6">
                <div className="p-6 border-b border-white/5 flex justify-between items-center">
                  <h3 className="font-bold text-lg">Recent Waste Streams</h3>
                  <button className="text-xs font-bold text-emerald-500 uppercase tracking-widest hover:text-emerald-400">View All</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-[10px] uppercase tracking-widest text-gray-500 border-b border-white/5">
                        <th className="px-6 py-4 font-bold">Waste Type</th>
                        <th className="px-6 py-4 font-bold">Quantity (Tons)</th>
                        <th className="px-6 py-4 font-bold">Hazard Level</th>
                        <th className="px-6 py-4 font-bold">AI Score</th>
                        <th className="px-6 py-4 font-bold">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {records.map(record => (
                        <tr key={record.id} className="hover:bg-white/5 transition-colors group">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                              <span className="font-medium">{record.waste_type}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 font-mono text-gray-400">{record.quantity}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                              record.hazard_level > 3 ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                            }`}>
                              Level {record.hazard_level}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden w-24">
                                <div 
                                  className="h-full bg-emerald-500" 
                                  style={{ width: `${record.recyclability_score}%` }}
                                ></div>
                              </div>
                              <span className="font-mono text-sm">{record.recyclability_score.toFixed(1)}%</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">
                            {new Date(record.timestamp).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {view === 'add' && (
            <motion.div 
              key="add"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="max-w-2xl mx-auto"
            >
              <div className="bg-[#141414] border border-white/5 rounded-2xl p-8 shadow-2xl">
                <form onSubmit={handleAddWaste} className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="col-span-2">
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Waste Category</label>
                      <select 
                        value={wasteType}
                        onChange={(e) => setWasteType(e.target.value)}
                        className="w-full bg-[#1a1a1a] border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50"
                        required
                      >
                        <option value="">Select Category</option>
                        <option value="Plastic Polymer">Plastic Polymer</option>
                        <option value="Heavy Metal">Heavy Metal</option>
                        <option value="Chemical Solvent">Chemical Solvent</option>
                        <option value="Organic Sludge">Organic Sludge</option>
                        <option value="Electronic Scrap">Electronic Scrap</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Quantity (Metric Tons)</label>
                      <input 
                        type="number" 
                        step="0.1"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        className="w-full bg-[#1a1a1a] border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50"
                        placeholder="0.0"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Hazard Level (1-5)</label>
                      <input 
                        type="range" 
                        min="1" 
                        max="5"
                        value={hazard}
                        onChange={(e) => setHazard(e.target.value)}
                        className="w-full h-2 bg-white/5 rounded-lg appearance-none cursor-pointer accent-emerald-500 mt-4"
                      />
                      <div className="flex justify-between text-[10px] font-bold text-gray-500 mt-2">
                        <span>LOW</span>
                        <span className="text-emerald-500">LEVEL {hazard}</span>
                        <span>CRITICAL</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-6 bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
                    <div className="flex gap-4">
                      <ShieldAlert className="text-emerald-500 shrink-0" />
                      <div>
                        <p className="text-sm font-bold text-emerald-500 mb-1">AI Prediction Active</p>
                        <p className="text-xs text-gray-400 leading-relaxed">
                          Our Scikit-learn model will analyze these parameters using parallel processing to determine the optimal recyclability score.
                        </p>
                      </div>
                    </div>
                  </div>

                  <button className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-emerald-900/20 flex items-center justify-center gap-2">
                    <Activity size={20} />
                    Process with AI Model
                  </button>
                </form>
              </div>
            </motion.div>
          )}

          {view === 'analytics' && (
            <motion.div 
              key="analytics"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-[#141414] border border-white/5 rounded-2xl p-8">
                  <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
                    <Activity className="text-emerald-500" />
                    Waste Generation Trends (R Engine)
                  </h3>
                  <div className="h-64 flex items-end gap-4 px-4">
                    {analytics?.trends.map((val, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-3">
                        <motion.div 
                          initial={{ height: 0 }}
                          animate={{ height: `${val * 2}px` }}
                          className="w-full bg-emerald-500/20 border-t-2 border-emerald-500 rounded-t-lg"
                        ></motion.div>
                        <span className="text-[10px] font-bold text-gray-500">M{i+1}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-[#141414] border border-white/5 rounded-2xl p-8">
                  <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
                    <BarChart3 className="text-emerald-500" />
                    Waste Clustering Analysis
                  </h3>
                  <div className="space-y-6">
                    {analytics?.clusters.map((cluster, i) => (
                      <div key={i}>
                        <div className="flex justify-between text-sm font-bold mb-2">
                          <span>{cluster.type}</span>
                          <span className="text-gray-500">{cluster.count}%</span>
                        </div>
                        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${cluster.count}%` }}
                            className="h-full bg-emerald-500"
                          ></motion.div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-emerald-600 rounded-2xl p-12 text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 p-12 opacity-10">
                  <Recycle size={200} />
                </div>
                <h3 className="text-3xl font-bold mb-4 relative z-10">Data Mining Insights</h3>
                <p className="max-w-2xl mx-auto text-emerald-100 font-medium relative z-10">
                  Based on the trend analysis performed by the R engine, industrial waste efficiency has improved by 14.2% this quarter. Clustering reveals a shift towards more recyclable polymer usage.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
        active 
          ? 'bg-emerald-500 text-black font-bold shadow-lg shadow-emerald-500/20' 
          : 'text-gray-400 hover:text-white hover:bg-white/5'
      }`}
    >
      {icon}
      <span className="text-sm">{label}</span>
    </button>
  );
}

function StatCard({ title, value, icon }: { title: string, value: string, icon: React.ReactNode }) {
  return (
    <div className="bg-[#141414] border border-white/5 p-6 rounded-2xl hover:border-emerald-500/30 transition-all group">
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-white/5 rounded-xl text-gray-400 group-hover:text-emerald-500 transition-colors">
          {icon}
        </div>
        <div className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded uppercase tracking-widest">
          Live
        </div>
      </div>
      <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">{title}</p>
      <p className="text-3xl font-bold tracking-tight">{value}</p>
    </div>
  );
}
