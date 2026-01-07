
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Plus, Search, Shield, User as UserIcon, LogOut, Map as MapIcon, 
  CheckCircle, AlertTriangle, FileText, BarChart3, 
  MapPin, Camera, Bell, Phone, Info, X, Loader2, Maximize,
  ArrowRight, Database, Eye, Zap, Navigation, Key, Lock, Terminal, ShieldAlert, PhoneCall, ListX, Send, LocateFixed, Upload, Image as ImageIcon, FileCheck, ClipboardList, Activity, BrainCircuit, Sparkles, Locate, MessageSquareText, Hourglass, ChevronDown, Trash2, Bike, Car, Truck, Construction, LayoutDashboard, History, Menu, Layers, Cpu, Fingerprint, Target
} from 'lucide-react';
import { 
  Complaint, User, RecoveredVehicle, Stats, 
  VehicleType, ComplaintStatus, BlacklistedVehicle 
} from './types';
import { 
  INITIAL_USERS, INITIAL_COMPLAINTS, INITIAL_RECOVERED, OFFICIAL_HELPLINE
} from './constants';
import { geminiService } from './services/geminiService';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

// --- Global Leaflet Fix ---
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// --- UI Components ---

const GlassCard = ({ children, className = "", onClick }: { children: React.ReactNode, className?: string, onClick?: () => void }) => (
  <div 
    onClick={onClick}
    className={`glass-card rounded-[2.5rem] p-6 transition-all duration-300 ${onClick ? 'cursor-pointer hover:scale-[1.02] active:scale-[0.98]' : ''} ${className}`}
  >
    {children}
  </div>
);

const SectionTitle = ({ title, subtitle, icon: Icon }: { title: string, subtitle?: string, icon?: any }) => (
  <div className="mb-10 space-y-2">
    <div className="flex items-center gap-3">
      {Icon && <div className="p-3 bg-violet-500/10 rounded-2xl text-violet-500 shadow-sm"><Icon size={24} /></div>}
      <h2 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-indigo-600 dark:from-violet-400 dark:to-indigo-400">{title}</h2>
    </div>
    {subtitle && <p className="text-slate-500 font-medium text-lg ml-1">{subtitle}</p>}
  </div>
);

const LocationPicker = ({ position, onPositionChange }: { position: [number, number], onPositionChange: (pos: [number, number]) => void }) => {
  const MapEvents = () => {
    useMapEvents({
      click(e) {
        onPositionChange([e.latlng.lat, e.latlng.lng]);
      },
    });
    return null;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <label className="text-xs font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
          <Locate size={14} /> Mark Precise Incident Spot
        </label>
        <span className="text-[10px] font-bold text-violet-500 bg-violet-50 dark:bg-violet-900/30 px-2 py-1 rounded-md">
          {position[0].toFixed(4)}, {position[1].toFixed(4)}
        </span>
      </div>
      <div className="h-48 rounded-3xl overflow-hidden border-2 border-slate-100 dark:border-slate-800 shadow-inner group">
        <MapContainer center={position} zoom={13} className="h-full w-full">
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" className="dark-tile-layer" />
          <Marker position={position} />
          <MapEvents />
          <MapCenterer position={position} />
        </MapContainer>
        <div className="absolute inset-0 pointer-events-none group-hover:bg-black/5 transition-colors" />
      </div>
      <p className="text-[10px] text-slate-400 font-medium text-center italic">Click the map to update the exact GPS coordinates</p>
    </div>
  );
};

const MapCenterer = ({ position }: { position: [number, number] }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(position);
  }, [position, map]);
  return null;
};

// --- Custom Media Upload ---
const SmartMediaUpload = ({ label, onCapture, currentUrl, icon: Icon }: { label: string, onCapture: (url: string) => void, currentUrl?: string, icon?: any }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => onCapture(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-3 group">
      <label className="text-xs font-bold uppercase text-slate-400 tracking-widest px-1">{label}</label>
      <div className="relative">
        <button 
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className={`w-full aspect-video rounded-3xl border-2 border-dashed flex flex-col items-center justify-center gap-4 transition-all overflow-hidden shadow-sm ${currentUrl ? 'border-violet-500 bg-violet-50/30' : 'border-slate-200 hover:border-violet-400 hover:bg-slate-50'}`}
        >
          {currentUrl ? (
            <img src={currentUrl} className="w-full h-full object-cover group-hover:opacity-75 transition-opacity" alt="Evidence" />
          ) : (
            <>
              <div className="p-4 bg-slate-100 rounded-2xl group-hover:bg-violet-100 transition-colors">
                {Icon ? <Icon className="text-slate-400 group-hover:text-violet-500" size={32} /> : <ImageIcon size={32} className="text-slate-400" />}
              </div>
              <span className="font-bold text-slate-400 group-hover:text-violet-500">Attach Media File</span>
            </>
          )}
        </button>
        <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFile} />
      </div>
    </div>
  );
};

