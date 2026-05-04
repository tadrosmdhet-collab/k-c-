import React, { useState, useEffect } from 'react';
import { 
  Home, 
  Search, 
  Calendar, 
  Truck, 
  GraduationCap, 
  HelpCircle, 
  AlertCircle, 
  LogOut, 
  Bell, 
  Clock, 
  ChevronRight,
  ShieldCheck,
  ShieldX,
  ShieldAlert,
  Navigation,
  PlayCircle
} from 'lucide-react';
import axios from 'axios';

const EmployeeDashboard = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState('home');
  const [isSandbox, setIsSandbox] = useState(false);
  const [shipmentTypes, setShipmentTypes] = useState([]);
  const [checkResult, setCheckResult] = useState(null);
  
  // Trip Calc State
  const [trip, setTrip] = useState({ 
    from_prov: '', 
    from_dist: '', 
    to_prov: '', 
    to_dist: '', 
    transport: 'car',
    speed: 60, 
    distance: 0, 
    duration: '',
    arrival: ''
  });
  
  const [fromDistricts, setFromDistricts] = useState([]);
  const [toDistricts, setToDistricts] = useState([]);
  const [provinces, setProvinces] = useState([]);

  useEffect(() => {
    fetchShipmentTypes();
    fetchProvinces();
  }, []);

  const fetchProvinces = async () => {
    const res = await axios.get('http://localhost:5000/api/provinces');
    setProvinces(res.data);
  };

  const fetchDistricts = async (provinceId, target) => {
    const res = await axios.get(`http://localhost:5000/api/districts/${provinceId}`);
    if (target === 'from') setFromDistricts(res.data);
    else setToDistricts(res.data);
  };

  const fetchShipmentTypes = async () => {
    const res = await axios.get('http://localhost:5000/api/shipment-types');
    setShipmentTypes(res.data);
  };

  const handleCheckShipment = async (typeId) => {
    if (!typeId) {
      setCheckResult(null);
      return;
    }
    const res = await axios.post('http://localhost:5000/api/check-shipment', { type_id: typeId }, {
      headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('user')).token}` }
    });
    setCheckResult(res.data);
  };

  const calculateTrip = () => {
    if (!trip.distance) return;
    const speedMap = { car: 80, bus: 60, train: 100 };
    const currentSpeed = speedMap[trip.transport] || 60;
    const hours = trip.distance / currentSpeed;
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    
    const now = new Date();
    const arrivalTime = new Date(now.getTime() + hours * 60 * 60 * 1000);
    const arrivalStr = arrivalTime.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    
    setTrip({ ...trip, duration: `${h} ساعة و ${m} دقيقة`, arrival: arrivalStr });
  };

  return (
    <div className={`flex h-screen font-sans transition-colors duration-300 ${isSandbox ? 'bg-orange-50' : 'bg-slate-50'} text-slate-900 overflow-hidden rtl`}>
      {/* Sidebar */}
      <aside className="w-20 lg:w-64 bg-white border-l border-slate-200 p-4 lg:p-6 flex flex-col items-center lg:items-stretch space-y-8 shadow-sm">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="min-w-[40px] h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold">KB</div>
          <span className="text-xl font-bold text-slate-800 whitespace-nowrap hidden lg:block">موظف KB</span>
        </div>

        <nav className="flex-grow space-y-2 w-full">
          <NavItem active={activeTab === 'home'} onClick={() => setActiveTab('home')} icon={<Home size={22} />} label="الرئيسية" />
          <NavItem active={activeTab === 'booking'} onClick={() => setActiveTab('booking')} icon={<Calendar size={22} />} label="الحجوزات" />
          <NavItem active={activeTab === 'shipment'} onClick={() => setActiveTab('shipment')} icon={<Truck size={22} />} label="فحص الشحن" />
          <NavItem active={activeTab === 'trip'} onClick={() => setActiveTab('trip')} icon={<Navigation size={22} />} label="حساب الرحلة" />
          <NavItem active={activeTab === 'training'} onClick={() => setActiveTab('training')} icon={<GraduationCap size={22} />} label="التدريب" />
          <NavItem active={activeTab === 'help'} onClick={() => setActiveTab('help')} icon={<HelpCircle size={22} />} label="مساعدة" />
        </nav>

        <div className="pt-4 border-t border-slate-100 space-y-2">
          <button 
            onClick={() => setIsSandbox(!isSandbox)}
            className={`w-full flex items-center justify-center lg:justify-start gap-3 p-3 rounded-xl transition-all font-medium text-sm ${
              isSandbox ? 'bg-orange-500 text-white shadow-lg shadow-orange-200' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <PlayCircle size={20} />
            <span className="hidden lg:block">{isSandbox ? 'وضع التدريب نشط' : 'تبديل لوضع التدريب'}</span>
          </button>
          
          <button onClick={onLogout} className="w-full flex items-center justify-center lg:justify-start gap-3 p-3 rounded-xl hover:bg-red-50 text-red-600 transition-all font-medium text-sm">
            <LogOut size={20} />
            <span className="hidden lg:block">خروج</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow p-4 lg:p-10 overflow-y-auto">
        <header className="flex justify-between items-center mb-8">
          <div className="flex-grow max-w-xl relative">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="بحث سريع عن مكاتب، شحنات، أو عملاء..."
              className="w-full pr-12 pl-4 py-3 bg-white border border-slate-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            />
          </div>
          
          <div className="flex items-center gap-4 mr-4">
            <button className="bg-white p-3 rounded-2xl border border-slate-200 text-slate-600 relative hover:bg-slate-50 transition-all">
              <Bell size={22} />
              <span className="absolute top-3 right-3 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="hidden md:flex items-center gap-3 bg-white p-2 pr-4 rounded-2xl border border-slate-200">
              <div className="text-right">
                <p className="text-sm font-bold text-slate-800 leading-tight">محمد أحمد</p>
                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">موظف عمليات</p>
              </div>
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 font-bold">
                MA
              </div>
            </div>
          </div>
        </header>

        {isSandbox && (
          <div className="mb-8 bg-orange-500 text-white p-4 rounded-2xl flex items-center justify-between shadow-lg shadow-orange-200">
            <div className="flex items-center gap-3 font-bold">
              <ShieldAlert size={24} />
              أنت الآن في "وضع التدريب" - لن يتم حفظ أي بيانات حقيقية
            </div>
            <button onClick={() => setIsSandbox(false)} className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-xl text-sm transition-all">إغلاق</button>
          </div>
        )}

        {activeTab === 'home' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                <section>
                  <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-slate-800">
                    <Clock size={20} className="text-blue-600" />
                    المهام والنشاط اليومي
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <SummaryCard title="حجوزات اليوم" value="14" color="bg-blue-600" />
                    <SummaryCard title="شكاوي معلقة" value="3" color="bg-red-500" />
                    <SummaryCard title="استفسارات جديدة" value="8" color="bg-green-500" />
                    <SummaryCard title="تنبيهات إدارية" value="2" color="bg-orange-500" />
                  </div>
                </section>
                
                <section className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold mb-6">اختصارات سريعة</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <QuickAction icon={<Truck className="text-blue-600" />} label="فحص شحنة" onClick={() => setActiveTab('shipment')} />
                    <QuickAction icon={<Calendar className="text-purple-600" />} label="حجز جديد" onClick={() => setActiveTab('booking')} />
                    <QuickAction icon={<Navigation className="text-green-600" />} label="مدة رحلة" onClick={() => setActiveTab('trip')} />
                    <QuickAction icon={<HelpCircle className="text-orange-600" />} label="مساعدة" onClick={() => setActiveTab('help')} />
                  </div>
                </section>
              </div>

              <aside className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-6">
                <h3 className="text-xl font-bold">تنبيهات هامة</h3>
                <div className="space-y-4">
                  <NotificationItem title="تحديث نظام الشحن" content="تم إضافة مواد جديدة لقائمة المحظورات" priority="high" />
                  <NotificationItem title="اجتماع الموظفين" content="يوجد اجتماع اليوم الساعة 4 م" priority="medium" />
                  <NotificationItem title="صيانة دورية" content="توقف النظام يوم الجمعة القادم" priority="low" />
                </div>
              </aside>
            </div>
          </div>
        )}

        {activeTab === 'shipment' && (
          <div className="max-w-3xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-slate-900">نظام فحص الشحن الذكي</h2>
              <p className="text-slate-500 mt-2">اختر نوع الشحنة للتأكد من مسموحات الشحن</p>
            </div>

            <div className="bg-white p-10 rounded-[3rem] shadow-xl shadow-slate-200/50 border border-slate-100 space-y-8">
              <div className="space-y-3">
                <label className="text-lg font-bold text-slate-800 pr-2">نوع الشحنة</label>
                <select 
                  className="w-full p-5 bg-slate-50 border border-slate-200 rounded-3xl text-xl outline-none focus:ring-4 focus:ring-blue-100 transition-all appearance-none cursor-pointer"
                  onChange={(e) => handleCheckShipment(e.target.value)}
                >
                  <option value="">-- اختر النوع --</option>
                  {shipmentTypes.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>

              {checkResult && (
                <div className={`p-8 rounded-[2rem] border-2 flex flex-col items-center text-center space-y-4 transition-all animate-in zoom-in duration-300 ${
                  checkResult.status === 'allowed' ? 'bg-green-50 border-green-200 text-green-700' :
                  checkResult.status === 'blocked' ? 'bg-red-50 border-red-200 text-red-700' :
                  'bg-yellow-50 border-yellow-200 text-yellow-700'
                }`}>
                  <div className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg ${
                    checkResult.status === 'allowed' ? 'bg-green-500 shadow-green-200' :
                    checkResult.status === 'blocked' ? 'bg-red-500 shadow-red-200' :
                    'bg-yellow-500 shadow-yellow-200'
                  }`}>
                    {checkResult.status === 'allowed' ? <ShieldCheck size={40} className="text-white" /> :
                     checkResult.status === 'blocked' ? <ShieldX size={40} className="text-white" /> :
                     <ShieldAlert size={40} className="text-white" />}
                  </div>
                  <h4 className="text-2xl font-black">
                    {checkResult.status === 'allowed' ? 'مسموح بالشحن فوراً' :
                     checkResult.status === 'blocked' ? 'شحن ممنوع قطعيـاً' :
                     'يتطلب مراجعة إدارية'}
                  </h4>
                  <p className="text-lg font-medium opacity-80">{checkResult.message}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'trip' && (
          <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-slate-900">حساب مدة الرحلة التلقائي</h2>
              <p className="text-slate-500 mt-2">أدخل تفاصيل الرحلة لتقدير وقت الوصول</p>
            </div>

            <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="font-bold text-slate-700 pr-2">من (محافظة)</label>
                    <select 
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none"
                      onChange={(e) => { setTrip({...trip, from_prov: e.target.value}); fetchDistricts(e.target.value, 'from'); }}
                    >
                      <option value="">اختر</option>
                      {provinces.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="font-bold text-slate-700 pr-2">من (مركز)</label>
                    <select className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none">
                      <option value="">اختر</option>
                      {fromDistricts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="font-bold text-slate-700 pr-2">إلى (محافظة)</label>
                    <select 
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none"
                      onChange={(e) => { setTrip({...trip, to_prov: e.target.value}); fetchDistricts(e.target.value, 'to'); }}
                    >
                      <option value="">اختر</option>
                      {provinces.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="font-bold text-slate-700 pr-2">إلى (مركز)</label>
                    <select className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none">
                      <option value="">اختر</option>
                      {toDistricts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="font-bold text-slate-700 pr-2">وسيلة النقل</label>
                    <select 
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none"
                      value={trip.transport}
                      onChange={(e) => setTrip({...trip, transport: e.target.value})}
                    >
                      <option value="car">سيارة</option>
                      <option value="bus">حافلة</option>
                      <option value="train">قطار</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="font-bold text-slate-700 pr-2">المسافة (كم)</label>
                    <input 
                      type="number" 
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500"
                      onChange={(e) => setTrip({ ...trip, distance: e.target.value })}
                      placeholder="مثال: 120"
                    />
                  </div>
                </div>

                <button 
                  onClick={calculateTrip}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-blue-200"
                >
                  احسب وقت الوصول
                </button>
              </div>

              <div className="flex flex-col items-center justify-center bg-blue-50 rounded-[2rem] p-8 text-center space-y-4">
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-blue-600 shadow-sm border border-blue-100">
                  <Navigation size={48} />
                </div>
                {trip.duration ? (
                  <div className="animate-in zoom-in duration-300 space-y-2">
                    <p className="text-slate-500 font-medium">المدة الزمنية المتوقعة</p>
                    <p className="text-4xl font-black text-blue-900">{trip.duration}</p>
                    <div className="pt-4 mt-4 border-t border-blue-200/50">
                      <p className="text-sm text-slate-500">وقت الوصول التقريبي</p>
                      <p className="text-2xl font-bold text-emerald-600">{trip.arrival}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-400 font-medium leading-relaxed">أدخل بيانات الرحلة في النموذج <br /> للحصول على النتيجة</p>
                )}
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
        ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20 font-bold' 
        : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
    }`}
  >
    {icon}
    <span className="hidden lg:block">{label}</span>
  </button>
);

const SummaryCard = ({ title, value, color }) => (
  <div className="bg-white p-6 rounded-[2rem] border border-slate-200 flex items-center justify-between group hover:shadow-md transition-all cursor-pointer">
    <div>
      <p className="text-slate-500 text-sm font-bold mb-1">{title}</p>
      <p className="text-3xl font-black text-slate-800 tracking-tight">{value}</p>
    </div>
    <div className={`w-12 h-12 ${color} rounded-2xl flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform`}>
      <ChevronRight size={20} />
    </div>
  </div>
);

const QuickAction = ({ icon, label, onClick }) => (
  <button 
    onClick={onClick}
    className="flex flex-col items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-transparent hover:border-slate-200 hover:bg-white transition-all group"
  >
    <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm group-hover:shadow-md transition-all">
      {icon}
    </div>
    <span className="text-sm font-bold text-slate-700">{label}</span>
  </button>
);

const NotificationItem = ({ title, content, priority }) => (
  <div className={`p-4 rounded-2xl border-r-4 ${
    priority === 'high' ? 'bg-red-50 border-r-red-500' :
    priority === 'medium' ? 'bg-orange-50 border-r-orange-500' :
    'bg-blue-50 border-r-blue-500'
  }`}>
    <h4 className="font-bold text-sm text-slate-800 mb-1">{title}</h4>
    <p className="text-xs text-slate-500 line-clamp-1">{content}</p>
  </div>
);

export default EmployeeDashboard;
