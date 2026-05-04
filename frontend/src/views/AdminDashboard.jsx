import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  MapPin, 
  Truck, 
  Users, 
  Package, 
  BookOpen, 
  Bell, 
  LogOut, 
  ShieldAlert, 
  Plus, 
  Search, 
  Map as MapIcon,
  ChevronLeft
} from 'lucide-react';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';

const AdminDashboard = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({ offices: 0, users: 0, notifications: 0 });
  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [offices, setOffices] = useState([]);
  const [categories, setCategories] = useState([]);
   const [categoryForm, setCategoryForm] = useState({ name: '', description: '' });
   const [notifications, setNotifications] = useState([]);
   
   // Office Form State
   const [officeForm, setOfficeForm] = useState({
     name: '',
     code: '',
     address: '',
     province_id: '',
     district_id: '',
     lat: 30.0444,
     lng: 31.2357
   });

  const fetchCategories = async () => {
    const res = await axios.get('http://localhost:5000/api/categories');
    setCategories(res.data);
  };

  useEffect(() => {
    fetchStats();
    fetchProvinces();
    fetchOffices();
    fetchNotifications();
    fetchCategories();
  }, []);

  const fetchStats = async () => {
    // In a real app, these would be API calls
    setStats({ offices: 12, users: 5, notifications: 3 });
  };

  const fetchProvinces = async () => {
    const res = await axios.get('http://localhost:5000/api/provinces');
    setProvinces(res.data);
  };

  const fetchDistricts = async (provinceId) => {
    const res = await axios.get(`http://localhost:5000/api/districts/${provinceId}`);
    setDistricts(res.data);
  };

  const fetchOffices = async () => {
    const res = await axios.get('http://localhost:5000/api/offices');
    setOffices(res.data);
  };

  const fetchNotifications = async () => {
    const res = await axios.get('http://localhost:5000/api/notifications', {
      headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('user')).token}` }
    });
    setNotifications(res.data);
  };

  const handleProvinceChange = (e) => {
    const id = e.target.value;
    setOfficeForm({ ...officeForm, province_id: id, district_id: '' });
    if (id) fetchDistricts(id);
  };

  const handleGeocode = async () => {
    if (!officeForm.address) return;
    try {
      const res = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(officeForm.address)}`);
      if (res.data && res.data[0]) {
        const { lat, lon } = res.data[0];
        setOfficeForm({ ...officeForm, lat: parseFloat(lat), lng: parseFloat(lon) });
      }
    } catch (err) {
      console.error('Geocoding error:', err);
    }
  };

  const LocationMarker = () => {
    useMapEvents({
      click(e) {
        setOfficeForm({ ...officeForm, lat: e.latlng.lat, lng: e.latlng.lng });
      },
    });
    return (
      <Marker position={[officeForm.lat, officeForm.lng]}>
        <Popup>موقع المكتب الجديد</Popup>
      </Marker>
    );
  };

  const handleAddOffice = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/offices', officeForm, {
        headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('user')).token}` }
      });
      alert('تم إضافة المكتب بنجاح');
      fetchOffices();
      setOfficeForm({ ...officeForm, name: '', code: '', address: '' });
    } catch (err) {
      alert('خطأ في إضافة المكتب');
    }
  };

  return (
    <div className="flex h-screen bg-admin-bg text-white font-sans overflow-hidden rtl">
      {/* Sidebar */}
      <aside className="w-64 bg-admin-sidebar border-l border-slate-800 p-6 flex flex-col space-y-8 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-admin-primary rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20">
            <ShieldAlert size={24} />
          </div>
          <span className="text-xl font-bold tracking-tight">لوحة الإدارة</span>
        </div>

        <nav className="flex-grow space-y-2">
          <NavItem active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<LayoutDashboard size={20} />} label="الرئيسية" />
          <NavItem active={activeTab === 'offices'} onClick={() => setActiveTab('offices')} icon={<MapPin size={20} />} label="إدارة المكاتب" />
          <NavItem active={activeTab === 'shipments'} onClick={() => setActiveTab('shipments')} icon={<Truck size={20} />} label="أنواع الشحن" />
          <NavItem active={activeTab === 'categories'} onClick={() => setActiveTab('categories')} icon={<Package size={20} />} label="الفئات" />
          <NavItem active={activeTab === 'training'} onClick={() => setActiveTab('training')} icon={<BookOpen size={20} />} label="التدريب" />
          <NavItem active={activeTab === 'notifications'} onClick={() => setActiveTab('notifications')} icon={<Bell size={20} />} label="التنبيهات" />
          <NavItem active={activeTab === 'users'} onClick={() => setActiveTab('users')} icon={<Users size={20} />} label="المستخدمين" />
        </nav>

        <button 
          onClick={onLogout}
          className="flex items-center gap-3 p-3 rounded-xl hover:bg-red-500/10 text-red-400 transition-all border border-transparent hover:border-red-500/20"
        >
          <LogOut size={20} />
          <span className="font-medium">تسجيل الخروج</span>
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-grow p-8 overflow-y-auto">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold">مرحباً بك، الأدمن</h1>
            <p className="text-slate-400 mt-1">إليك ملخص أداء النظام اليوم</p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="bg-slate-800/50 p-3 rounded-2xl border border-slate-700 flex items-center gap-3 text-sm">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              نظام الأمان نشط
            </div>
            <div className="w-12 h-12 bg-admin-primary rounded-2xl flex items-center justify-center font-bold text-xl shadow-lg">
              A
            </div>
          </div>
        </header>

        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatCard title="إجمالي المكاتب" value={stats.offices} icon={<MapPin className="text-purple-400" />} />
              <StatCard title="المستخدمين" value={stats.users} icon={<Users className="text-blue-400" />} />
              <StatCard title="تنبيهات نشطة" value={stats.notifications} icon={<Bell className="text-yellow-400" />} />
            </div>

            {/* Map Preview */}
            <div className="bg-slate-900/50 p-6 rounded-[2rem] border border-slate-800 h-[450px] relative overflow-hidden shadow-xl">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <MapIcon size={20} className="text-admin-primary" />
                خريطة المكاتب والانتشار
              </h3>
              <div className="h-full rounded-2xl overflow-hidden border border-slate-700">
                <MapContainer center={[30.0444, 31.2357]} zoom={6} style={{ height: '100%', width: '100%' }}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  {offices.map(office => (
                    <Marker key={office.id} position={[office.lat, office.lng]}>
                      <Popup>
                        <div className="text-slate-900 font-sans p-1">
                          <p className="font-bold">{office.name}</p>
                          <p className="text-xs">{office.address}</p>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'offices' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in slide-in-from-bottom-4 duration-500">
            {/* Add Office Form */}
            <div className="bg-slate-900/50 p-8 rounded-[2rem] border border-slate-800 space-y-6">
              <h3 className="text-2xl font-bold flex items-center gap-3">
                <Plus className="text-admin-primary" />
                إضافة مكتب جديد
              </h3>
              
              <form onSubmit={handleAddOffice} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm text-slate-400 pr-2">المحافظة</label>
                    <select 
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 outline-none focus:border-admin-primary transition-all appearance-none"
                      onChange={handleProvinceChange}
                      required
                    >
                      <option value="">اختر المحافظة</option>
                      {provinces.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-slate-400 pr-2">المركز / القسم</label>
                    <select 
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 outline-none focus:border-admin-primary transition-all appearance-none"
                      value={officeForm.district_id}
                      onChange={(e) => setOfficeForm({ ...officeForm, district_id: e.target.value })}
                      disabled={!officeForm.province_id}
                      required
                    >
                      <option value="">اختر المركز</option>
                      {districts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm text-slate-400 pr-2">اسم المكتب</label>
                    <input 
                      type="text" 
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 outline-none focus:border-admin-primary"
                      value={officeForm.name}
                      onChange={(e) => setOfficeForm({ ...officeForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-slate-400 pr-2">كود المكتب</label>
                    <input 
                      type="text" 
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 outline-none focus:border-admin-primary"
                      value={officeForm.code}
                      onChange={(e) => setOfficeForm({ ...officeForm, code: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm text-slate-400 pr-2">العنوان</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      className="flex-grow bg-slate-800 border border-slate-700 rounded-xl p-3 outline-none focus:border-admin-primary"
                      value={officeForm.address}
                      onChange={(e) => setOfficeForm({ ...officeForm, address: e.target.value })}
                      required
                    />
                    <button 
                      type="button"
                      onClick={handleGeocode}
                      className="bg-slate-700 p-3 rounded-xl hover:bg-slate-600 transition-all"
                      title="تحديد الموقع من العنوان"
                    >
                      <MapIcon size={20} />
                    </button>
                  </div>
                </div>

                <div className="h-64 rounded-2xl overflow-hidden border border-slate-700 mt-4">
                  <MapContainer center={[30.0444, 31.2357]} zoom={6} style={{ height: '100%', width: '100%' }}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <LocationMarker />
                  </MapContainer>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-admin-primary hover:bg-admin-primary/90 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-purple-500/20 mt-4"
                >
                  حفظ المكتب في قاعدة البيانات
                </button>
              </form>
            </div>

            {/* Office List */}
            <div className="bg-slate-900/50 p-8 rounded-[2rem] border border-slate-800 overflow-hidden flex flex-col">
              <h3 className="text-2xl font-bold mb-6">المكاتب المسجلة</h3>
              <div className="flex-grow overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                {offices.map(office => (
                  <div key={office.id} className="p-5 bg-slate-800/40 rounded-2xl border border-slate-700/50 flex items-center justify-between hover:border-admin-primary/50 transition-all group">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center text-admin-primary">
                        <MapPin size={24} />
                      </div>
                      <div>
                        <p className="font-bold text-lg">{office.name}</p>
                        <p className="text-xs text-slate-500">{office.province_name} - {office.district_name}</p>
                      </div>
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-mono text-admin-primary">{office.code}</p>
                      <button className="text-slate-500 hover:text-white mt-2 transition-all">
                        <ChevronLeft size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        {activeTab === 'categories' && (
          <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-3xl font-bold">إدارة الفئات (VIP / عادي / مكيف)</h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1 bg-slate-900/50 p-8 rounded-[2rem] border border-slate-800 space-y-6">
                <h3 className="text-xl font-bold">إضافة فئة جديدة</h3>
                <div className="space-y-4">
                  <input type="text" placeholder="اسم الفئة" className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 outline-none" />
                  <textarea placeholder="وصف الفئة" className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 outline-none h-32"></textarea>
                  <div className="border-2 border-dashed border-slate-700 rounded-2xl p-6 text-center text-slate-500">
                    <Package size={32} className="mx-auto mb-2 opacity-20" />
                    اسحب الصور هنا أو اضغط لرفعها
                  </div>
                  <button className="w-full bg-admin-primary py-3 rounded-xl font-bold transition-all">حفظ الفئة</button>
                </div>
              </div>
              <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                {categories.map(cat => (
                  <div key={cat.id} className="bg-slate-800/40 p-6 rounded-3xl border border-slate-700/50 group hover:border-admin-primary transition-all">
                    <div className="flex justify-between items-start mb-4">
                      <div className="w-12 h-12 bg-admin-primary/20 rounded-xl flex items-center justify-center text-admin-primary">
                        <Package size={24} />
                      </div>
                      <span className="text-xs font-bold text-admin-primary bg-admin-primary/10 px-3 py-1 rounded-full">نشط</span>
                    </div>
                    <h4 className="text-xl font-bold">{cat.name}</h4>
                    <p className="text-slate-400 text-sm mt-2 leading-relaxed">{cat.description || 'لا يوجد وصف متاح لهذه الفئة حالياً'}</p>
                    <div className="mt-6 flex gap-2">
                      <div className="w-10 h-10 rounded-lg bg-slate-700 border border-slate-600"></div>
                      <div className="w-10 h-10 rounded-lg bg-slate-700 border border-slate-600"></div>
                      <div className="w-10 h-10 rounded-lg bg-slate-700 border border-slate-600 flex items-center justify-center text-xs text-slate-500">+2</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

const NavItem = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all ${
      active 
        ? 'bg-admin-primary text-white shadow-lg shadow-purple-500/20' 
        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
    }`}
  >
    {icon}
    <span className="font-medium">{label}</span>
  </button>
);

const StatCard = ({ title, value, icon }) => (
  <div className="bg-slate-900/50 p-6 rounded-[2rem] border border-slate-800 flex items-center justify-between shadow-xl">
    <div>
      <p className="text-slate-400 text-sm font-medium">{title}</p>
      <p className="text-3xl font-bold mt-1 tracking-tight">{value}</p>
    </div>
    <div className="w-14 h-14 bg-slate-800/50 rounded-2xl flex items-center justify-center border border-slate-700">
      {icon}
    </div>
  </div>
);

export default AdminDashboard;