// --- Main Application ---

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>(INITIAL_COMPLAINTS);
  const [recovered, setRecovered] = useState<RecoveredVehicle[]>(INITIAL_RECOVERED);
  const [view, setView] = useState<'Home' | 'Dashboard' | 'Cases' | 'Recovery' | 'Checker' | 'Heatmap' | 'Database'>('Home');
  const [showLogin, setShowLogin] = useState(false);
  const [loginMode, setLoginMode] = useState<'Citizen' | 'Police'>('Citizen');
  const [credentials, setCredentials] = useState({ id: '', password: '' });
  const [notifications, setNotifications] = useState<string[]>([]);
  const [coords, setCoords] = useState<{lat: number, lng: number} | null>(null);
  const [aiInsights, setAiInsights] = useState<string>("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [activeListFilter, setActiveListFilter] = useState<ComplaintStatus | 'All'>('All');

  // Form States
  const [isComplaintFormOpen, setIsComplaintFormOpen] = useState(false);
  const [isRecoveryFormOpen, setIsRecoveryFormOpen] = useState(false);
  const [newComplaint, setNewComplaint] = useState<Partial<Complaint>>({ type: 'Bike' });
  const [newRecovery, setNewRecovery] = useState<Partial<RecoveredVehicle>>({});
  const [pickerPos, setPickerPos] = useState<[number, number]>([19.076, 72.877]);

  // Search/Checker
  const [checkVehicle, setCheckVehicle] = useState({ vNum: '', eNum: '' });
  const [checkResult, setCheckResult] = useState<'CLEAN' | 'STOLEN' | 'BLACKLISTED' | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isLocationSent, setIsLocationSent] = useState(false);
  const [searchAiMatch, setSearchAiMatch] = useState<{ confidence: number, reasoning: string, matchId?: string } | null>(null);
  const [showScanner, setShowScanner] = useState(false);
  // FIX: Added missing state for buyer complaint text which was causing errors in the Checker view.
  const [buyerComplaint, setBuyerComplaint] = useState('');

  useEffect(() => {
    document.documentElement.classList.toggle('dark-mode', user?.role === 'Police');
    
    const saved = {
      c: localStorage.getItem('vigilant_c_v2'),
      r: localStorage.getItem('vigilant_r_v2'),
      n: localStorage.getItem('vigilant_n_v2'),
    };
    if (saved.c) setComplaints(JSON.parse(saved.c));
    if (saved.r) setRecovered(JSON.parse(saved.r));
    if (saved.n) setNotifications(JSON.parse(saved.n));

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setPickerPos([pos.coords.latitude, pos.coords.longitude]);
      },
      () => console.warn("GPS Denied")
    );
  }, [user]);

  useEffect(() => {
    localStorage.setItem('vigilant_c_v2', JSON.stringify(complaints));
    localStorage.setItem('vigilant_r_v2', JSON.stringify(recovered));
    localStorage.setItem('vigilant_n_v2', JSON.stringify(notifications));
  }, [complaints, recovered, notifications]);

  useEffect(() => {
    if (view === 'Heatmap' && user?.role === 'Police') {
      fetchAiInsights();
    }
  }, [view, user]);

  const fetchAiInsights = async () => {
    setIsAiLoading(true);
    const summary = await geminiService.generateHeatmapInsights(complaints);
    setAiInsights(summary);
    setIsAiLoading(false);
  };

  const stats: Stats = useMemo(() => ({
    totalComplaints: complaints.length,
    recoveredVehicles: recovered.length,
    pendingCases: complaints.filter(c => c.status === 'Pending').length,
    investigationCases: complaints.filter(c => c.status === 'Under Investigation').length,
  }), [complaints, recovered]);

  const handleLogin = () => {
    const found = INITIAL_USERS.find(u => 
      loginMode === 'Citizen' ? u.role === 'Citizen' : 
      (u.stationId === credentials.id || u.id === credentials.id) && (u as any).password === credentials.password
    );
    if (found) {
      setUser(found);
      setShowLogin(false);
      setView(found.role === 'Police' ? 'Dashboard' : 'Home');
      setNotifications([`Auth session initialized for ${found.name}`, ...notifications]);
    } else {
      alert("Invalid credentials.");
    }
  };

  const addComplaint = () => {
    if (!newComplaint.vehicleNumber) return;
    const plate = (newComplaint.vehicleNumber || '').toUpperCase();
    
    if (complaints.some(c => c.vehicleNumber === plate)) {
      alert("DUPLICATE ERROR: This registration number is already flagged in the active theft registry.");
      return;
    }

    const complaint: Complaint = {
      id: `c${Date.now()}`,
      userId: user?.id || 'citizen_anon',
      vehicleNumber: plate,
      engineNumber: (newComplaint.engineNumber || '').toUpperCase(),
      chassisNumber: (newComplaint.chassisNumber || '').toUpperCase(),
      type: newComplaint.type || 'Bike',
      color: newComplaint.color || 'Unknown',
      brand: newComplaint.brand || 'Unknown',
      photoUrl: newComplaint.photoUrl || 'https://images.unsplash.com/photo-1558981403-c5f91cbba527?q=80&w=400',
      dateOfTheft: new Date().toISOString().split('T')[0],
      placeOfTheft: newComplaint.placeOfTheft || 'Pinned Location',
      status: 'Pending',
      createdAt: new Date().toISOString(),
      latitude: pickerPos[0],
      longitude: pickerPos[1]
    };

    setComplaints(prev => [complaint, ...prev]);
    setIsComplaintFormOpen(false);
    setNotifications([`NEW CASE: Asset ${plate} registered. Location: ${pickerPos[0].toFixed(2)}, ${pickerPos[1].toFixed(2)}`, ...notifications]);
    setNewComplaint({ type: 'Bike' });
  };

  const addRecovery = async () => {
    if (!newRecovery.engineNumber && !newRecovery.chassisNumber) return;
    
    setIsAiLoading(true);
    const match = await geminiService.analyzeMatching(newRecovery, complaints);
    setIsAiLoading(false);

    const recovery: RecoveredVehicle = {
      id: `r${Date.now()}`,
      policeId: user?.id || 'officer_p1',
      engineNumber: (newRecovery.engineNumber || '').toUpperCase(),
      chassisNumber: (newRecovery.chassisNumber || '').toUpperCase(),
      locationFound: newRecovery.locationFound || 'Pinned Recovery Spot',
      photoUrl: newRecovery.photoUrl || 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=400',
      dateFound: new Date().toISOString().split('T')[0],
      latitude: pickerPos[0],
      longitude: pickerPos[1],
      matchedComplaintId: match.hasMatch ? match.matchId : undefined,
      matchConfidence: match.hasMatch ? match.confidence : undefined,
      matchReasoning: match.hasMatch ? match.reasoning : undefined
    };

    setRecovered(prev => [recovery, ...prev]);

    if (match.hasMatch && match.matchId) {
      const target = complaints.find(c => c.id === match.matchId);
      setComplaints(prev => prev.filter(c => c.id !== match.matchId));
      setNotifications([`AI RECOVERY MATCH: Asset ${target?.vehicleNumber} identified. Case purged from active registry.`, ...notifications]);
      alert(`MATCH DETECTED: Asset ${target?.vehicleNumber} found at recovery site. Removing record from active stolen database.`);
    } else {
      setNotifications([`FIELD RECOVERY: Unidentified asset logged at recovery site.`, ...notifications]);
    }
    setIsRecoveryFormOpen(false);
    setNewRecovery({});
  };

  const handleAuditSearch = async () => {
    if (!checkVehicle.vNum && !checkVehicle.eNum) return;
    setIsSearching(true);
    setSearchAiMatch(null);
    setIsLocationSent(false);

    const matchResult = await geminiService.analyzeMatching({
      engineNumber: checkVehicle.eNum,
      chassisNumber: checkVehicle.vNum 
    }, complaints);

    const strictStolen = complaints.find(c => 
      (checkVehicle.vNum && c.vehicleNumber === checkVehicle.vNum) || 
      (checkVehicle.eNum && c.engineNumber === checkVehicle.eNum)
    );

    if (matchResult.hasMatch || strictStolen) {
      setCheckResult('STOLEN');
      setSearchAiMatch({
        confidence: matchResult.confidence || 0.95,
        reasoning: matchResult.reasoning || "Direct correlation with active police records.",
        matchId: matchResult.matchId || strictStolen?.id
      });
    } else {
      setCheckResult('CLEAN');
    }
    setIsSearching(false);
  };

  const updateComplaintStatus = (id: string, nextStatus: ComplaintStatus) => {
    if (nextStatus === 'Verified') {
      const removed = complaints.find(c => c.id === id);
      setComplaints(prev => prev.filter(c => c.id !== id));
      setNotifications([`CASE RESOLVED: Asset ${removed?.vehicleNumber} verified and restored. Purging active record.`, ...notifications]);
      alert(`Success: Case for ${removed?.vehicleNumber} is officially closed and archived.`);
    } else {
      setComplaints(prev => prev.map(c => c.id === id ? { ...c, status: nextStatus } : c));
    }
  };

  return (
    <div className="min-h-screen pb-24 lg:pb-0 transition-all duration-700 ease-in-out">
      {showScanner && <CameraScanner onScan={(data) => {
         if(isComplaintFormOpen) setNewComplaint(prev => ({...prev, ...data}));
         else if(isRecoveryFormOpen) setNewRecovery(prev => ({...prev, ...data}));
         else setCheckVehicle({vNum: data.vehicleNumber || '', eNum: data.engineNumber || ''});
         setShowScanner(false);
      }} onClose={() => setShowScanner(false)} />}

      {/* Modern High-Fidelity Sidebar */}
      <aside className={`fixed left-0 top-0 h-full w-24 xl:w-72 hidden lg:flex flex-col bg-white border-r border-slate-200 z-50 transition-all duration-500 ${user?.role === 'Police' ? 'bg-slate-900 border-slate-800 text-white' : 'text-slate-900'}`}>
        <div className="p-8 flex items-center gap-4">
          <div className="p-2.5 bg-violet-600 rounded-2xl text-white shadow-xl shadow-violet-200"><Shield size={28} /></div>
          <h1 className="text-xl font-black tracking-tighter xl:block hidden">Vigilant<span className="text-violet-500">Core</span></h1>
        </div>

        <nav className="flex-1 px-6 space-y-4 mt-8">
          <SidebarLink icon={Zap} label="Overview" active={view === 'Home'} onClick={() => setView('Home')} policeMode={user?.role === 'Police'} />
          <SidebarLink icon={Search} label="Buyer Shield" active={view === 'Checker'} onClick={() => setView('Checker')} policeMode={user?.role === 'Police'} />
          {user?.role === 'Police' && (
            <>
              <SidebarLink icon={LayoutDashboard} label="Command Ops" active={view === 'Dashboard'} onClick={() => setView('Dashboard')} policeMode={user?.role === 'Police'} />
              <SidebarLink icon={ClipboardList} label="Active Cases" active={view === 'Cases'} onClick={() => setView('Cases')} policeMode={user?.role === 'Police'} />
              <SidebarLink icon={MapIcon} label="Tactical Map" active={view === 'Heatmap'} onClick={() => setView('Heatmap')} policeMode={user?.role === 'Police'} />
            </>
          )}
          <SidebarLink icon={Database} label="Central DB" active={view === 'Database'} onClick={() => setView('Database')} policeMode={user?.role === 'Police'} />
        </nav>

        <div className="p-6 border-t border-slate-100 dark:border-slate-800">
          {user ? (
            <div className="flex items-center gap-4 p-4 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 xl:justify-start justify-center">
              <div className="w-10 h-10 rounded-xl bg-violet-500 flex items-center justify-center text-white font-black"><UserIcon size={20} /></div>
              <div className="hidden xl:block">
                <p className="text-sm font-bold truncate max-w-[120px]">{user.name}</p>
                <p className="text-[10px] uppercase font-black tracking-widest text-violet-500">{user.role}</p>
              </div>
              <button onClick={() => setUser(null)} className="ml-auto p-2 text-slate-400 hover:text-red-500 xl:block hidden transition-colors"><LogOut size={18} /></button>
            </div>
          ) : (
            <button onClick={() => setShowLogin(true)} className="w-full py-4 bg-violet-600 text-white rounded-[2rem] font-black text-sm shadow-xl shadow-violet-200 xl:block hidden hover:bg-violet-700 transition-all">Authorize Portal</button>
          )}
        </div>
      </aside>

      <main className="lg:ml-24 xl:ml-72 transition-all duration-500 min-h-screen">
        <header className="sticky top-0 z-40 p-6 flex items-center justify-between lg:justify-end gap-6 bg-slate-50/80 dark:bg-slate-950/80 backdrop-blur-xl">
           <div className="lg:hidden p-2.5 bg-violet-600 rounded-xl text-white shadow-lg"><Shield size={24} /></div>
           <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-black text-slate-400">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> NETWORK SECURE
              </div>
              {user && <button onClick={() => setNotifications([])} className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-violet-500 relative transition-all">
                <Bell size={20} />
                {notifications.length > 0 && <div className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />}
              </button>}
           </div>
        </header>

        <div className="max-w-[1440px] mx-auto p-6 md:p-12 space-y-12">
          {view === 'Home' && (
            <div className="space-y-16 animate-in fade-in duration-1000 slide-in-from-bottom-4">
               <div className="relative group rounded-[4rem] overflow-hidden bg-slate-900 text-white p-12 lg:p-24 shadow-2xl map-shadow">
                  <div className="absolute inset-0 opacity-20 overflow-hidden pointer-events-none">
                    <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-violet-500 rounded-full blur-[120px]" />
                    <div className="absolute bottom-[-20%] left-[-10%] w-[400px] h-[400px] bg-amber-500 rounded-full blur-[100px]" />
                  </div>
                  <div className="relative z-10 space-y-8 max-w-3xl">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 rounded-full border border-white/20 text-xs font-black uppercase tracking-widest text-violet-300">
                      <Zap size={14} className="animate-pulse" /> Precision Intelligence Hub
                    </div>
                    <h2 className="text-6xl lg:text-8xl font-black leading-[1.05] tracking-tight">Zero Tolerance <span className="text-violet-400 italic">Vehicle Theft.</span></h2>
                    <p className="text-xl text-slate-300 leading-relaxed font-medium">Empowering citizens and authorities with AI cross-matching, real-time spatial analytics, and instant buyer protection registers.</p>
                    <div className="flex flex-wrap gap-6 pt-4">
                       <button onClick={() => setView('Checker')} className="px-10 py-5 bg-violet-600 rounded-[2.5rem] font-black text-lg shadow-2xl shadow-violet-600/30 hover:bg-violet-700 transition-all flex items-center gap-3">Run AI Audit <ArrowRight /></button>
                       <button onClick={() => user?.role === 'Police' ? setIsComplaintFormOpen(true) : setShowLogin(true)} className="px-10 py-5 bg-white/10 hover:bg-white/20 rounded-[2.5rem] font-black text-lg border border-white/20 transition-all backdrop-blur-sm">Register Incident</button>
                    </div>
                  </div>
               </div>

               <div className="grid lg:grid-cols-3 gap-8">
                  <GlassCard className="space-y-4 group">
                    <div className="p-4 bg-violet-500/10 rounded-3xl text-violet-500 w-fit group-hover:scale-110 transition-transform"><Fingerprint size={32} /></div>
                    <h3 className="text-2xl font-black">AI OCR Entry</h3>
                    <p className="text-slate-500 font-medium">Extract metadata instantly from images of plates and engine serials using advanced neural OCR.</p>
                  </GlassCard>
                  <GlassCard className="space-y-4 group">
                    <div className="p-4 bg-emerald-500/10 rounded-3xl text-emerald-500 w-fit group-hover:scale-110 transition-transform"><Cpu size={32} /></div>
                    <h3 className="text-2xl font-black">Instant Matching</h3>
                    <p className="text-slate-500 font-medium">Field recoveries are instantly verified against stolen logs to ensure rapid asset restoration.</p>
                  </GlassCard>
                  <GlassCard className="space-y-4 group">
                    <div className="p-4 bg-amber-500/10 rounded-3xl text-amber-500 w-fit group-hover:scale-110 transition-transform"><Target size={32} /></div>
                    <h3 className="text-2xl font-black">Precision Heatmaps</h3>
                    <p className="text-slate-500 font-medium">Spatial clusters pinpoint risk zones for tactical law enforcement intervention and citizen alerts.</p>
                  </GlassCard>
               </div>
            </div>
          )}

          {view === 'Checker' && (
            <div className="max-w-4xl mx-auto space-y-12 animate-in zoom-in-95">
               <div className="text-center space-y-6">
                 <div className="inline-flex p-6 bg-violet-600 text-white rounded-[2.5rem] shadow-2xl animate-float"><Search size={48} /></div>
                 <SectionTitle title="Buyer Shield Protocol" subtitle="Confirm the legal status of an asset before initiating a purchase." />
               </div>

               <GlassCard className="p-10 md:p-16 space-y-10">
                  <div className="grid md:grid-cols-2 gap-10">
                    <div className="space-y-3">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-2">Plate Number</label>
                      <div className="relative">
                        <input type="text" placeholder="MH01..." className="w-full p-6 rounded-[2rem] bg-slate-100 dark:bg-slate-900 border-2 border-transparent focus:border-violet-500 outline-none text-2xl font-black uppercase transition-all" value={checkVehicle.vNum} onChange={e => setCheckVehicle({...checkVehicle, vNum: e.target.value.toUpperCase()})} />
                        <button onClick={() => setShowScanner(true)} className="absolute right-4 top-1/2 -translate-y-1/2 p-4 bg-violet-600 text-white rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-all"><Camera size={24} /></button>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-2">Engine Serial</label>
                      <input type="text" placeholder="ENG..." className="w-full p-6 rounded-[2rem] bg-slate-100 dark:bg-slate-900 border-2 border-transparent focus:border-violet-500 outline-none text-2xl font-black uppercase transition-all" value={checkVehicle.eNum} onChange={e => setCheckVehicle({...checkVehicle, eNum: e.target.value.toUpperCase()})} />
                    </div>
                  </div>
                  <button onClick={handleAuditSearch} disabled={isSearching} className="w-full py-7 bg-violet-600 text-white rounded-[2.5rem] text-2xl font-black shadow-2xl flex items-center justify-center gap-4 hover:bg-violet-700 disabled:opacity-50 transition-all">
                    {isSearching ? <Loader2 className="animate-spin" /> : <Shield size={32} />} {isSearching ? "Consulting Registers..." : "Verify Registry Status"}
                  </button>

                  {checkResult === 'CLEAN' && (
                    <div className="p-10 rounded-[2.5rem] bg-emerald-500/10 border-2 border-emerald-500/20 flex items-center gap-8 animate-in slide-in-from-top-4">
                       <div className="p-5 bg-emerald-500 rounded-3xl text-white shadow-xl shadow-emerald-200"><CheckCircle size={40} /></div>
                       <div><h4 className="text-3xl font-black text-emerald-600">Verification Result: CLEAR</h4><p className="text-emerald-600/70 font-medium mt-2">No active records found matching these identifiers. Asset is considered clean in our central register.</p></div>
                    </div>
                  )}

                  {checkResult === 'STOLEN' && (
                    <div className="space-y-8 animate-in slide-in-from-top-4">
                       <div className="p-10 rounded-[2.5rem] bg-rose-500/10 border-2 border-rose-500/20 flex items-center gap-8 shadow-inner">
                          <div className="p-5 bg-rose-500 rounded-3xl text-white animate-pulse shadow-xl shadow-rose-200"><AlertTriangle size={40} /></div>
                          <div><h4 className="text-3xl font-black text-rose-600 uppercase">THEFT MATCH IDENTIFIED</h4><p className="text-rose-600/70 font-medium mt-1">Found match with FIR Register Case #{searchAiMatch?.matchId?.slice(-4)}</p></div>
                       </div>
                       <div className="p-10 rounded-[2.5rem] bg-slate-900 text-white space-y-8 shadow-2xl overflow-hidden relative">
                          <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />
                          <div className="flex items-center gap-3 relative"><LocateFixed className="text-violet-400" size={32} /> <h4 className="text-2xl font-black">Anonymous Field Alert</h4></div>
                          <p className="text-slate-400 font-medium relative">Submitting a field alert with your current GPS coordinates will instantly notify the regional response team.</p>
                          <textarea className="w-full p-6 rounded-3xl bg-white/5 border border-white/10 outline-none text-white placeholder:text-slate-600 font-bold min-h-[120px] focus:bg-white/10 transition-all relative" placeholder="Describe current surroundings or seller details..." value={buyerComplaint} onChange={e => setBuyerComplaint(e.target.value)} />
                          {!isLocationSent ? (
                            <button onClick={() => { setIsLocationSent(true); setNotifications([`CITIZEN TIP: Flagged asset ${checkVehicle.vNum} sighted!`, ...notifications]) }} className="w-full py-6 bg-rose-600 rounded-[2rem] font-black text-xl flex items-center justify-center gap-4 hover:bg-rose-700 transition-all relative">Transmit GPS Alert <Send size={24} /></button>
                          ) : (
                            <div className="py-6 bg-emerald-500 rounded-[2rem] font-black text-xl flex items-center justify-center gap-4 relative">Alert Transmitted to HQ <CheckCircle size={24} /></div>
                          )}
                       </div>
                    </div>
                  )}
               </GlassCard>
            </div>
          )}

          {view === 'Dashboard' && user?.role === 'Police' && (
            <div className="space-y-12 animate-in fade-in">
               <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                  <SectionTitle title="Strategic Intelligence" subtitle="Law Enforcement centralized command matrix for SVMS." icon={Terminal} />
                  <div className="flex gap-4">
                    <button onClick={() => setIsComplaintFormOpen(true)} className="px-8 py-4 bg-violet-600 text-white rounded-[2rem] font-black text-sm flex items-center gap-3 hover:bg-violet-700 transition-all shadow-lg shadow-violet-200 dark:shadow-none"><Plus size={18} /> New FIR</button>
                    <button onClick={() => setIsRecoveryFormOpen(true)} className="px-8 py-4 bg-emerald-600 text-white rounded-[2rem] font-black text-sm flex items-center gap-3 hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 dark:shadow-none"><Maximize size={18} /> Log Recovery</button>
                  </div>
               </div>
               <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
                  <StatCard icon={FileText} label="Total FIRs" value={stats.totalComplaints} color="indigo" />
                  <StatCard icon={CheckCircle} label="Archived Cases" value={stats.recoveredVehicles} color="emerald" />
                  <StatCard icon={Hourglass} label="Open Review" value={stats.pendingCases} color="amber" pulse />
                  <StatCard icon={Activity} label="Active Ops" value={stats.investigationCases} color="blue" />
               </div>
               <div className="grid xl:grid-cols-3 gap-8">
                  <GlassCard className="xl:col-span-2 space-y-8">
                    <h3 className="text-2xl font-black flex items-center gap-3"><Bell size={24} className="text-violet-500" /> Tactical Feed</h3>
                    <div className="space-y-4 max-h-[500px] overflow-y-auto pr-4 scrollbar-hide">
                      {notifications.map((n, i) => (
                        <div key={i} className={`p-6 rounded-[2rem] border-l-4 transition-all hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                          n.includes('MATCH') || n.includes('ARCHIVE') ? 'bg-emerald-500/5 border-emerald-500 text-emerald-600 dark:text-emerald-400' : 
                          n.includes('CITIZEN') ? 'bg-rose-500/5 border-rose-500 text-rose-600 dark:text-rose-400' : 'bg-slate-100 dark:bg-slate-800/50 border-slate-300 dark:border-slate-700 text-slate-500'
                        }`}><p className="text-sm font-bold leading-relaxed">{n}</p></div>
                      ))}
                    </div>
                  </GlassCard>
                  <div className="bg-violet-600 rounded-[3rem] p-10 text-white shadow-2xl flex flex-col justify-between">
                     <div className="space-y-6">
                        <div className="p-4 bg-white/10 rounded-3xl w-fit"><BrainCircuit size={32} /></div>
                        <h3 className="text-3xl font-black leading-tight">AI Command Insights</h3>
                        <p className="text-violet-100/80 font-medium italic">"Active cross-match algorithms identified 100% of recovery events. Automated record purging active to prevent database bloat."</p>
                     </div>
                     <div className="pt-8 border-t border-white/10"><p className="text-[10px] font-black uppercase tracking-widest opacity-60 text-right">System: Nominal</p></div>
                  </div>
               </div>
            </div>
          )}

          {view === 'Cases' && user?.role === 'Police' && (
            <div className="space-y-12 animate-in fade-in">
               <SectionTitle title="Open FIR Registry" subtitle="Verified stolen vehicle records currently in circulation." icon={ClipboardList} />
               <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
                  {complaints.map(c => (
                    <GlassCard key={c.id} className="p-0 overflow-hidden group hover:shadow-2xl transition-all">
                       <div className="h-56 relative overflow-hidden">
                          <img src={c.photoUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="Vehicle" />
                          <div className="absolute top-4 right-4"><StatusBadge status={c.status} onClick={() => {
                            const sequence: ComplaintStatus[] = ['Pending', 'Under Investigation', 'Vehicle Found', 'Verified'];
                            updateComplaintStatus(c.id, sequence[(sequence.indexOf(c.status) + 1) % sequence.length]);
                          }} /></div>
                       </div>
                       <div className="p-8 space-y-6">
                          <div className="flex justify-between items-start">
                             <div><h4 className="text-2xl font-black">{c.vehicleNumber}</h4><p className="text-slate-500 font-bold">{c.brand} • {c.color}</p></div>
                             <div className="p-3 bg-violet-50 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 rounded-xl shadow-sm">{c.type === 'Bike' ? <Bike size={20} /> : <Car size={20} />}</div>
                          </div>
                          <div className="grid grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-800 pt-6">
                             <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Engine ID</p><p className="text-xs font-bold font-mono tracking-tighter">{c.engineNumber || 'NOT LOGGED'}</p></div>
                             <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Theft Date</p><p className="text-xs font-bold">{c.dateOfTheft}</p></div>
                          </div>
                          <button onClick={() => { if(confirm("Discard active record?")) setComplaints(prev => prev.filter(x => x.id !== c.id)) }} className="w-full py-4 bg-rose-500/10 text-rose-500 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all shadow-sm">Purge Record</button>
                       </div>
                    </GlassCard>
                  ))}
               </div>
            </div>
          )}

          {view === 'Heatmap' && user?.role === 'Police' && (
            <div className="space-y-12 animate-in fade-in">
               <SectionTitle title="Tactical Spatial Intel" subtitle="Visualizing incident clusters and recovery hotspots." icon={MapIcon} />
               <div className="grid lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 h-[750px] rounded-[3.5rem] overflow-hidden shadow-2xl bg-slate-900 border-4 border-white dark:border-slate-800 map-shadow">
                    <MapContainer center={[19.1, 72.88]} zoom={11} className="h-full w-full">
                      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" className="dark-tile-layer" />
                      <MapMarkers complaints={complaints} recovered={recovered} />
                    </MapContainer>
                    <style>{`.dark-tile-layer { filter: invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%); }`}</style>
                  </div>
                  <div className="space-y-8">
                    <GlassCard className="bg-gradient-to-br from-violet-600 to-indigo-700 text-white space-y-6 shadow-2xl relative overflow-hidden">
                       <div className="absolute bottom-[-10%] right-[-10%] opacity-20"><MapIcon size={120} /></div>
                       <div className="flex items-center gap-4 relative"><Cpu size={28} /> <h4 className="text-2xl font-black">Spatial Analytics</h4></div>
                       {isAiLoading ? <div className="py-20 flex flex-col items-center gap-4"><Loader2 className="animate-spin" size={40} /><p className="text-xs font-black uppercase tracking-widest opacity-60">Synthesizing Hotzones...</p></div> : <p className="text-sm font-medium leading-relaxed opacity-90 relative">{aiInsights || "High density clusters identified in commercial hubs. Suggesting tactical night sweeps."}</p>}
                    </GlassCard>
                    <GlassCard className="space-y-4">
                       <h4 className="text-lg font-black uppercase tracking-widest text-slate-400">Legend</h4>
                       <div className="space-y-3">
                          <div className="flex items-center gap-3"><div className="w-4 h-4 rounded-full bg-rose-500 shadow-lg shadow-rose-200" /> <span className="font-bold text-sm">Stolen Hotspot</span></div>
                          <div className="flex items-center gap-3"><div className="w-4 h-4 rounded-full bg-emerald-500 shadow-lg shadow-emerald-200" /> <span className="font-bold text-sm">Recovery Site</span></div>
                          <div className="flex items-center gap-3"><div className="w-4 h-4 rounded-full bg-amber-500 shadow-lg shadow-amber-200" /> <span className="font-bold text-sm">Moderate Density</span></div>
                       </div>
                    </GlassCard>
                  </div>
               </div>
            </div>
          )}
        </div>
      </main>

      {/* Auth UI */}
      {showLogin && (
        <div className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-2xl flex items-center justify-center p-4">
           <div className="bg-white text-slate-900 rounded-[3rem] w-full max-w-md p-12 shadow-2xl relative animate-in zoom-in-95">
              <div className="absolute top-0 left-0 w-full h-2 bg-violet-600" />
              <div className="mb-10 text-center">
                 <div className="w-20 h-20 bg-violet-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-6 text-violet-600 shadow-xl shadow-violet-100 pulse-gold"><ShieldAlert size={40} /></div>
                 <h3 className="text-4xl font-black tracking-tight">Security Entry</h3>
                 <p className="text-slate-400 font-bold mt-2">Initialize encrypted session</p>
              </div>
              <div className="flex p-2 bg-slate-100 rounded-[2rem] mb-10">
                <button onClick={() => setLoginMode('Citizen')} className={`flex-1 py-4 rounded-[1.5rem] text-sm font-black transition-all ${loginMode === 'Citizen' ? 'bg-white shadow-sm text-violet-600' : 'text-slate-400'}`}>Citizen</button>
                <button onClick={() => setLoginMode('Police')} className={`flex-1 py-4 rounded-[1.5rem] text-sm font-black transition-all ${loginMode === 'Police' ? 'bg-white shadow-sm text-violet-600' : 'text-slate-400'}`}>Authority</button>
              </div>
              <div className="space-y-6">
                {loginMode === 'Police' && (
                  <div className="space-y-4">
                    <input type="text" placeholder="Authority ID" className="w-full p-6 bg-slate-50 border-2 border-transparent focus:border-violet-500 rounded-[1.8rem] font-bold outline-none transition-all" value={credentials.id} onChange={e => setCredentials({...credentials, id: e.target.value})} />
                    <input type="password" placeholder="Matrix Key" className="w-full p-6 bg-slate-50 border-2 border-transparent focus:border-violet-500 rounded-[1.8rem] font-bold outline-none transition-all" value={credentials.password} onChange={e => setCredentials({...credentials, password: e.target.value})} />
                  </div>
                )}
                <button onClick={handleLogin} className="w-full py-6 bg-slate-900 text-white rounded-[2rem] font-black text-xl shadow-2xl hover:bg-slate-800 transition-all flex items-center justify-center gap-3">Initialize Portal <ArrowRight /></button>
              </div>
              <button onClick={() => setShowLogin(false)} className="mt-8 w-full text-center text-slate-400 font-bold text-sm hover:text-violet-600 transition-colors">Abort Authorization</button>
           </div>
        </div>
      )}

      {/* Incident Registration Form */}
      {isComplaintFormOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-xl flex items-center justify-center p-4">
           <GlassCard className="bg-white text-slate-900 w-full max-w-5xl p-12 overflow-y-auto max-h-[90vh] shadow-[0_30px_100px_rgba(0,0,0,0.4)] animate-in slide-in-from-bottom-10 border-0">
              <div className="flex justify-between items-center mb-12">
                 <div><h3 className="text-4xl font-black tracking-tight">Lodge Incident Report</h3><p className="text-slate-400 font-bold">Filing official stolen asset claim</p></div>
                 <button onClick={() => setIsComplaintFormOpen(false)} className="p-4 bg-slate-100 rounded-3xl hover:bg-rose-50 hover:text-rose-500 transition-all"><X size={24} /></button>
              </div>
              <div className="grid lg:grid-cols-2 gap-12">
                 <div className="space-y-8">
                   <div className="space-y-6">
                      <div className="space-y-2"><label className="text-[10px] font-black uppercase text-slate-400 px-1">Registration Plate</label><input type="text" placeholder="MH..." className="w-full p-5 bg-slate-50 rounded-3xl font-bold uppercase outline-none focus:bg-white border-2 border-transparent focus:border-violet-500 transition-all" value={newComplaint.vehicleNumber || ''} onChange={e => setNewComplaint({...newComplaint, vehicleNumber: e.target.value.toUpperCase()})} /></div>
                      <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2"><label className="text-[10px] font-black uppercase text-slate-400 px-1">Engine Serial</label><input type="text" placeholder="ENG..." className="w-full p-5 bg-slate-50 rounded-3xl font-bold uppercase outline-none focus:bg-white border-2 border-transparent focus:border-violet-500 transition-all" value={newComplaint.engineNumber || ''} onChange={e => setNewComplaint({...newComplaint, engineNumber: e.target.value.toUpperCase()})} /></div>
                        <div className="space-y-2"><label className="text-[10px] font-black uppercase text-slate-400 px-1">Asset Type</label><select className="w-full p-5 bg-slate-50 rounded-3xl font-bold outline-none border-2 border-transparent focus:border-violet-500" value={newComplaint.type} onChange={e => setNewComplaint({...newComplaint, type: e.target.value as any})}><option value="Bike">Bike</option><option value="Car">Car</option><option value="Auto">Auto Rickshaw</option><option value="Truck">Truck</option></select></div>
                      </div>
                      <div className="space-y-2"><label className="text-[10px] font-black uppercase text-slate-400 px-1">Brand / Model</label><input type="text" placeholder="Maruti, Royal Enfield..." className="w-full p-5 bg-slate-50 rounded-3xl font-bold outline-none focus:bg-white border-2 border-transparent focus:border-violet-500 transition-all" value={newComplaint.brand || ''} onChange={e => setNewComplaint({...newComplaint, brand: e.target.value})} /></div>
                   </div>
                   <LocationPicker position={pickerPos} onPositionChange={setPickerPos} />
                 </div>
                 <div className="space-y-8">
                    <SmartMediaUpload label="Primary Evidence (Photo)" onCapture={url => setNewComplaint({...newComplaint, photoUrl: url})} currentUrl={newComplaint.photoUrl} />
                    <div className="p-8 bg-violet-50 rounded-[2.5rem] border border-violet-100 flex items-start gap-4">
                       <Info className="text-violet-500 shrink-0 mt-1" size={20} />
                       <p className="text-xs font-bold text-violet-600/80 leading-relaxed italic">AI matching works best with high-resolution photos of registration plates and chassis stamps. PIN the map precisely for rapid recovery response.</p>
                    </div>
                 </div>
              </div>
              <button onClick={addComplaint} className="w-full py-7 bg-violet-600 text-white rounded-[2.5rem] font-black text-2xl mt-12 shadow-2xl shadow-violet-200 hover:bg-violet-700 hover:scale-[1.01] transition-all">Submit FIR Register</button>
           </GlassCard>
        </div>
      )}

      {/* Recovery Protocol Form */}
      {isRecoveryFormOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-xl flex items-center justify-center p-4">
           <GlassCard className="bg-white text-slate-900 w-full max-w-5xl p-12 overflow-y-auto max-h-[90vh] shadow-[0_30px_100px_rgba(0,0,0,0.4)] animate-in slide-in-from-bottom-10 border-0">
              <div className="flex justify-between items-center mb-12">
                 <div><h3 className="text-4xl font-black text-emerald-600">Recovery Field Log</h3><p className="text-slate-400 font-bold">Initializing AI cross-match protocol</p></div>
                 <button onClick={() => setIsRecoveryFormOpen(false)} className="p-4 bg-slate-100 rounded-3xl hover:bg-rose-50 hover:text-rose-500 transition-all"><X size={24} /></button>
              </div>
              <div className="grid lg:grid-cols-2 gap-12">
                 <div className="space-y-8">
                   <div className="space-y-6">
                      <div className="space-y-1"><label className="text-[10px] font-black uppercase text-slate-400 px-1">Serial Metadata (Engine/Chassis)</label><input type="text" placeholder="Scan or Type Serial..." className="w-full p-5 bg-slate-50 rounded-3xl font-bold uppercase outline-none focus:bg-white border-2 border-transparent focus:border-emerald-500 transition-all" value={newRecovery.engineNumber || ''} onChange={e => setNewRecovery({...newRecovery, engineNumber: e.target.value.toUpperCase()})} /></div>
                      <div className="space-y-1"><label className="text-[10px] font-black uppercase text-slate-400 px-1">Area Context</label><input type="text" placeholder="Place Description..." className="w-full p-5 bg-slate-50 rounded-3xl font-bold outline-none focus:bg-white border-2 border-transparent focus:border-emerald-500 transition-all" value={newRecovery.locationFound || ''} onChange={e => setNewRecovery({...newRecovery, locationFound: e.target.value})} /></div>
                   </div>
                   <LocationPicker position={pickerPos} onPositionChange={setPickerPos} />
                 </div>
                 <div className="space-y-8">
                    <SmartMediaUpload icon={Maximize} label="Field Documentation" onCapture={url => setNewRecovery({...newRecovery, photoUrl: url})} currentUrl={newRecovery.photoUrl} />
                 </div>
              </div>
              <button onClick={addRecovery} className="w-full py-7 bg-emerald-600 text-white rounded-[2.5rem] font-black text-2xl mt-12 shadow-2xl shadow-emerald-200 flex items-center justify-center gap-4 hover:bg-emerald-700 transition-all">
                {isAiLoading ? <Loader2 className="animate-spin" size={28} /> : <Cpu size={28} />} {isAiLoading ? "Consulting AI..." : "Execute Match Verification"}
              </button>
           </GlassCard>
        </div>
      )}

      {/* Mobile Nav Bar */}
      <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[90%] sm:w-[420px] h-20 bg-white/90 dark:bg-slate-900/90 backdrop-blur-3xl rounded-[2.5rem] border border-slate-200 dark:border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.3)] flex items-center justify-around px-8 lg:hidden z-[60]">
        <MobileNavLink icon={Zap} active={view === 'Home'} onClick={() => setView('Home')} />
        <MobileNavLink icon={Search} active={view === 'Checker'} onClick={() => setView('Checker')} />
        {user?.role === 'Police' && <MobileNavLink icon={LayoutDashboard} active={view === 'Dashboard'} onClick={() => setView('Dashboard')} />}
        <MobileNavLink icon={UserIcon} active={false} onClick={() => user ? setUser(null) : setShowLogin(true)} />
      </nav>
    </div>
  );
}

