"use client";
import { useState, useEffect } from "react";
import { 
  BotMessageSquare, LayoutDashboard, List, Stethoscope, Archive, FileText,
  ChevronDown, User, Building2, CheckCircle2,
  LogOut, ShieldCheck, UploadCloud, 
  ImageIcon, Info, Plus, AlertCircle,
  Lock, Mail, Menu, X
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

async function fetchConTimeout(url, options = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export default function SistemaTradicional() {
  // ==========================================
  // VARIABLES DEL CHATBOT FLOTANTE DE IA
  // ==========================================
  const [chatAbierto, setChatAbierto] = useState(false);
  const [mensajesChat, setMensajesChat] = useState([
    { rol: 'ia', texto: '¡Hola! Soy la IA de AgroDuck. ¿Qué duda tienes sobre tus patos?' }
  ]);
  const [inputChat, setInputChat] = useState('');
  const [cargandoChat, setCargandoChat] = useState(false);

  const enviarMensajeChat = async (e) => {
    e.preventDefault();
    if (!inputChat.trim()) return;

    const nuevoMensaje = { rol: 'usuario', texto: inputChat };
    setMensajesChat((prev) => [...prev, nuevoMensaje]);
    setInputChat('');
    setCargandoChat(true);

    try {
      const response = await fetchConTimeout(`${API_URL}/api/ia/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pregunta: nuevoMensaje.texto }),
      });

      const data = await response.json();

      if (data.success && data.chat?.respuesta_asistente) {
        setMensajesChat((prev) => [...prev, { rol: 'ia', texto: data.chat.respuesta_asistente }]);
      } else {
        setMensajesChat((prev) => [...prev, { rol: 'ia', texto: 'Error de IA: ' + (data.error || 'No se pudo responder.') }]);
      }
    } catch (error) {
      const msg = error.name === 'AbortError'
        ? 'La consulta tardó demasiado. Inténtalo de nuevo.'
        : 'Error de conexión con el Backend.';
      setMensajesChat((prev) => [...prev, { rol: 'ia', texto: msg }]);
    } finally {
      setCargandoChat(false);
    }
  };

  // ==========================================
  // ESTADOS PRINCIPALES DE LA APLICACIÓN
  // ==========================================
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [usuarioActual, setUsuarioActual] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);

  if (!isAuthenticated) {
    return (
      <AuthScreen
        onLogin={(usuario) => {
          setUsuarioActual(usuario || null);
          setIsAuthenticated(true);
        }}
      />
    );
  }

  const cerrarSesion = () => {
    setUsuarioActual(null);
    setIsAuthenticated(false);
    setCurrentView('dashboard');
    setMenuMovilAbierto(false);
  };

  const navegarA = (vista) => {
    setCurrentView(vista);
    setMenuMovilAbierto(false);
  };

  const navItems = [
    { id: 'dashboard', label: 'Panel Principal', icon: LayoutDashboard },
    { id: 'eclosion', label: 'Nidos e Incubación', icon: List },
    { id: 'sanidad', label: 'Control Sanitario', icon: Stethoscope },
    { id: 'nutricion', label: 'Alimentación', icon: Archive },
    { id: 'ia_chat', label: 'Asistente IA', icon: BotMessageSquare },
  ];

  const SidebarContenido = ({ esMovil = false }) => (
    <div className="flex flex-col h-full bg-[#0b4628] text-white">
      <div className="p-5 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-3 min-w-0">
          <div className="bg-white p-2 rounded-xl text-[#0b4628] shadow-sm shrink-0">
            <Building2 size={22} />
          </div>
          <div className="min-w-0">
            <h1 className="font-black text-lg leading-tight tracking-tight truncate">AgroDuck OS</h1>
            <p className="text-[10px] text-emerald-200 tracking-wider uppercase truncate">Gestión Avícola</p>
          </div>
        </div>
        {esMovil && (
          <button
            type="button"
            onClick={() => setMenuMovilAbierto(false)}
            className="p-1.5 rounded-lg text-emerald-100 hover:bg-white/10 cursor-pointer"
            aria-label="Cerrar menú"
          >
            <X size={20} />
          </button>
        )}
      </div>

      <nav className="flex-1 py-5 overflow-y-auto">
        <p className="px-5 text-[10px] font-bold uppercase tracking-widest text-emerald-200/70 mb-3">
          Módulo Operativo
        </p>
        <ul className="space-y-1.5 px-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const activo = currentView === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => navegarA(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    activo
                      ? 'bg-white text-[#0b4628] shadow-md'
                      : 'text-emerald-50 hover:bg-white/10'
                  }`}
                >
                  <Icon size={18} className="shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 pb-10 bg-black/20 border-t border-white/10 mt-auto">
        <div className="flex items-center gap-2.5 mb-3">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0 animate-pulse" />
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate">DuckFarm AI v3.4</p>
            <p className="text-[10px] text-emerald-200 truncate">Servidor Local Activo</p>
          </div>
        </div>
        <button
          type="button"
          onClick={cerrarSesion}
          className="w-full flex items-center gap-2 justify-center text-xs font-semibold py-2.5 px-3 rounded-xl bg-white/10 text-emerald-50 hover:bg-white/20 hover:text-white transition-colors cursor-pointer"
        >
          <LogOut size={14} /> Cerrar Sesión
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f4f6f5] font-sans text-slate-800">
      
      {/* SIDEBAR ESCRITORIO (>= lg) */}
      <aside className="hidden lg:flex lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 flex-col shadow-xl">
        <SidebarContenido />
      </aside>

      {/* DRAWER LATERAL MÓVIL (< lg) */}
      {menuMovilAbierto && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            onClick={() => setMenuMovilAbierto(false)}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
          />
          <aside className="relative z-50 w-64 max-w-[82vw] h-full shadow-2xl">
            <SidebarContenido esMovil />
          </aside>
        </div>
      )}

      {/* CONTENEDOR DESPLAZADO EN ESCRITORIO */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        
        {/* HEADER STICKY */}
        <header className="sticky top-0 z-20 bg-white px-3 sm:px-6 py-3 border-b border-gray-200 flex items-center justify-between gap-2 text-xs text-slate-600 shadow-xs">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <button
              type="button"
              onClick={() => setMenuMovilAbierto(true)}
              className="lg:hidden p-2 rounded-xl border border-gray-200 bg-gray-50 text-[#0b4628] hover:bg-gray-100 cursor-pointer shrink-0"
              aria-label="Abrir menú"
            >
              <Menu size={18} />
            </button>

            <div className="flex items-center gap-1.5 sm:gap-2 bg-gray-50 border border-gray-200 px-2.5 sm:px-3 py-1.5 rounded-xl font-semibold text-[#0b4628] min-w-0">
              <Building2 size={14} className="shrink-0" />
              <span className="truncate max-w-[100px] sm:max-w-[160px]">Granja Activa</span>
              <ChevronDown size={12} className="shrink-0 opacity-70 hidden sm:block" />
            </div>

            <span className="hidden md:block text-slate-500 font-medium capitalize truncate">
              {new Date().toLocaleDateString("es-PE", { day: "2-digit", month: "long", year: "numeric" })}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <div className="hidden sm:flex items-center gap-1.5 text-[#0b4628] font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>En línea</span>
            </div>

            <div className="flex items-center gap-2 text-right sm:border-l sm:border-gray-200 sm:pl-4">
              <div className="min-w-0 hidden xs:block sm:block">
                <p className="font-bold text-slate-900 leading-none truncate max-w-[85px] sm:max-w-[140px]">
                  {usuarioActual?.nombre_usuario || "maria"}
                </p>
                <p className="text-[10px] text-[#0b4628] font-medium mt-0.5 hidden sm:block">Operario</p>
              </div>
              <div className="bg-[#0b4628] p-2 rounded-xl text-white shadow-xs shrink-0">
                <User size={15} />
              </div>
            </div>
          </div>
        </header>

        {/* CONTENEDOR PRINCIPAL (<main>) CON pb-28 OBLIGATORIO */}
        <main className="max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 pb-28 flex-1">
          {currentView === 'dashboard' && <DashboardProAdministrativo />}
          {currentView === 'sanidad' && <SanidadAdministrativo />}
          {currentView === 'nutricion' && <NutricionAdministrativo />}
          {currentView === 'eclosion' && <EclosionAdministrativo />}
          {currentView === 'ia_chat' && <ModuloAsistenteIA />}
        </main>
      </div>

      {/* BOTÓN FLOTANTE CHAT IA */}
      {currentView !== 'ia_chat' && (
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40">
          {chatAbierto && (
            <div className="fixed inset-x-3 bottom-20 sm:inset-auto sm:bottom-16 sm:right-0 w-auto sm:w-96 bg-white border border-gray-200 rounded-2xl shadow-2xl flex flex-col h-[70dvh] sm:h-96 overflow-hidden sm:mb-3">
              <div className="bg-[#0b4628] text-white px-4 py-3 font-bold text-sm flex items-center justify-between">
                <span className="flex items-center gap-2"><BotMessageSquare size={16} /> Asistente Veterinario IA</span>
                <button
                  type="button"
                  onClick={() => setChatAbierto(false)}
                  className="text-emerald-100 hover:text-white p-1 rounded-lg cursor-pointer"
                  aria-label="Cerrar chat"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="flex-1 p-3.5 overflow-y-auto bg-gray-50 flex flex-col gap-2.5">
                {mensajesChat.map((msg, i) => (
                  <div
                    key={i}
                    className={`p-3 rounded-2xl max-w-[88%] text-xs sm:text-sm leading-relaxed break-words ${
                      msg.rol === 'ia'
                        ? 'bg-white border border-gray-200 self-start text-slate-800 shadow-2xs'
                        : 'bg-[#0b4628] text-white self-end shadow-2xs'
                    }`}
                  >
                    {msg.texto}
                  </div>
                ))}
                {cargandoChat && (
                  <div className="self-start flex items-center gap-2 bg-white border border-gray-200 px-3 py-2 rounded-xl text-xs text-[#0b4628] font-medium animate-pulse max-w-full">
                    <span className="w-2 h-2 rounded-full bg-[#0b4628] shrink-0" />
                    <span className="truncate">Procesando consulta IA...</span>
                  </div>
                )}
              </div>

              <form onSubmit={enviarMensajeChat} className="p-2.5 bg-white border-t border-gray-200 flex gap-2">
                <input 
                  type="text" 
                  value={inputChat}
                  onChange={(e) => setInputChat(e.target.value)}
                  placeholder="Escribe tu consulta..." 
                  className="flex-1 min-w-0 px-3 py-2 border border-gray-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-[#0b4628] bg-gray-50"
                  disabled={cargandoChat}
                />
                <button 
                  type="submit" 
                  disabled={cargandoChat || !inputChat.trim()}
                  className="bg-[#0b4628] text-white px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold disabled:opacity-50 hover:bg-[#083820] transition-colors cursor-pointer shrink-0"
                >
                  Enviar
                </button>
              </form>
            </div>
          )}

          <button 
            type="button"
            onClick={() => setChatAbierto(!chatAbierto)}
            aria-label={chatAbierto ? "Cerrar Chat IA" : "Abrir Chat IA"}
            className="bg-[#0b4628] text-white w-12 h-12 sm:w-auto sm:h-auto sm:px-5 sm:py-3 rounded-full shadow-lg hover:bg-[#083820] transition-all flex items-center justify-center gap-2 font-bold text-sm cursor-pointer ml-auto border border-white/20"
          >
            {chatAbierto ? (
              <>
                <X size={20} />
                <span className="hidden sm:inline">Cerrar</span>
              </>
            ) : (
              <>
                <BotMessageSquare size={20} />
                <span className="hidden sm:inline">Chat IA</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

// ==========================================
// COMPONENTE: PANEL PRINCIPAL (DASHBOARD)
// ==========================================
function DashboardProAdministrativo() {
  const [codigoLote, setCodigoLote] = useState('LOT-NU-002');
  const [fechaInicioLote, setFechaInicioLote] = useState('2026-10-24');
  const [cantidadPatos, setCantidadPatos] = useState(3200);
  const [etapaLote, setEtapaLote] = useState('engorde');
  const [propositoLote, setPropositoLote] = useState('carne');
  const [estadoLote, setEstadoLote] = useState('activo');
  const [loadingLote, setLoadingLote] = useState(false);

  const [lugarGranja, setLugarGranja] = useState('');
  const [actividadGranja, setActividadGranja] = useState('Crianza y Engorde de Patos');
  const [loadingGranja, setLoadingGranja] = useState(false);
  const [miGranja, setMiGranja] = useState(null);

  const [listaLotes, setListaLotes] = useState([]);
  const [totalNidos, setTotalNidos] = useState(0);

  const [alertas, setAlertas] = useState([]);

 const cargarAlertas = async () => {
    try {
      const token = localStorage.getItem("agroduck_token");

      const response = await fetch(`${API_URL}/api/alertas?solo_pendientes=true`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const data = await response.json();
      console.log("Respuesta /api/alertas:", data);

      if (response.ok && data.success) {
        setAlertas(data.alertas || []);
      } else {
        setAlertas([]);
      }
    } catch (error) {
      console.error("No se pudieron cargar las alertas:", error);
    }
  };

  const resolverAlerta = async (alertaId) => {
    try {
      const token = localStorage.getItem("agroduck_token");

      const response = await fetch(`${API_URL}/api/alertas/${alertaId}/resolver`, {
        method: "PATCH",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setAlertas((prev) => prev.filter((a) => a.id !== alertaId));
      }
    } catch (error) {
      alert("No se pudo marcar la alerta como resuelta.");
    }
  };

  const cargarLotes = async () => {
    try {
      const response = await fetch(`${API_URL}/api/lotes`);
      const data = await response.json();
      if (data.success) setListaLotes(data.lotes);
    } catch (error) {
      console.error('No se pudieron cargar los lotes:', error);
    }
  };

  const cargarMiGranja = async () => {
    try {
      const response = await fetch(`${API_URL}/api/granjas`);
      const data = await response.json();
      if (data.success && data.granja) setMiGranja(data.granja);
    } catch (error) {
      console.error('No se pudo cargar la granja:', error);
    }
  };

  const cargarConteoNidos = async () => {
    try {
      const response = await fetch(`${API_URL}/api/nidos`);
      const data = await response.json();
      if (data.success && Array.isArray(data.nidos)) setTotalNidos(data.nidos.length);
    } catch (error) {
      console.error('No se pudo cargar nidos:', error);
    }
  };

  useEffect(() => {
    cargarLotes();
    cargarAlertas();
    cargarMiGranja();
    cargarConteoNidos();
  }, []);

  const totalPatosReales = listaLotes.reduce((acc, l) => acc + (Number(l.cantidad_patos) || 0), 0);

  const handleGuardarGranja = async (e) => {
    e.preventDefault();
    setLoadingGranja(true);
    try {
      const formData = new FormData();
      formData.append("lugar", lugarGranja);
      formData.append("actividad", actividadGranja);

      const response = await fetch(`${API_URL}/api/granjas`, {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      
      if (response.ok && data.success) {
        alert('¡Nueva granja registrada en el sistema con éxito!');
        setLugarGranja('');
        cargarMiGranja();
      } else {
        alert(`Error al registrar: ${data.detail || 'Revise los datos.'}`);
      }
    } catch (error) {
      alert('No se pudo conectar con el servidor.');
    } finally {
      setLoadingGranja(false);
    }
  };

  const handleGuardarLote = async (e) => {
    e.preventDefault();
    setLoadingLote(true);

    const payload = {
      codigo_nombre: codigoLote,
      fecha_inicio: fechaInicioLote,
      cantidad_patos: parseInt(cantidadPatos, 10),
      etapa: etapaLote,
      proposito: propositoLote,
      estado: estadoLote
    };

    try {
      const response = await fetch(`${API_URL}/api/lotes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (response.ok && data.success) {
        alert('¡Lote registrado correctamente en el sistema!');
        cargarLotes(); 
      } else {
        alert(`Error al registrar lote: ${data.detail || 'Verifique los datos.'}`);
      }
    } catch (error) {
      alert('No se pudo conectar con el servidor backend.');
    } finally {
      setLoadingLote(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 bg-white p-5 rounded-2xl shadow-xs border border-gray-200">
        <div className="bg-[#0b4628] p-3 rounded-2xl shadow-xs w-fit shrink-0 text-white">
          <Building2 size={24} />
        </div>
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight truncate">
            {miGranja ? miGranja.lugar : 'Granja Principal'}
          </h2>
          <p className="text-xs sm:text-sm font-medium text-[#0b4628]">
            {miGranja ? miGranja.actividad : 'Gestión Avícola de Patos'} 
          </p>
        </div>
      </div>

      {/* TARJETAS KPI: grid-cols-1 sm:grid-cols-3 gap-4 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-gray-200 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center gap-2 mb-2">
              <span className="text-[11px] font-bold text-gray-400 tracking-wider uppercase">Total de Patos</span>
              <span className="bg-emerald-50 text-[#0b4628] text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-200">
                {listaLotes.length} lotes
              </span>
            </div>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-3xl font-black text-slate-900">{totalPatosReales.toLocaleString()}</span>
              <span className="text-xs font-bold text-gray-500">aves</span>
            </div>
            <p className="text-xs text-gray-500 mt-2">Suma censada en PostgreSQL.</p>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100 flex justify-between items-center text-xs">
            <span className="flex items-center gap-1.5 text-[#0b4628] font-semibold"><CheckCircle2 size={14}/> Sincronizado</span>
            <span className="font-bold text-gray-600">BD Activa</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-xs border border-gray-200 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center gap-2 mb-2">
              <span className="text-[11px] font-bold text-gray-400 tracking-wider uppercase">Lotes Activos</span>
              <span className="bg-emerald-50 text-[#0b4628] text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-200">
                Operativo
              </span>
            </div>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-3xl font-black text-slate-900">{listaLotes.filter(l => l.estado === 'activo').length}</span>
              <span className="text-xs font-bold text-gray-500">lotes</span>
            </div>
            <p className="text-xs text-gray-500 mt-2">Parvadas en control zootécnico.</p>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100 flex justify-between items-center text-xs">
            <span className="flex items-center gap-1.5 text-gray-500 font-medium"><Archive size={14}/> Seguimiento</span>
            <span className="font-bold text-[#0b4628]">En línea</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-xs border border-gray-200 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center gap-2 mb-2">
              <span className="text-[11px] font-bold text-gray-400 tracking-wider uppercase">Nidos Registrados</span>
              <span className="bg-emerald-50 text-[#0b4628] text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-200">
                Incubación
              </span>
            </div>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-3xl font-black text-slate-900">{totalNidos}</span>
              <span className="text-xs font-bold text-gray-500">nidos</span>
            </div>
            <p className="text-xs text-gray-500 mt-2">Cajas nidales monitoreadas.</p>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100 flex justify-between items-center text-xs">
            <span className="flex items-center gap-1.5 text-[#0b4628] font-semibold"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Monitoreo</span>
            <span className="font-bold text-gray-600">RF-IA-03</span>
          </div>
        </div>
      </div>

      {/* SECCIÓN DE ALERTAS AUTOMÁTICAS (RF-46 a RF-54 / RF-IA-01 / RF-IA-03) */}
      <div className="bg-white rounded-2xl border border-red-200 shadow-sm p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-3 w-3 rounded-full bg-red-600 animate-pulse" />
            <h3 className="text-lg font-bold text-slate-800">
              Alertas Activas del Sistema ({alertas.length})
            </h3>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-red-50 text-red-700 border border-red-200">
            Monitoreo IA en Tiempo Real
          </span>
        </div>

        {alertas.length === 0 ? (
          <p className="text-sm text-slate-500 bg-slate-50 rounded-xl p-4 border border-slate-100">
            No hay alertas críticas pendientes en la granja.
          </p>
        ) : (
          <div className="space-y-3">
            {alertas.map((alerta) => {
              const esIncubacion = alerta.tipo_alerta === "riesgo_abandono";
              return (
                <div
                  key={alerta.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-red-50/70 border border-red-200"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold uppercase px-2.5 py-0.5 rounded-md bg-red-600 text-white">
                        {esIncubacion ? "Incubación · Riesgo Alto" : "Sanidad · Alerta IA"}
                      </span>
                      {alerta.lote_nombre && (
                        <span className="text-xs font-semibold text-slate-700 bg-white px-2.5 py-0.5 rounded-md border border-slate-200">
                          Lote: {alerta.lote_nombre}
                        </span>
                      )}
                      <span className="text-xs text-slate-500">
                        {new Date(alerta.fecha_generacion).toLocaleString("es-PE")}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-800">{alerta.mensaje}</p>
                  </div>

                  <button
                    onClick={() => resolverAlerta(alerta.id)}
                    className="shrink-0 px-4 py-2 rounded-xl text-xs font-semibold bg-[#0b4628] text-white hover:bg-[#08351e] transition cursor-pointer"
                  >
                    Marcar como resuelta
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* FORMULARIO NUEVA GRANJA */}
      <div className="bg-white rounded-2xl shadow-xs border border-gray-200 p-5 sm:p-6">
        <div className="flex flex-wrap justify-between items-center gap-2 mb-5 pb-4 border-b border-gray-100">
          <div>
            <h3 className="text-base sm:text-lg font-black text-slate-900">Registro de Nueva Granja / Sucursal</h3>
            <p className="text-xs text-gray-500 mt-0.5">Da de alta una ubicación para la gestión avícola.</p>
          </div>
          <span className="text-[10px] font-bold text-[#0b4628] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 uppercase tracking-wider">
            Nueva Locación
          </span>
        </div>

        <form onSubmit={handleGuardarGranja} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Nombre o Lugar de la Granja *</label>
              <input 
                type="text" 
                required
                value={lugarGranja} 
                onChange={(e) => setLugarGranja(e.target.value)}
                placeholder="Ej. Granja El Manantial - Huánuco"
                className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50" 
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Actividad Comercial *</label>
              <input 
                type="text" 
                required
                value={actividadGranja} 
                onChange={(e) => setActividadGranja(e.target.value)}
                placeholder="Ej. Crianza y Engorde"
                className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50" 
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button 
              type="submit" 
              disabled={loadingGranja} 
              className="w-full sm:w-auto bg-slate-900 text-white px-6 py-3 rounded-xl text-sm font-bold shadow-xs hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
            >
              {loadingGranja ? 'Registrando...' : 'Dar de alta nueva Granja'}
            </button>
          </div>
        </form>
      </div>

      {/* FORMULARIO NUEVO LOTE */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-5 sm:p-6">
        <div className="flex flex-wrap justify-between items-center gap-2 mb-5 pb-4 border-b border-gray-100">
          <div>
            <h3 className="text-base sm:text-lg font-black text-slate-900">Apertura de Nuevo Lote Avícola</h3>
            <p className="text-xs text-gray-500 mt-0.5">Recepción de aves y alta directa en base de datos.</p>
          </div>
          <span className="bg-emerald-50 text-[#0b4628] text-[10px] font-bold px-3 py-1 rounded-full border border-emerald-200 uppercase tracking-wider">
            Registro Oficial
          </span>
        </div>

        <form onSubmit={handleGuardarLote} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Código / Nombre de Lote *</label>
              <input 
                type="text" 
                value={codigoLote}
                onChange={(e) => setCodigoLote(e.target.value)}
                required
                className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50" 
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Fecha de Inicio *</label>
              <input 
                type="date" 
                value={fechaInicioLote}
                onChange={(e) => setFechaInicioLote(e.target.value)}
                required
                className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50" 
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Cantidad Inicial de Patos *</label>
              <input 
                type="number" 
                value={cantidadPatos}
                onChange={(e) => setCantidadPatos(e.target.value)}
                required
                className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50" 
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Etapa Actual del Lote *</label>
              <select 
                value={etapaLote}
                onChange={(e) => setEtapaLote(e.target.value)}
                className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50 cursor-pointer"
              >
                <option value="iniciacion">Iniciación</option>
                <option value="crecimiento">Crecimiento</option>
                <option value="engorde">Engorde</option>
                <option value="reproduccion">Reproducción</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Propósito Comercial *</label>
              <select 
                value={propositoLote}
                onChange={(e) => setPropositoLote(e.target.value)}
                className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50 cursor-pointer"
              >
                <option value="carne">Carne</option>
                <option value="huevo">Huevo</option>
                <option value="reproduccion">Reproducción</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Estado Operativo *</label>
              <select 
                value={estadoLote}
                onChange={(e) => setEstadoLote(e.target.value)}
                className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50 cursor-pointer"
              >
                <option value="activo">Activo</option>
                <option value="finalizado">Finalizado</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button 
              type="submit" 
              disabled={loadingLote}
              className="w-full sm:w-auto bg-[#0b4628] text-white px-6 py-3 rounded-xl text-sm font-bold shadow-xs hover:bg-[#083820] transition-colors cursor-pointer disabled:opacity-50"
            >
              {loadingLote ? 'Registrando...' : 'Registrar Nuevo Lote en Sistema'}
            </button>
          </div>
        </form>
      </div>

      {/* TABLA DINÁMICA DE LOTES */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-gray-100 flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-3">
            <h3 className="text-base sm:text-lg font-black text-slate-900">Lotes Registrados en Base de Datos</h3>
            <span className="bg-emerald-50 text-[#0b4628] text-xs font-bold px-2.5 py-1 rounded-full border border-emerald-200">
              {listaLotes.length} en total
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-[10px] uppercase tracking-widest text-gray-500 font-bold">
                <th className="p-4 pl-6">Código de Lote</th>
                <th className="p-4">Propósito</th>
                <th className="p-4">Etapa</th>
                <th className="p-4">Fecha Inicio</th>
                <th className="p-4">Población</th>
                <th className="p-4">Estado</th>
              </tr>
            </thead>
            <tbody className="text-xs sm:text-sm text-gray-700">
              {listaLotes.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-6 text-center text-gray-400">No hay lotes registrados todavía.</td>
                </tr>
              ) : (
                listaLotes.map((lote) => (
                  <tr key={lote.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="p-4 pl-6 font-black text-slate-900 whitespace-nowrap">{lote.codigo_nombre}</td>
                    <td className="p-4 capitalize">{lote.proposito}</td>
                    <td className="p-4">
                      <span className="bg-emerald-50 text-[#0b4628] font-bold px-3 py-1 rounded-full text-xs capitalize border border-emerald-200">
                        {lote.etapa}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-gray-500 whitespace-nowrap">{lote.fecha_inicio}</td>
                    <td className="p-4 font-black text-slate-900 whitespace-nowrap">{lote.cantidad_patos} aves</td>
                    <td className="p-4">
                      <div className="flex items-center gap-1.5 font-bold text-[#0b4628] text-xs capitalize">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" /> {lote.estado}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// COMPONENTE: GESTIÓN DE NIDOS E INCUBACIÓN
// ==========================================
function EclosionAdministrativo() {
  const [lotesDisponibles, setLotesDisponibles] = useState([]);
  const [loteSeleccionado, setLoteSeleccionado] = useState('');
  const [codigoNido, setCodigoNido] = useState('NID-001');
  const [fechaInicioNido, setFechaInicioNido] = useState('2026-10-18');
  const [estadoIncubacionNido, setEstadoIncubacionNido] = useState('en_curso'); 
  const [fechaEclosionNido, setFechaEclosionNido] = useState(''); 
  const [cantidadEclosionNido, setCantidadEclosionNido] = useState(12);
  const [obsNido, setObsNido] = useState('Caja nidal limpia.');
  const [loadingNido, setLoadingNido] = useState(false);

  const [nidosDisponibles, setNidosDisponibles] = useState([]);
  const [nidoSeleccionado, setNidoSeleccionado] = useState('');
  const [tipoEvento, setTipoEvento] = useState('Permanencia');
  const [horasPeriodo, setHorasPeriodo] = useState(20);
  const [obsIncubacion, setObsIncubacion] = useState('Comportamiento normal en ronda.');
  const [loadingIncubacion, setLoadingIncubacion] = useState(false);

  const [riesgoIA, setRiesgoIA] = useState(null);
  const [analizandoNido, setAnalizandoNido] = useState(false);
  const [errorNidoIA, setErrorNidoIA] = useState('');

  const analizarComportamientoConIA = async (e) => {
    e.preventDefault();
    if (!horasPeriodo) {
      setErrorNidoIA("Por favor, ingresa las horas de permanencia primero.");
      return;
    }

    setAnalizandoNido(true);
    setErrorNidoIA('');
    setRiesgoIA(null);

    try {
      const res = await fetchConTimeout(`${API_URL}/api/ia/analizar_nido`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nido_id: nidoSeleccionado,
          horas_permanencia: parseFloat(horasPeriodo), 
          tipo_evento: tipoEvento,
          observaciones: obsIncubacion
        })
      }, 15000);
      
      const data = await res.json();
      
      if (data.success && data.analisis_ia) {
        setRiesgoIA(data.analisis_ia);
      } else {
        setErrorNidoIA('Error: ' + (data.error || 'No se pudo evaluar el riesgo.'));
      }
    } catch (error) {
      setErrorNidoIA(
        error.name === 'AbortError'
          ? 'La consulta tardó demasiado. Inténtalo de nuevo.'
          : 'Error de conexión con el servidor IA.'
      );
    } finally {
      setAnalizandoNido(false);
    }
  };

  useEffect(() => {
    const cargarDatosSelects = async () => {
      try {
        const resLotes = await fetch(`${API_URL}/api/lotes`);
        const dataLotes = await resLotes.json();
        if (dataLotes.success && dataLotes.lotes.length > 0) {
          setLotesDisponibles(dataLotes.lotes);
          setLoteSeleccionado(dataLotes.lotes[0].id);
        }

        const resNidos = await fetch(`${API_URL}/api/nidos`);
        const dataNidos = await resNidos.json();
        if (dataNidos.success && dataNidos.nidos.length > 0) {
          setNidosDisponibles(dataNidos.nidos);
          setNidoSeleccionado(dataNidos.nidos[0].id);
        }
      } catch (error) {
        console.error('Error al cargar datos iniciales:', error);
      }
    };
    cargarDatosSelects();
  }, []);

  const handleGuardarNido = async (e) => {
    e.preventDefault();
    setLoadingNido(true);

    const payload = {
      lote_id: loteSeleccionado,
      codigo_nombre: codigoNido,
      fecha_inicio: fechaInicioNido,
      estado_incubacion: estadoIncubacionNido,
      fecha_eclosion: fechaEclosionNido ? fechaEclosionNido : null,
      cantidad_eclosion: parseInt(cantidadEclosionNido, 10),
      obs_eclocion: obsNido
    };

    try {
      const response = await fetch(`${API_URL}/api/nidos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (response.ok && data.success) {
        alert('¡Nido registrado y vinculado al lote exitosamente!');
        const resNidos = await fetch(`${API_URL}/api/nidos`);
        const dataNidos = await resNidos.json();
        if (dataNidos.success && dataNidos.nidos.length > 0) {
          setNidosDisponibles(dataNidos.nidos);
          setNidoSeleccionado(dataNidos.nidos[0].id);
        }
      } else {
        alert(`Error al registrar nido: ${data.detail || 'Verifique los datos.'}`);
      }
    } catch (error) {
      alert('No se pudo conectar con el servidor backend.');
    } finally {
      setLoadingNido(false);
    }
  };

  const handleGuardarIncubacion = async (e) => {
    e.preventDefault();
    setLoadingIncubacion(true);

    const payload = {
      nido_id: nidoSeleccionado,
      tipo_evento: tipoEvento,
      horas_periodo: parseFloat(horasPeriodo),
      observaciones: obsIncubacion,
      riesgo_ia: riesgoIA ? riesgoIA.nivel_riesgo : null
    };

    try {
      const response = await fetch(`${API_URL}/api/registros-incubacion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (response.ok && data.success) {
        alert('¡Registro de incubación guardado con éxito!');
        setRiesgoIA(null);
      } else {
        alert(`Error al guardar: ${data.detail || 'Verifique los datos.'}`);
      }
    } catch (error) {
      alert('No se pudo conectar con el servidor backend.');
    } finally {
      setLoadingIncubacion(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-3 bg-white p-5 sm:p-6 rounded-2xl shadow-xs border border-gray-200">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Gestión de Nidos e Incubación</h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Alta de cajas nidales y control diario de permanencia/abandono con evaluación de riesgo IA.
          </p>
        </div>
        <span className="bg-emerald-50 text-[#0b4628] text-xs font-bold px-3.5 py-2 rounded-xl border border-emerald-200 flex items-center gap-2 w-fit shrink-0">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          BD Sincronizada
        </span>
      </div>

      {/* TARJETAS KPI: grid-cols-1 sm:grid-cols-3 gap-4 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-gray-200">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[10px] font-bold text-gray-400 tracking-wider uppercase">Nidos Activos</span>
            <span className="text-[10px] font-bold text-[#0b4628] bg-emerald-50 px-2 py-0.5 rounded-full">Activo</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{nidosDisponibles.length}</span>
            <span className="text-xs font-bold text-gray-400">unidades</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-gray-200">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[10px] font-bold text-gray-400 tracking-wider uppercase">Lotes Vinculados</span>
            <span className="text-[10px] font-bold text-[#0b4628] bg-emerald-50 px-2 py-0.5 rounded-full">Parvadas</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{lotesDisponibles.length}</span>
            <span className="text-xs font-bold text-gray-400">lotes</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-gray-200">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[10px] font-bold text-gray-400 tracking-wider uppercase">Ciclo Actual</span>
            <span className="text-[10px] font-bold text-[#0b4628] bg-emerald-50 px-2 py-0.5 rounded-full">2026</span>
          </div>
          <span className="text-2xl sm:text-3xl font-black text-[#0b4628]">En Curso</span>
        </div>
      </div>

      {/* PASO 1 Y PASO 2: grid-cols-1 xl:grid-cols-2 gap-6 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        <div className="bg-white rounded-2xl shadow-xs border border-gray-200 p-5 sm:p-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#0b4628]" />
          
          <div className="flex flex-wrap justify-between items-center gap-2 mb-5 pb-4 border-b border-gray-100">
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900">Paso 1: Alta y Registro de Nidos</h3>
              <p className="text-xs text-gray-400 mt-0.5">Caja nidal física asociada a un lote.</p>
            </div>
            <span className="bg-emerald-50 text-[#0b4628] text-[10px] font-bold px-3 py-1 rounded-full border border-emerald-200">
              MÓDULO NIDOS
            </span>
          </div>

          <form onSubmit={handleGuardarNido} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">Lote / Parvada Asociada *</label>
              <select 
                value={loteSeleccionado}
                onChange={(e) => setLoteSeleccionado(e.target.value)}
                className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50 cursor-pointer"
              >
                {lotesDisponibles.map((lote) => (
                  <option key={lote.id} value={lote.id}>
                    {lote.codigo_nombre} - ({lote.etapa})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Código / ID del Nido *</label>
                <input 
                  type="text" 
                  value={codigoNido}
                  onChange={(e) => setCodigoNido(e.target.value)}
                  className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Fecha de Inicio *</label>
                <input 
                  type="date" 
                  value={fechaInicioNido}
                  onChange={(e) => setFechaInicioNido(e.target.value)}
                  className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Estado de Incubación *</label>
                <select 
                  value={estadoIncubacionNido}
                  onChange={(e) => setEstadoIncubacionNido(e.target.value)}
                  className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50 cursor-pointer"
                >
                  <option value="en_curso">En Curso (Activa)</option>
                  <option value="eclosionado">Eclosionado</option>
                  <option value="suspendido">Suspendido</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Fecha de Eclosión</label>
                <input 
                  type="date" 
                  value={fechaEclosionNido}
                  onChange={(e) => setFechaEclosionNido(e.target.value)}
                  className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50" 
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">Cantidad Eclosión / Huevos *</label>
              <input 
                type="number" 
                value={cantidadEclosionNido}
                onChange={(e) => setCantidadEclosionNido(e.target.value)}
                className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50" 
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">Observaciones del Nido *</label>
              <textarea 
                value={obsNido}
                onChange={(e) => setObsNido(e.target.value)}
                className="w-full border border-gray-200 p-3 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50 resize-none h-24"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button 
                type="submit" 
                disabled={loadingNido}
                className="w-full sm:w-auto bg-[#0b4628] text-white px-6 py-3 rounded-xl text-sm font-bold shadow-xs hover:bg-[#083820] transition-colors cursor-pointer"
              >
                {loadingNido ? 'Guardando Nido...' : 'Guardar y Dar de Alta Nido'}
              </button>
            </div>
          </form>
        </div>

        <div className="bg-white rounded-2xl shadow-xs border border-gray-200 p-5 sm:p-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#0b4628]" />

          <div className="flex flex-wrap justify-between items-center gap-2 mb-5 pb-4 border-b border-gray-100">
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900">Paso 2: Registro de Incubación</h3>
              <p className="text-xs text-gray-400 mt-0.5">Seguimiento diario sobre el nido seleccionado.</p>
            </div>
            <span className="bg-emerald-50 text-[#0b4628] text-[10px] font-bold px-3 py-1 rounded-full border border-emerald-200">
              CONTROL DIARIO
            </span>
          </div>

          <form onSubmit={handleGuardarIncubacion} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">Seleccionar Nido *</label>
              <select 
                value={nidoSeleccionado}
                onChange={(e) => setNidoSeleccionado(e.target.value)}
                className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50 cursor-pointer"
              >
                {nidosDisponibles.map((nido) => (
                  <option key={nido.id} value={nido.id}>
                    Nido: {nido.codigo_nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Tipo de Evento *</label>
                <select 
                  value={tipoEvento}
                  onChange={(e) => setTipoEvento(e.target.value)}
                  className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50 cursor-pointer"
                >
                  <option value="Permanencia">Permanencia</option>
                  <option value="Abandono">Abandono</option>
                  <option value="Inspeccion">Inspección</option>
                  <option value="Rotacion">Rotación</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Horas de Permanencia *</label>
                <input 
                  type="number" 
                  step="0.5"
                  value={horasPeriodo}
                  onChange={(e) => setHorasPeriodo(e.target.value)}
                  className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50" 
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">Observaciones de Campo *</label>
              <textarea 
                value={obsIncubacion}
                onChange={(e) => setObsIncubacion(e.target.value)}
                className="w-full border border-gray-200 p-3 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50 resize-none h-24"
              />
            </div>

            <div className="pt-3 border-t border-gray-100">
              <button 
                type="button"
                onClick={analizarComportamientoConIA}
                disabled={analizandoNido}
                className="w-full bg-emerald-50 text-[#0b4628] border border-[#0b4628]/30 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold hover:bg-emerald-100 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              >
                {analizandoNido ? 'Evaluando riesgo IA...' : '🤖 Evaluar Riesgo de Abandono (IA)'}
              </button>

              {analizandoNido && (
                <div className="mt-2.5 flex items-center gap-2 bg-gray-50 border border-gray-200 px-3 py-2 rounded-xl text-xs text-[#0b4628] font-medium animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-[#0b4628] shrink-0" />
                  <span className="truncate">Consultando tarea asíncrona de incubación...</span>
                </div>
              )}

              {errorNidoIA && (
                <div className="mt-3 bg-red-50 border border-red-200 text-red-700 px-3.5 py-2.5 rounded-xl text-xs flex items-start gap-2">
                  <span>⚠️</span>
                  <p>{errorNidoIA}</p>
                </div>
              )}

              {riesgoIA && (
                <div className={`mt-3 p-4 rounded-xl border ${
                    riesgoIA.nivel_riesgo === 'Alto' ? 'bg-red-50 border-red-200 text-red-800' : 
                    riesgoIA.nivel_riesgo === 'Medio' ? 'bg-amber-50 border-amber-200 text-amber-800' : 
                    'bg-emerald-50 border-emerald-200 text-emerald-950'
                  }`}>
                  <div className="flex flex-wrap justify-between items-center gap-2 mb-1.5">
                    <strong className="text-xs sm:text-sm">Análisis Biológico</strong>
                    <span className="px-3 py-0.5 bg-white rounded-full text-xs font-bold border">
                      Riesgo: {riesgoIA.nivel_riesgo}
                    </span>
                  </div>
                  <p className="text-xs mt-1 leading-relaxed">{riesgoIA.analisis}</p>
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button 
                type="submit" 
                disabled={loadingIncubacion}
                className="w-full sm:w-auto bg-[#0b4628] text-white px-6 py-3 rounded-xl text-sm font-bold shadow-xs hover:bg-[#083820] transition-colors cursor-pointer"
              >
                {loadingIncubacion ? 'Guardando Registro...' : 'Guardar Registro de Incubación'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// COMPONENTE: CONTROL SANITARIO
// ==========================================
function SanidadAdministrativo() {
  const [lotesDisponibles, setLotesDisponibles] = useState([]);
  const [listaVacunaciones, setListaVacunaciones] = useState([]);
  const [listaEvidencias, setListaEvidencias] = useState([]);
  
  const [fechaInspeccion, setFechaInspeccion] = useState('2026-10-24');
  const [tipoEvento, setTipoEvento] = useState('Vacunación Preventiva / Inmunización');
  const [loteIdSeleccionado, setLoteIdSeleccionado] = useState('');
  const [avesTratadas, setAvesTratadas] = useState('1');
  const [signosObservados, setSignosObservados] = useState('');
  const [tratamientoInsumo, setTratamientoInsumo] = useState('');
  const [responsable, setResponsable] = useState('Dr. Carlos Mendoza (Médico Veterinario)');
  const [loadingSanitario, setLoadingSanitario] = useState(false);

  const [loteFotoSeleccionado, setLoteFotoSeleccionado] = useState('');
  const [nombreFoto, setNombreFoto] = useState('');
  const [archivoEvidencia, setArchivoEvidencia] = useState(null);
  const [nombreArchivoVisual, setNombreArchivoVisual] = useState('Ningún archivo seleccionado');
  const [loadingFoto, setLoadingFoto] = useState(false);
  const [fotoSeleccionadaZoom, setFotoSeleccionadaZoom] = useState(null);

  const [diagnosticoIA, setDiagnosticoIA] = useState(null); 
  const [confianzaIA, setConfianzaIA] = useState(null); 
  const [analizandoIA, setAnalizandoIA] = useState(false);
  const [errorIA, setErrorIA] = useState('');

  const analizarEvidenciaConIA = async (e) => {
    e.preventDefault();
    if (!archivoEvidencia) {
      setErrorIA("Por favor, selecciona una fotografía primero.");
      return;
    }

    setAnalizandoIA(true);
    setErrorIA(''); 
    setDiagnosticoIA(null);
    setConfianzaIA(null);

    const formData = new FormData();
    formData.append('imagen', archivoEvidencia);

    try {
      const res = await fetchConTimeout(`${API_URL}/api/ia/analizar_imagen_sanidad`, {
        method: 'POST',
        body: formData,
      }, 20000);
      const data = await res.json();
      
      if (data.success && data.datos_ia) {
        setDiagnosticoIA(data.datos_ia.diagnostico_ia);
        setConfianzaIA(data.datos_ia.confianza_ia);
      } else {
        setErrorIA(data.error || 'No se pudo analizar la imagen.');
      }
    } catch (error) {
      setErrorIA(
        error.name === 'AbortError'
          ? 'El análisis tardó demasiado. Inténtalo de nuevo.'
          : 'El servidor está desconectado o no responde.'
      );
    } finally {
      setAnalizandoIA(false);
    }
  };

  const cargarDatosSanitarios = async () => {
    try {
      const resLotes = await fetch(`${API_URL}/api/lotes`);
      const dataLotes = await resLotes.json();
      if (dataLotes.success && dataLotes.lotes.length > 0) {
        setLotesDisponibles(dataLotes.lotes);
        setLoteIdSeleccionado((prev) => prev || dataLotes.lotes[0].id);
        setLoteFotoSeleccionado((prev) => prev || dataLotes.lotes[0].id);
      }

      const resVacunaciones = await fetch(`${API_URL}/api/vacunaciones`);
      const dataVacunaciones = await resVacunaciones.json();
      if (dataVacunaciones.success) setListaVacunaciones(dataVacunaciones.vacunaciones);

      const resEvidencias = await fetch(`${API_URL}/api/evidencias-sanitarias`);
      const dataEvidencias = await resEvidencias.json();
      if (dataEvidencias.success) setListaEvidencias(dataEvidencias.evidencias);
    } catch (error) {
      console.error('Error al cargar datos sanitarios:', error);
    }
  };

  useEffect(() => {
    cargarDatosSanitarios();
  }, []);

  const handleGuardarSanitario = async (e) => {
    e.preventDefault();
    setLoadingSanitario(true);

    const payload = {
      lote_id: loteIdSeleccionado,
      fecha: fechaInspeccion,
      tipo_vacuna: tipoEvento,
      aves_tratadas: parseInt(avesTratadas, 10) || 1,
      observaciones: `Signos: ${signosObservados} | Tratamiento: ${tratamientoInsumo} | Resp: ${responsable}`,
    };

    try {
      const response = await fetch(`${API_URL}/api/vacunaciones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (response.ok && (data.success || response.status === 200)) {
        alert('¡Registro clínico guardado correctamente en la base de datos!');
        setSignosObservados('');
        setTratamientoInsumo('');
        cargarDatosSanitarios(); 
      } else {
        alert(`Error al guardar: ${data.detail || 'Verifique los datos.'}`);
      }
    } catch (error) {
      alert('No se pudo conectar con el servidor backend.');
    } finally {
      setLoadingSanitario(false);
    }
  };

  const handleGuardarFotografia = async () => {
    if (!archivoEvidencia) {
      alert('Por favor selecciona o arrastra una fotografía primero.');
      return;
    }
    if (!loteFotoSeleccionado) {
      alert('Por favor selecciona un lote asociado para la fotografía.');
      return;
    }

    setLoadingFoto(true);
    try {
      const formData = new FormData();
      formData.append("evento_id", loteFotoSeleccionado);
      formData.append("descripcion", nombreFoto || `Evidencia - ${archivoEvidencia.name}`);
      formData.append("file", archivoEvidencia);

      if (diagnosticoIA) {
        formData.append('diagnostico_ia', JSON.stringify(diagnosticoIA));
        formData.append('confianza_ia', confianzaIA);
      }

      const response = await fetch(`${API_URL}/api/evidencias-sanitarias`, {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();

      if (response.ok && data.success) {
        alert('¡Fotografía guardada con éxito en la base de datos!');
        setArchivoEvidencia(null);
        setNombreArchivoVisual('Ningún archivo seleccionado');
        setNombreFoto('');
        setDiagnosticoIA(null);
        setConfianzaIA(null);
        cargarDatosSanitarios();
      } else {
        alert('Error al guardar la fotografía.');
      }
    } catch (error) {
      alert('No se pudo conectar con el servidor para subir la foto.');
    } finally {
      setLoadingFoto(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200 shadow-xs">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2.5 tracking-tight">
          <span className="p-2 rounded-xl bg-emerald-50 text-[#0b4628]">
            <Stethoscope size={22} />
          </span>
          <span>Control Sanitario y Vacunación</span>
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 mt-1.5">
          Registro de tratamientos clínicos, inmunizaciones, evidencias fotográficas y diagnóstico visual IA.
        </p>
      </div>

      {/* grid-cols-1 lg:grid-cols-3 gap-6 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-xs border border-gray-200 p-5 sm:p-6">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-5 pb-4 border-b border-gray-100">
            <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
              <FileText className="text-[#0b4628]" size={18}/> Nuevo Registro Sanitario
            </h3>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-[#0b4628] px-2.5 py-1 rounded-full border border-emerald-200">
              Ficha Clínica
            </span>
          </div>

          <form onSubmit={handleGuardarSanitario} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Fecha de Inspección *</label>
                <input 
                  type="date" 
                  value={fechaInspeccion} 
                  onChange={(e) => setFechaInspeccion(e.target.value)}
                  className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Tipo de Evento Sanitario *</label>
                <select 
                  value={tipoEvento}
                  onChange={(e) => setTipoEvento(e.target.value)}
                  className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50 cursor-pointer"
                >
                  <option value="Vacunación Preventiva / Inmunización">Vacunación Preventiva / Inmunización</option>
                  <option value="Tratamiento Clínico">Tratamiento Clínico</option>
                  <option value="Revisión Podal / Rutina">Revisión Podal / Rutina</option>
                  <option value="Desparasitación">Desparasitación</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Lote Asignado *</label>
                <select 
                  value={loteIdSeleccionado}
                  onChange={(e) => setLoteIdSeleccionado(e.target.value)}
                  className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50 cursor-pointer"
                >
                  {lotesDisponibles.map((lote) => (
                    <option key={lote.id} value={lote.id}>
                      {lote.codigo_nombre} - ({lote.etapa})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Aves Tratadas / Insp.</label>
                <input 
                  type="number" 
                  value={avesTratadas} 
                  onChange={(e) => setAvesTratadas(e.target.value)}
                  className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50" 
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">Signos Observados</label>
              <textarea 
                value={signosObservados}
                onChange={(e) => setSignosObservados(e.target.value)}
                className="w-full border border-gray-200 p-3 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50 resize-none min-h-[84px]" 
                placeholder="Describir detalles clínicos observados..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Tratamiento / Insumo Aplicado</label>
                <input 
                  type="text" 
                  value={tratamientoInsumo}
                  onChange={(e) => setTratamientoInsumo(e.target.value)}
                  placeholder="Ej. Vacuna o tratamiento indicado" 
                  className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Profesional / Responsable</label>
                <input 
                  type="text" 
                  value={responsable}
                  onChange={(e) => setResponsable(e.target.value)}
                  className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50" 
                />
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-gray-100">
              <button
                type="submit"
                disabled={loadingSanitario}
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#0b4628] text-white px-6 py-3 rounded-xl text-sm font-bold shadow-xs hover:bg-[#083820] transition-colors cursor-pointer"
              >
                <Plus size={16} /> {loadingSanitario ? 'Guardando...' : 'Guardar Registro en Ficha'}
              </button>
            </div>
          </form>
        </div>

        {/* PANEL LATERAL: EVIDENCIA FOTOGRÁFICA (lg:col-span-1) */}
        <div className="lg:col-span-1 bg-white rounded-2xl shadow-xs border border-gray-200 p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="mb-4">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <ImageIcon className="text-[#0b4628]" size={18}/> Evidencia Fotográfica
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Sube una foto del lote para análisis visual previo con IA.
              </p>
            </div>

            <div className="space-y-3 mb-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">Asociar a Lote *</label>
                <select 
                  value={loteFotoSeleccionado}
                  onChange={(e) => setLoteFotoSeleccionado(e.target.value)}
                  className="w-full border border-gray-200 p-2.5 rounded-xl text-xs outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50 cursor-pointer font-semibold"
                >
                  {lotesDisponibles.map((lote) => (
                    <option key={lote.id} value={lote.id}>
                      {lote.codigo_nombre} - ({lote.etapa})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">Título de la Imagen *</label>
                <input 
                  type="text" 
                  value={nombreFoto}
                  onChange={(e) => setNombreFoto(e.target.value)}
                  placeholder="Ej. Inspección de lote" 
                  className="w-full border border-gray-200 p-2.5 rounded-xl text-xs outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50"
                />
              </div>
            </div>

            <input 
              type="file" 
              id="input-foto-sanitaria" 
              className="hidden" 
              accept="image/png, image/jpeg"
              onChange={(e) => {
                if(e.target.files[0]) {
                  setArchivoEvidencia(e.target.files[0]);
                  setNombreArchivoVisual(e.target.files[0].name);
                }
              }}
            />

            <label 
              htmlFor="input-foto-sanitaria"
              className="border-2 border-dashed border-gray-300 rounded-xl bg-gray-50 p-4 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-gray-100 transition-colors mb-3"
            >
              <div className="bg-emerald-50 p-2 rounded-full mb-1">
                <UploadCloud size={18} className="text-[#0b4628]" />
              </div>
              <p className="text-xs font-bold text-slate-900">Examinar archivo</p>
              <p className="text-[10px] text-[#0b4628] font-bold mt-1 bg-white px-2.5 py-0.5 rounded-full border border-emerald-200 max-w-full truncate">
                {nombreArchivoVisual}
              </p>
            </label>

            <div className="mb-3">
              <button 
                type="button"
                onClick={analizarEvidenciaConIA}
                disabled={analizandoIA}
                className="w-full bg-emerald-50 text-[#0b4628] border border-[#0b4628]/30 px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-emerald-100 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              >
                {analizandoIA ? 'Analizando imagen...' : '🤖 Diagnóstico IA previo'}
              </button>

              {analizandoIA && (
                <div className="mt-2.5 flex items-center gap-2 bg-gray-50 border border-gray-200 px-3 py-2 rounded-xl text-xs text-[#0b4628] font-medium animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-[#0b4628] shrink-0" />
                  <span className="truncate">Ejecutando análisis visual IA...</span>
                </div>
              )}

              {errorIA && (
                <div className="mt-2.5 bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-xl text-xs">
                  ⚠️ {errorIA}
                </div>
              )}
            </div>

            {diagnosticoIA && (
              <div className="mb-3 p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs space-y-2">
                <div className="flex flex-wrap justify-between items-center gap-1">
                  <strong className="text-slate-900">📋 Diagnóstico</strong>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold text-white ${
                    diagnosticoIA.nivel_gravedad === 'Alto' ? 'bg-red-500' :
                    diagnosticoIA.nivel_gravedad === 'Medio' ? 'bg-amber-500' : 'bg-[#0b4628]'
                  }`}>
                    {diagnosticoIA.nivel_gravedad}
                  </span>
                </div>
                <p className="text-gray-800"><strong>Observación:</strong> {diagnosticoIA.observaciones}</p>
                {Array.isArray(diagnosticoIA.sintomas_detectados) && (
                  <ul className="list-disc pl-4 text-gray-700 space-y-0.5">
                    {diagnosticoIA.sintomas_detectados.map((s, idx) => <li key={idx}>{s}</li>)}
                  </ul>
                )}
                <div className="pt-2 border-t border-emerald-200 text-right text-[#0b4628] font-bold">
                  Confianza: {confianzaIA}%
                </div>
              </div>
            )}

            <button 
              type="button"
              onClick={handleGuardarFotografia}
              disabled={loadingFoto}
              className="w-full bg-[#0b4628] hover:bg-[#083820] text-white text-xs font-bold py-3 px-4 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 mb-4 cursor-pointer"
            >
              <UploadCloud size={15} /> {loadingFoto ? 'Guardando...' : 'Guardar Fotografía'}
            </button>

            <div className="border-t border-gray-100 pt-3">
              <p className="text-xs font-bold text-slate-900 mb-2 flex items-center gap-1.5">
                <ImageIcon size={14} className="text-[#0b4628]"/> Galería ({listaEvidencias.length})
              </p>
              {listaEvidencias.length === 0 ? (
                <p className="text-[11px] text-gray-400 italic">No hay fotos guardadas todavía.</p>
              ) : (
                <div className="grid grid-cols-3 gap-2 max-h-36 overflow-y-auto pr-1">
                  {listaEvidencias.map((ev) => {
                    const imageUrl = `${API_URL}${ev.url_archivo}`;
                    return (
                      <div 
                        key={ev.id} 
                        onClick={() => setFotoSeleccionadaZoom(imageUrl)}
                        className="rounded-xl overflow-hidden border border-gray-200 cursor-pointer hover:opacity-85 aspect-square bg-gray-100"
                      >
                        <img src={imageUrl} alt="Evidencia" className="w-full h-full object-cover" />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="bg-gray-50 border border-gray-200 p-3 rounded-xl flex items-start gap-2 mt-4">
            <Info size={14} className="text-[#0b4628] mt-0.5 shrink-0" />
            <p className="text-[10px] text-gray-600 leading-relaxed">
              Resultado orientativo. No reemplaza la evaluación veterinaria.
            </p>
          </div>
        </div>
      </div>

      {fotoSeleccionadaZoom && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 p-4 flex items-center justify-center">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-4 shadow-2xl flex flex-col items-center">
            <button 
              type="button"
              onClick={() => setFotoSeleccionadaZoom(null)}
              className="self-end mb-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold px-3 py-1.5 rounded-xl text-xs cursor-pointer"
            >
              ✕ Cerrar
            </button>
            <img src={fotoSeleccionadaZoom} alt="Evidencia Ampliada" className="max-h-[65vh] object-contain w-full rounded-xl" />
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-gray-100">
          <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
            <List size={19} className="text-[#0b4628]"/> Historial de Tratamientos y Vacunación
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-[10px] uppercase tracking-widest text-gray-500 font-bold">
                <th className="p-4 pl-6">Fecha</th>
                <th className="p-4">Lote</th>
                <th className="p-4">Evento</th>
                <th className="p-4 pr-6">Observaciones</th>
              </tr>
            </thead>
            <tbody className="text-xs sm:text-sm text-gray-700">
              {listaVacunaciones.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-6 text-center text-gray-400">No hay registros sanitarios todavía.</td>
                </tr>
              ) : (
                listaVacunaciones.map((item) => (
                  <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="p-4 pl-6 font-bold text-slate-900 whitespace-nowrap">{item.fecha}</td>
                    <td className="p-4 font-bold text-slate-900">{item.lote_nombre || 'Lote Asignado'}</td>
                    <td className="p-4">
                      <span className="bg-emerald-50 text-[#0b4628] font-bold px-2.5 py-1 rounded-lg text-xs border border-emerald-200">
                        {item.tipo_vacuna}
                      </span>
                    </td>
                    <td className="p-4 pr-6 text-xs text-gray-600">{item.observaciones}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// COMPONENTE: CONTROL NUTRICIONAL
// ==========================================
function NutricionAdministrativo() {
  const [lotesDisponibles, setLotesDisponibles] = useState([]);
  const [listaNutricion, setListaNutricion] = useState([]);
  const [fechaSuministro, setFechaSuministro] = useState('2026-10-24');
  const [turnoReparto, setTurnoReparto] = useState('Mañana (07:00 - 09:00)');
  const [loteIdSeleccionado, setLoteIdSeleccionado] = useState('');
  const [etapaZootecnica, setEtapaZootecnica] = useState('Engorde');
  const [tipoAlimento, setTipoAlimento] = useState('Ración Engorde Grano Partido 16% PB');
  const [cantidadPesada, setCantidadPesada] = useState('');
  const [operario, setOperario] = useState('Carlos Mendoza');
  const [observaciones, setObservaciones] = useState('');
  const [loadingNutricion, setLoadingNutricion] = useState(false);

  const [recomendacionIA, setRecomendacionIA] = useState(null);
  const [analizandoNutricion, setAnalizandoNutricion] = useState(false);
  const [errorNutricionIA, setErrorNutricionIA] = useState('');

  const cargarDatosNutricion = async () => {
    try {
      const resLotes = await fetch(`${API_URL}/api/lotes`);
      const dataLotes = await resLotes.json();
      if (dataLotes.success && dataLotes.lotes.length > 0) {
        setLotesDisponibles(dataLotes.lotes);
        setLoteIdSeleccionado((prev) => prev || dataLotes.lotes[0].id);
      }

      const resNutricion = await fetch(`${API_URL}/api/registros-nutricion`);
      const dataNutricion = await resNutricion.json();
      if (dataNutricion.success) setListaNutricion(dataNutricion.registros);
    } catch (error) {
      console.error('Error al cargar datos de nutrición:', error);
    }
  };

  useEffect(() => {
    cargarDatosNutricion();
  }, []);

  const obtenerRecomendacionIA = async (e) => {
    e.preventDefault();
    if (!cantidadPesada || !etapaZootecnica || !tipoAlimento) {
      setErrorNutricionIA("Ingresa la etapa, tipo de alimento y cantidad en kg primero.");
      return;
    }

    setAnalizandoNutricion(true);
    setErrorNutricionIA('');
    setRecomendacionIA(null);

    try {
      const res = await fetchConTimeout(`${API_URL}/api/ia/analizar_nutricion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lote_id: loteIdSeleccionado,
          etapa: etapaZootecnica,
          tipo_alimento: tipoAlimento,
          cantidad_kg: parseFloat(cantidadPesada),
          observaciones: observaciones || "Sin observaciones"
        })
      }, 15000);
      
      const data = await res.json();
      if (data.success && data.analisis_ia) {
        setRecomendacionIA(data.analisis_ia);
      } else {
        setErrorNutricionIA('Error: ' + (data.error || 'No se pudo generar la recomendación.'));
      }
    } catch (error) {
      setErrorNutricionIA(
        error.name === 'AbortError'
          ? 'La consulta tardó demasiado. Inténtalo de nuevo.'
          : 'Error de conexión con el servidor IA.'
      );
    } finally {
      setAnalizandoNutricion(false);
    }
  };

  const handleGuardarNutricion = async (e) => {
    e.preventDefault();
    if (!cantidadPesada) {
      alert('Por favor ingresa la cantidad pesada en balanza.');
      return;
    }
    
    setLoadingNutricion(true);

    const payload = {
      lote_id: loteIdSeleccionado,
      fecha: fechaSuministro,
      cantidad_alimento: parseFloat(cantidadPesada),
      unidad: "kg",
      tipo_alimento: tipoAlimento,
      etapa_alimentacion: etapaZootecnica,
      observaciones: `Turno: ${turnoReparto} | Resp: ${operario} | Obs: ${observaciones}`,
      racion_diaria_kg: recomendacionIA ? parseFloat(recomendacionIA.racion_diaria_kg) : null,
      proteina_porcentaje: recomendacionIA ? parseFloat(recomendacionIA.proteina_porcentaje) : null,
      energia_kcal: recomendacionIA ? parseFloat(recomendacionIA.energia_kcal) : null,
      estado_balance: recomendacionIA ? recomendacionIA.estado_balance : null,
      observacion_ia: recomendacionIA ? recomendacionIA.observacion_ia : null
    };

    try {
      const response = await fetch(`${API_URL}/api/registros-nutricion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (response.ok && (data.success || response.status === 200)) {
        alert('¡Registro de alimentación y análisis guardados correctamente!');
        setCantidadPesada('');
        setObservaciones('');
        setRecomendacionIA(null);
        cargarDatosNutricion(); 
      } else {
        alert(`Error al guardar: ${data.detail || 'Verifique los datos.'}`);
      }
    } catch (error) {
      alert('No se pudo conectar con el servidor backend.');
    } finally {
      setLoadingNutricion(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200 shadow-xs">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Control Nutricional y Alimentación
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 mt-1.5">
          Registro de raciones suministradas, consulta de balance nutricional por etapa con IA e historial.
        </p>
      </div>

      {/* grid-cols-1 lg:grid-cols-3 gap-6 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-xs border border-gray-200 p-5 sm:p-6">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-5 pb-4 border-b border-gray-100">
            <h3 className="text-base sm:text-lg font-black text-slate-900">
              Formulario de Registro de Alimentación
            </h3>
            <span className="bg-emerald-50 text-[#0b4628] text-[10px] font-bold px-3 py-1 rounded-full border border-emerald-200">
              Control en Galpón
            </span>
          </div>

          <form onSubmit={handleGuardarNutricion} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Fecha de Suministro *</label>
                <input 
                  type="date" 
                  value={fechaSuministro} 
                  onChange={(e) => setFechaSuministro(e.target.value)}
                  className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Turno de Reparto *</label>
                <select 
                  value={turnoReparto}
                  onChange={(e) => setTurnoReparto(e.target.value)}
                  className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50 cursor-pointer"
                >
                  <option value="Mañana (07:00 - 09:00)">Mañana (07:00 - 09:00)</option>
                  <option value="Tarde (15:00 - 17:00)">Tarde (15:00 - 17:00)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Asignación de Lote *</label>
                <select 
                  value={loteIdSeleccionado}
                  onChange={(e) => setLoteIdSeleccionado(e.target.value)}
                  className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50 cursor-pointer"
                >
                  {lotesDisponibles.map((lote) => (
                    <option key={lote.id} value={lote.id}>
                      {lote.codigo_nombre} - ({lote.etapa})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Etapa Zootécnica *</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {['Iniciación', 'Crecimiento', 'Engorde', 'Reproducción'].map((etapa) => (
                    <button
                      type="button"
                      key={etapa}
                      onClick={() => setEtapaZootecnica(etapa)}
                      className={`py-2 px-2 text-xs font-bold rounded-xl border transition-all cursor-pointer truncate ${
                        etapaZootecnica === etapa 
                          ? 'bg-[#0b4628] text-white border-[#0b4628]' 
                          : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      {etapa}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">Tipo de Alimento / Fórmula *</label>
              <input 
                type="text" 
                value={tipoAlimento}
                onChange={(e) => setTipoAlimento(e.target.value)}
                className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50" 
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Cantidad Pesada (kg) *</label>
                <div className="relative">
                  <input 
                    type="number" 
                    step="0.01"
                    value={cantidadPesada}
                    onChange={(e) => setCantidadPesada(e.target.value)}
                    placeholder="Ej. 520" 
                    className="w-full border border-gray-200 p-2.5 pr-10 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50" 
                  />
                  <span className="absolute right-3 top-2.5 text-xs font-bold text-gray-400">kg</span>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Operario Responsable</label>
                <input 
                  type="text" 
                  value={operario} 
                  onChange={(e) => setOperario(e.target.value)}
                  className="w-full border border-gray-200 p-2.5 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50" 
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">Observaciones Nutricionales</label>
              <textarea 
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                className="w-full border border-gray-200 p-3 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50 resize-none min-h-[72px]" 
                placeholder="Textura, apetencia, humedad..."
              />
            </div>

            <div className="pt-3 border-t border-gray-100">
              <button 
                type="button"
                onClick={obtenerRecomendacionIA}
                disabled={analizandoNutricion}
                className="w-full bg-emerald-50 text-[#0b4628] border border-[#0b4628]/30 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold hover:bg-emerald-100 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              >
                {analizandoNutricion ? 'Calculando recomendación IA...' : '🤖 Generar Recomendación Nutricional (IA)'}
              </button>

              {analizandoNutricion && (
                <div className="mt-2.5 flex items-center gap-2 bg-gray-50 border border-gray-200 px-3 py-2 rounded-xl text-xs text-[#0b4628] font-medium animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-[#0b4628] shrink-0" />
                  <span className="truncate">Procesando balance nutricional...</span>
                </div>
              )}

              {errorNutricionIA && (
                <div className="mt-3 bg-red-50 text-red-700 p-3 rounded-xl text-xs border border-red-200">
                  ⚠️ {errorNutricionIA}
                </div>
              )}

              {recomendacionIA && (
                <div className={`mt-3 p-4 rounded-xl border ${
                    recomendacionIA.estado_balance === 'Crítico' ? 'bg-red-50 border-red-200 text-red-800' : 
                    recomendacionIA.estado_balance === 'Requiere Ajuste' ? 'bg-amber-50 border-amber-200 text-amber-800' : 
                    'bg-emerald-50 border-emerald-200 text-emerald-950'
                  }`}>
                  <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
                    <strong className="text-xs sm:text-sm">⚖️ Balance Nutricional Calculado</strong>
                    <span className="px-3 py-0.5 bg-white rounded-full text-xs font-bold border">
                      {recomendacionIA.estado_balance}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-3 text-center">
                    <div className="bg-white p-2.5 rounded-xl border border-black/5">
                      <span className="block text-[10px] uppercase text-gray-500 font-bold">Ración</span>
                      <strong className="text-base">{recomendacionIA.racion_diaria_kg} kg</strong>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-black/5">
                      <span className="block text-[10px] uppercase text-gray-500 font-bold">Proteína</span>
                      <strong className="text-base">{recomendacionIA.proteina_porcentaje}%</strong>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-black/5">
                      <span className="block text-[10px] uppercase text-gray-500 font-bold">Energía</span>
                      <strong className="text-base">{recomendacionIA.energia_kcal}</strong>
                    </div>
                  </div>

                  <p className="text-xs border-t pt-2.5 border-black/10 leading-relaxed">
                    <strong>Recomendación:</strong> {recomendacionIA.observacion_ia}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => { setCantidadPesada(''); setObservaciones(''); setRecomendacionIA(null); }}
                className="px-5 py-2.5 text-xs sm:text-sm font-bold text-gray-500 hover:text-gray-700 cursor-pointer"
              >
                Limpiar
              </button>
              <button
                type="submit"
                disabled={loadingNutricion}
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#0b4628] text-white px-6 py-3 rounded-xl text-sm font-bold shadow-xs hover:bg-[#083820] transition-colors cursor-pointer"
              >
                {loadingNutricion ? 'Guardando...' : 'Guardar Registro'}
              </button>
            </div>
          </form>
        </div>

        {/* PANEL LATERAL: HISTORIAL RECIENTE (lg:col-span-1) */}
        <div className="lg:col-span-1 bg-white rounded-2xl shadow-xs border border-gray-200 p-5 sm:p-6 flex flex-col">
          <h3 className="text-base font-black text-slate-900 mb-1">Historial Reciente</h3>
          <p className="text-xs text-gray-500 mb-4">Suministros registrados en PostgreSQL.</p>
          
          <div className="space-y-2.5 overflow-y-auto max-h-96 lg:max-h-[540px] pr-1">
            {listaNutricion.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-8">No hay registros todavía.</p>
            ) : (
              listaNutricion.map((item) => (
                <div key={item.id} className="p-3.5 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100/70 transition-colors">
                  <div className="flex justify-between items-start gap-2 mb-1">
                    <span className="text-xs font-bold text-slate-900 truncate">{item.lote_nombre || 'Lote General'}</span>
                    <span className="text-xs font-black text-[#0b4628] bg-white px-2 py-0.5 rounded-lg border border-emerald-200 shrink-0">
                      {item.cantidad_alimento} {item.unidad}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-600 font-medium truncate">{item.tipo_alimento}</p>
                  <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-200/70 text-[10px] text-gray-400">
                    <span>{item.fecha}</span>
                    <span className="bg-emerald-50 text-[#0b4628] px-2 py-0.5 rounded-md font-bold">{item.etapa_alimentacion}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// COMPONENTE: LOGIN Y REGISTRO
// ==========================================
function AuthScreen({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [nombreUsuario, setNombreUsuario] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [datosContacto, setDatosContacto] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    const endpoint = isLogin ? "/api/login" : "/api/registro";
    const payload = isLogin 
      ? { correo, contrasena } 
      : { nombre_usuario: nombreUsuario, correo, contrasena, datos_contacto: datosContacto };

    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (response.ok && data.success) {
        if (data.access_token) {
          localStorage.setItem('agroduck_token', data.access_token);
        }
        
        if (!isLogin) {
          alert('¡Registro exitoso! Ahora inicie sesión.');
          setIsLogin(true);
        } else {
          onLogin(data.usuario || null);
        }
      } else {
        setErrorMsg(data.detail || 'Ocurrió un error en la autenticación.');
      }
    } catch (error) {
      setErrorMsg('No se pudo conectar con el servidor backend (FastAPI). ¿Está encendido?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f6f5] flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white grid grid-cols-1 md:grid-cols-2 max-w-4xl w-full mx-auto rounded-3xl shadow-xl overflow-hidden border border-gray-200">
        
        {/* BANNER VERDE COMPACTO EN MÓVIL */}
        <div className="bg-[#0b4628] p-5 sm:p-8 md:p-10 text-white flex flex-col justify-between">
          <div className="flex md:flex-col items-center md:items-start gap-3 md:gap-0">
            <div className="bg-white/15 w-fit p-2.5 md:p-3 rounded-2xl md:mb-6 border border-white/20 shrink-0">
              <Building2 size={24} className="text-emerald-100" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight">AgroDuck OS</h1>
              <p className="text-emerald-200 text-[11px] sm:text-xs md:text-sm font-medium tracking-wide uppercase">
                Gestión Avícola de Patos
              </p>
            </div>
          </div>
          
          {/* OCULTO EN MÓVIL (hidden md:block) */}
          <div className="hidden md:block mt-8">
            <div className="bg-black/20 p-4 rounded-2xl border border-white/15">
              <div className="flex items-center gap-2 mb-1.5">
                <ShieldCheck size={16} className="text-emerald-300 shrink-0" />
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-100">Acceso Seguro</p>
              </div>
              <p className="text-[11px] text-emerald-50/85 leading-relaxed">
                Plataforma conectada a PostgreSQL y módulos asistidos por IA para control de granja.
              </p>
            </div>
          </div>
        </div>

        {/* FORMULARIO */}
        <div className="p-6 sm:p-8 md:p-10">
          <div className="mb-5">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              {isLogin ? 'Iniciar Sesión' : 'Crear Nueva Cuenta'}
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              {isLogin ? 'Ingrese sus credenciales para acceder al panel.' : 'Complete los datos para registrar un operario.'}
            </p>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 font-medium flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Nombre de Usuario</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none"><User size={16} className="text-gray-400"/></div>
                  <input 
                    type="text" 
                    required 
                    value={nombreUsuario}
                    onChange={(e) => setNombreUsuario(e.target.value)}
                    placeholder="Ej. carlos_mendoza" 
                    className="w-full pl-10 pr-3 py-2.5 sm:py-3 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50" 
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Correo Electrónico</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none"><Mail size={16} className="text-gray-400"/></div>
                <input 
                  type="email" 
                  required 
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  placeholder="operario@granja.com" 
                  className="w-full pl-10 pr-3 py-2.5 sm:py-3 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50" 
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Contraseña</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none"><Lock size={16} className="text-gray-400"/></div>
                <input 
                  type="password" 
                  required 
                  value={contrasena}
                  onChange={(e) => setContrasena(e.target.value)}
                  placeholder="••••••••" 
                  className="w-full pl-10 pr-3 py-2.5 sm:py-3 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50" 
                />
              </div>
            </div>

            {!isLogin && (
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Teléfono / Contacto</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none"><User size={16} className="text-gray-400"/></div>
                  <input 
                    type="text" 
                    required 
                    value={datosContacto}
                    onChange={(e) => setDatosContacto(e.target.value)}
                    placeholder="Ej. +51 987654321" 
                    className="w-full pl-10 pr-3 py-2.5 sm:py-3 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#0b4628] text-gray-700 bg-gray-50" 
                  />
                </div>
              </div>
            )}

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-[#0b4628] text-white py-3 rounded-xl text-sm font-bold shadow-xs hover:bg-[#083820] transition-colors mt-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Procesando...' : (isLogin ? 'Ingresar al Panel Operativo' : 'Registrar Cuenta de Operario')} 
            </button>
          </form>

          <div className="mt-5 text-center border-t border-gray-100 pt-4">
            <p className="text-xs sm:text-sm text-gray-600">
              {isLogin ? '¿No tiene cuenta asignada?' : '¿Ya tiene credenciales de acceso?'}
              <button 
                type="button"
                onClick={() => { setIsLogin(!isLogin); setErrorMsg(''); }} 
                className="ml-1.5 font-bold text-[#0b4628] hover:underline cursor-pointer"
              >
                {isLogin ? 'Solicitar registro' : 'Iniciar sesión aquí'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// COMPONENTE: CENTRO DE INTELIGENCIA (CHAT IA)
// ==========================================
function ModuloAsistenteIA() {
  const [mensajes, setMensajes] = useState([
    { rol: 'ia', texto: '¡Hola! Bienvenido al Centro de Consultas de AgroDuck. Escribe tu duda avícola aquí.', esError: false }
  ]);
  const [input, setInput] = useState('');
  const [cargando, setCargando] = useState(false);

  const enviarMensaje = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    const nuevo = { rol: 'usuario', texto: input };
    setMensajes((prev) => [...prev, nuevo]);
    setInput('');
    setCargando(true);

    try {
      const res = await fetchConTimeout(`${API_URL}/api/ia/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pregunta: nuevo.texto }),
      }, 15000);
      const data = await res.json();
      
      if (data.success && data.chat?.respuesta_asistente) {
        setMensajes((prev) => [...prev, { rol: 'ia', texto: data.chat.respuesta || data.chat.respuesta_asistente, fuentes: data.chat.fuentes || [], esError: false }]);
      } else {
        let msjError = '⚠️ Error: ' + (data.error || 'No se pudo procesar la consulta.');
        if (String(data.error || '').includes('429')) {
          msjError = '⚠️ Límite de consultas alcanzado por hoy. Inténtalo más tarde.';
        }
        setMensajes((prev) => [...prev, { rol: 'ia', texto: msjError, esError: true }]);
      }
    } catch (error) {
      const msg = error.name === 'AbortError'
        ? '⚠️ La consulta tardó demasiado. Inténtalo de nuevo.'
        : '⚠️ El servidor está desconectado o no responde.';
      setMensajes((prev) => [...prev, { rol: 'ia', texto: msg, esError: true }]);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xs border border-gray-200 h-[calc(100dvh-5rem)] flex flex-col overflow-hidden">
      <div className="bg-[#0b4628] text-white p-4 sm:p-5 shrink-0">
        <h2 className="font-bold text-lg sm:text-xl flex items-center gap-2.5">
          <BotMessageSquare size={22} /> Centro de Inteligencia AgroDuck
        </h2>
        <p className="text-emerald-200 text-xs sm:text-sm mt-0.5">
          Consultas técnicas sobre lotes, nutrición, sanidad e incubación.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-gray-50 flex flex-col gap-3.5">
        {mensajes.map((msg, i) => (
          <div
            key={i}
            className={`p-3.5 sm:p-4 rounded-2xl max-w-[88%] sm:max-w-[75%] text-xs sm:text-sm leading-relaxed break-words shadow-2xs ${
              msg.rol === 'ia'
                ? (msg.esError
                    ? 'bg-red-50 border border-red-200 text-red-700 self-start'
                    : 'bg-white border border-gray-200 self-start text-slate-800')
                : 'bg-[#0b4628] text-white self-end'
            }`}
          >
            {msg.texto}
            {msg.fuentes && msg.fuentes.length > 0 && (
              <div className="mt-2 pt-2 border-t border-gray-200 flex flex-wrap gap-1.5">
                <span className="text-[11px] font-semibold text-gray-500">Fuentes:</span>
                {msg.fuentes.map((fuente, idx) => (
                  <span
                    key={idx}
                    className="text-[11px] bg-emerald-50 text-[#0b4628] border border-emerald-200 px-2 py-0.5 rounded-full"
                  >
                    {fuente}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
        
        {cargando && (
          <div className="bg-white border border-gray-200 px-3.5 py-2.5 rounded-2xl self-start flex items-center gap-2 text-[#0b4628] text-xs font-medium animate-pulse max-w-full">
            <span className="w-2 h-2 rounded-full bg-[#0b4628] shrink-0" />
            <span className="truncate">El asistente está analizando tu consulta...</span>
          </div>
        )}
      </div>

      <form onSubmit={enviarMensaje} className="p-3 sm:p-4 bg-white border-t border-gray-200 flex gap-2 sm:gap-3 shrink-0">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Escribe tu consulta avícola..." 
          className="flex-1 min-w-0 px-3.5 py-2.5 sm:py-3 border border-gray-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-[#0b4628] bg-gray-50 disabled:bg-gray-100"
          disabled={cargando}
        />
        <button 
          type="submit" 
          disabled={cargando || !input.trim()}
          className="bg-[#0b4628] text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-bold text-xs sm:text-sm disabled:opacity-50 hover:bg-[#083820] transition-colors cursor-pointer shrink-0"
        >
          {cargando ? '...' : 'Preguntar'}
        </button>
      </form>
    </div>
  );
}