// --- Subcomponents ---

const SidebarLink = ({ icon: Icon, label, active, onClick, policeMode }: { icon: any, label: string, active: boolean, onClick: () => void, policeMode: boolean }) => (
  <button onClick={onClick} className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all group ${active ? 'bg-violet-600 text-white shadow-xl shadow-violet-600/30' : `text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 ${policeMode ? 'hover:text-white' : 'hover:text-violet-600'}`}`}>
    <Icon size={24} className={`${active ? 'scale-110' : 'group-hover:scale-110'} transition-transform`} />
    <span className="xl:block hidden font-black text-sm tracking-tight">{label}</span>
  </button>
);

const MobileNavLink = ({ icon: Icon, active, onClick }: { icon: any, active: boolean, onClick: () => void }) => (
  <button onClick={onClick} className={`p-4 rounded-2xl transition-all ${active ? 'bg-violet-600 text-white scale-110 shadow-xl' : 'text-slate-400 active:scale-90'}`}><Icon size={24} /></button>
);

const StatCard = ({ icon: Icon, label, value, color, pulse }: { icon: any, label: string, value: number, color: 'indigo' | 'emerald' | 'amber' | 'blue', pulse?: boolean }) => {
  const styles = { indigo: 'bg-violet-500/10 text-violet-500', emerald: 'bg-emerald-500/10 text-emerald-500', amber: 'bg-amber-500/10 text-amber-500', blue: 'bg-blue-500/10 text-blue-500' };
  return (
    <GlassCard className="flex flex-col gap-6 group"><div className={`p-4 rounded-3xl w-fit group-hover:rotate-12 transition-transform ${styles[color]}`}><Icon size={28} className={pulse ? 'animate-pulse' : ''} /></div><div><p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{label}</p><p className="text-4xl font-black">{value}</p></div></GlassCard>
  );
};

const CameraScanner = ({ onScan, onClose }: { onScan: (data: any) => void, onClose: () => void }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isScanning, setIsScanning] = useState(false);
  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(s => { if(videoRef.current) videoRef.current.srcObject = s; }).catch(() => onClose());
    return () => { (videoRef.current?.srcObject as MediaStream)?.getTracks().forEach(t => t.stop()); };
  }, []);
  const capture = async () => {
    if(!videoRef.current || !canvasRef.current || isScanning) return;
    setIsScanning(true);
    const ctx = canvasRef.current.getContext('2d');
    if(!ctx) return;
    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    ctx.drawImage(videoRef.current, 0, 0);
    const b64 = canvasRef.current.toDataURL('image/jpeg').split(',')[1];
    const data = await geminiService.extractVehicleInfoFromImage(b64);
    if(data) onScan(data); else { alert("AI Metadata Extraction Failed"); setIsScanning(false); }
  };
  return (
    <div className="fixed inset-0 z-[200] bg-slate-950 flex flex-col items-center justify-center p-6 backdrop-blur-xl">
       <div className="relative w-full max-w-lg aspect-square rounded-[3rem] overflow-hidden border-4 border-violet-500 shadow-[0_0_80px_rgba(139,92,246,0.4)]">
          <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
          <div className="absolute inset-0 pointer-events-none border-[60px] border-slate-950/70"><div className="w-full h-full border-2 border-violet-400/30 rounded-2xl relative overflow-hidden"><div className="absolute top-0 left-0 w-full h-1 bg-violet-500 animate-[scan_2s_linear_infinite]" /></div></div>
          <canvas ref={canvasRef} className="hidden" />
       </div>
       <div className="mt-12 flex flex-col items-center gap-6 w-full max-w-xs">
          <button onClick={capture} disabled={isScanning} className="w-full py-6 bg-white text-slate-950 rounded-[2rem] font-black text-xl flex items-center justify-center gap-3 shadow-2xl disabled:opacity-50 transition-all active:scale-95">{isScanning ? <Loader2 className="animate-spin" /> : <Cpu size={24} />} {isScanning ? "Processing AI Scan..." : "Capture Matrix"}</button>
          <button onClick={onClose} className="text-white/60 font-bold hover:text-white transition-colors">Abort System Scanner</button>
       </div>
       <style>{`@keyframes scan { 0% { transform: translateY(0); } 100% { transform: translateY(450px); } }`}</style>
    </div>
  );
};

const StatusBadge = ({ status, onClick }: { status: ComplaintStatus | string, onClick?: () => void }) => {
  const themes: Record<string, string> = {
    'Pending': 'bg-amber-500/10 text-amber-600 border-amber-500/20',
    'Under Investigation': 'bg-blue-500/10 text-blue-600 border-blue-500/20',
    'Vehicle Found': 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    'Verified': 'bg-violet-500/10 text-violet-600 border-violet-500/20',
    'Withdrawn': 'bg-slate-500/10 text-slate-600 border-slate-500/20'
  };
  return (
    <button onClick={onClick} disabled={!onClick} className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border flex items-center gap-2 transition-all ${themes[status]} ${onClick ? 'hover:scale-105 active:scale-95' : ''}`}>
      <div className={`w-1.5 h-1.5 rounded-full ${themes[status]?.split(' ')[1].replace('text-', 'bg-')}`} /> {status} {onClick && <ChevronDown size={12} />}
    </button>
  );
};

function MapMarkers({ complaints, recovered }: { complaints: Complaint[], recovered: RecoveredVehicle[] }) {
  const map = useMap();
  const [zoom, setZoom] = useState(map.getZoom());
  useEffect(() => {
    const l = () => setZoom(map.getZoom());
    map.on('zoomend', l);
    return () => { map.off('zoomend', l); };
  }, [map]);
  
  const clusters = (items: any[]) => {
    const grid = 0.05 / Math.pow(1.8, zoom - 10);
    const c: any[] = [];
    items.forEach(it => {
      const lat = it.latitude || 19.07, lng = it.longitude || 72.88;
      let cluster = c.find(x => Math.abs(x.center[0] - lat) < grid && Math.abs(x.center[1] - lng) < grid);
      if(cluster) cluster.items.push(it); else c.push({ id: Math.random().toString(), center: [lat, lng], items: [it] });
    });
    return c;
  };

  return (
    <>
      {clusters(complaints).map(c => <Marker key={c.id} position={c.center} icon={createClusterIcon(c.items.length, 'stolen')}><Popup><div className="p-3 bg-slate-900 text-white rounded-xl"><p className="font-black text-rose-500 mb-1">{c.items.length} ACTIVE THEFT(S)</p>{c.items.slice(0, 3).map((v:any, i:number) => <p key={i} className="text-[10px] font-bold opacity-70">{v.vehicleNumber} • {v.brand}</p>)}</div></Popup></Marker>)}
      {clusters(recovered).map(c => <Marker key={c.id} position={c.center} icon={createClusterIcon(c.items.length, 'recovered')}><Popup><div className="p-3 bg-slate-900 text-white rounded-xl"><p className="font-black text-emerald-500">{c.items.length} RECOVERY SITE(S)</p></div></Popup></Marker>)}
    </>
  );
}

function createClusterIcon(count: number, type: 'stolen' | 'recovered') {
  const color = type === 'stolen' ? (count > 5 ? '#f43f5e' : '#f59e0b') : '#10b981';
  const size = count > 10 ? 48 : (count > 3 ? 40 : 32);
  return L.divIcon({ className: 'custom-icon', html: `<div style="background: ${color}; width: ${size}px; height: ${size}px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: ${size/3}px; color: white; border: 3px solid rgba(255,255,255,0.6); font-weight: 900; box-shadow: 0 0 25px ${color}66;">${count}</div>`, iconSize: [size, size], iconAnchor: [size/2, size/2] });
}
