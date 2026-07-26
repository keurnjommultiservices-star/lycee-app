import React, { useState, useEffect } from 'react';
import {
  GraduationCap, Users, BookOpen, CalendarClock, ClipboardX, Wallet,
  LayoutDashboard, Plus, Pencil, Trash2, X, Save, Check, Search,
  Settings, School, ShieldCheck, ArrowDownCircle, ArrowUpCircle, Scale, ImagePlus, Trash,
  FileText, CreditCard, Printer, LogOut, Lock, User as UserIcon, Eye, EyeOff
} from 'lucide-react';
import { getPermission } from './permissions.js';

const CLASSES = [
  '6ème A', '6ème B', '6ème C', '6ème D',
  '5ème A', '5ème B', '5ème C', '5ème D',
  '4ème A', '4ème B', '4ème C', '4ème D',
  '3ème A', '3ème B', '3ème C', '3ème D',
  '2nde L1', '2nde L2', '2nde S',
  '1ère T1', '1ère L1', '1ère S1', '1ère S2',
  'Term L1', 'Term L2', 'Term S1', 'Term S2',
];
const SUBJECTS = ['Mathématiques', 'Français', 'Histoire-Géographie', 'Anglais', 'Espagnol', 'Physique-Chimie', 'SVT', 'Philosophie', 'EPS', 'SES', 'NSI'];
const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const SEMESTRES = ['Semestre 1', 'Semestre 2'];
const FINANCE_CATEGORIES = ['Frais de scolarité', 'Cantine', 'Transport', 'Fournitures', 'Salaires', 'Entretien', 'Subvention', 'Autre'];
const ROLES = ['Administrateur', 'Direction', 'Enseignant', 'Secrétariat', 'Comptabilité', 'Vie scolaire'];

const MODULES = [
  { key: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard, color: 'slate' },
  { key: 'students', label: 'Élèves', icon: GraduationCap, color: 'sky' },
  { key: 'teachers', label: 'Enseignants', icon: Users, color: 'indigo' },
  { key: 'grades', label: 'Notes', icon: BookOpen, color: 'rose' },
  { key: 'schedule', label: 'Emploi du temps', icon: CalendarClock, color: 'emerald' },
  { key: 'absences', label: 'Absences', icon: ClipboardX, color: 'amber' },
  { key: 'finances', label: 'Finances', icon: Wallet, color: 'teal' },
  { key: 'config', label: 'Configuration', icon: Settings, color: 'violet' },
];

const COLOR_MAP = {
  slate: { bg: 'bg-slate-700', bgLight: 'bg-slate-100', text: 'text-slate-700', ring: 'focus:ring-slate-700' },
  sky: { bg: 'bg-sky-700', bgLight: 'bg-sky-100', text: 'text-sky-700', ring: 'focus:ring-sky-700' },
  indigo: { bg: 'bg-indigo-700', bgLight: 'bg-indigo-100', text: 'text-indigo-700', ring: 'focus:ring-indigo-700' },
  rose: { bg: 'bg-rose-700', bgLight: 'bg-rose-100', text: 'text-rose-700', ring: 'focus:ring-rose-700' },
  emerald: { bg: 'bg-emerald-700', bgLight: 'bg-emerald-100', text: 'text-emerald-700', ring: 'focus:ring-emerald-700' },
  amber: { bg: 'bg-amber-700', bgLight: 'bg-amber-100', text: 'text-amber-700', ring: 'focus:ring-amber-700' },
  teal: { bg: 'bg-teal-700', bgLight: 'bg-teal-100', text: 'text-teal-700', ring: 'focus:ring-teal-700' },
  violet: { bg: 'bg-violet-700', bgLight: 'bg-violet-100', text: 'text-violet-700', ring: 'focus:ring-violet-700' },
};

const FIELD_CONFIGS = {
  students: [
    { key: 'lastName', label: 'Nom', type: 'text', required: true },
    { key: 'firstName', label: 'Prénom', type: 'text', required: true },
    { key: 'className', label: 'Classe', type: 'select', options: CLASSES, required: true },
    { key: 'birthdate', label: 'Date de naissance', type: 'date' },
    { key: 'parentContact', label: 'Contact parent', type: 'text' },
  ],
  teachers: [
    { key: 'name', label: 'Nom', type: 'text', required: true },
    { key: 'subject', label: 'Matière', type: 'select', options: SUBJECTS, required: true },
    { key: 'phone', label: 'Téléphone', type: 'text' },
  ],
  grades: [
    { key: 'studentId', label: 'Élève', type: 'select-ref', ref: 'students', required: true },
    { key: 'subject', label: 'Matière', type: 'select', options: SUBJECTS, required: true },
    { key: 'note', label: 'Note /20', type: 'number', min: 0, max: 20, step: 0.5, required: true },
    { key: 'term', label: 'Semestre', type: 'select', options: SEMESTRES, required: true },
    { key: 'date', label: 'Date', type: 'date' },
  ],
  schedule: [
    { key: 'className', label: 'Classe', type: 'select', options: CLASSES, required: true },
    { key: 'day', label: 'Jour', type: 'select', options: JOURS, required: true },
    { key: 'startTime', label: 'Début', type: 'time', required: true },
    { key: 'endTime', label: 'Fin', type: 'time', required: true },
    { key: 'subject', label: 'Matière', type: 'select', options: SUBJECTS, required: true },
    { key: 'teacherId', label: 'Enseignant', type: 'select-ref', ref: 'teachers' },
    { key: 'room', label: 'Salle', type: 'text' },
  ],
  absences: [
    { key: 'studentId', label: 'Élève', type: 'select-ref', ref: 'students', required: true },
    { key: 'date', label: 'Date', type: 'date', required: true },
    { key: 'subject', label: 'Matière', type: 'select', options: SUBJECTS },
    { key: 'justified', label: 'Justifiée', type: 'select', options: ['Oui', 'Non'], required: true },
    { key: 'reason', label: 'Motif', type: 'text' },
  ],
  finances: [
    { key: 'type', label: 'Type', type: 'select', options: ['Entrée', 'Sortie'], required: true },
    { key: 'category', label: 'Catégorie', type: 'select', options: FINANCE_CATEGORIES, required: true },
    { key: 'studentId', label: 'Élève (si applicable)', type: 'select-ref', ref: 'students' },
    { key: 'description', label: 'Description', type: 'text', required: true },
    { key: 'amount', label: 'Montant (CFA)', type: 'number', step: 1, min: 0, required: true },
    { key: 'status', label: 'Statut', type: 'select', options: ['Payé', 'Impayé', 'Partiel'], required: true },
    { key: 'date', label: 'Date', type: 'date' },
  ],
  users: [
    { key: 'name', label: 'Nom', type: 'text', required: true },
    { key: 'email', label: 'Email', type: 'text', required: true },
    { key: 'role', label: 'Rôle', type: 'select', options: ROLES, required: true },
    { key: 'active', label: 'Actif', type: 'select', options: ['Oui', 'Non'], required: true },
    { key: 'password', label: 'Mot de passe', type: 'password', required: false },
  ],
};

const STORAGE_KEYS = ['students', 'teachers', 'grades', 'schedule', 'absences', 'finances', 'users'];
const DEFAULT_SCHOOL_CONFIG = {
  name: 'Lycée Jean Moulin', address: '', phone: '', email: '', director: '', academicYear: '2026–2027',
  logo: '', inspectionAcademie: '', ief: '',
};

// URL du serveur backend. En développement, Vite lit VITE_API_URL depuis un fichier .env.
// En production, définissez cette variable d'environnement au moment du build (voir README).
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const TOKEN_STORAGE_KEY = 'lycee_token';

function authHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function apiLogin(email, password) {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || 'Échec de la connexion');
  return body; // { token, user }
}

async function apiMe(token) {
  const res = await fetch(`${API_BASE}/api/auth/me`, { headers: authHeaders(token) });
  if (!res.ok) throw new Error('Session invalide');
  const body = await res.json();
  return body.user;
}

async function apiChangePassword(token, currentPassword, newPassword) {
  const res = await fetch(`${API_BASE}/api/auth/password`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || 'Échec du changement de mot de passe');
  return body;
}

async function apiGetCollection(token, key) {
  const res = await fetch(`${API_BASE}/api/collections/${key}`, { headers: authHeaders(token) });
  if (!res.ok) throw new Error('Échec du chargement');
  return res.json();
}

async function apiSaveCollection(token, key, arr) {
  const res = await fetch(`${API_BASE}/api/collections/${key}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
    body: JSON.stringify(arr),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || 'Échec de l\'enregistrement');
  return true;
}

async function apiGetConfig(token) {
  const res = await fetch(`${API_BASE}/api/config`, { headers: authHeaders(token) });
  if (!res.ok) throw new Error('Échec du chargement');
  return res.json();
}

async function apiSaveConfig(token, obj) {
  const res = await fetch(`${API_BASE}/api/config`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
    body: JSON.stringify(obj),
  });
  return res.ok;
}

function getRefLabel(data, ref, id) {
  const list = data[ref] || [];
  const item = list.find((x) => String(x.id) === String(id));
  if (!item) return '—';
  if (ref === 'students') return `${item.lastName || ''} ${item.firstName || ''}`.trim();
  if (ref === 'teachers') return item.name || '—';
  return '—';
}

export default function App() {
  const [token, setToken] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);

  const [data, setData] = useState({ students: [], teachers: [], grades: [], schedule: [], absences: [], finances: [], users: [] });
  const [schoolConfig, setSchoolConfig] = useState(DEFAULT_SCHOOL_CONFIG);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [configSubTab, setConfigSubTab] = useState('school');
  const [formOpen, setFormOpen] = useState(false);
  const [formData, setFormData] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [error, setError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [search, setSearch] = useState('');
  const [configSaved, setConfigSaved] = useState(false);
  const [bulletinStudent, setBulletinStudent] = useState(null);
  const [cardStudent, setCardStudent] = useState(null);

  const role = currentUser ? currentUser.role : null;
  const isAdmin = role === 'Administrateur';

  // Check for a saved session on first load.
  useEffect(() => {
    async function checkSession() {
      const saved = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (!saved) {
        setAuthChecking(false);
        return;
      }
      try {
        const user = await apiMe(saved);
        setToken(saved);
        setCurrentUser(user);
      } catch (e) {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      }
      setAuthChecking(false);
    }
    checkSession();
  }, []);

  async function handleLogin(email, password) {
    const { token: newToken, user } = await apiLogin(email, password);
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    setToken(newToken);
    setCurrentUser(user);
  }

  function handleLogout() {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setCurrentUser(null);
    setData({ students: [], teachers: [], grades: [], schedule: [], absences: [], finances: [], users: [] });
    setLoading(true);
    switchTab('dashboard');
  }

  useEffect(() => {
    if (!token) return;
    async function load() {
      setLoading(true);
      const result = {};
      for (const k of STORAGE_KEYS) {
        try {
          result[k] = await apiGetCollection(token, k);
        } catch (e) {
          result[k] = [];
        }
      }
      setData(result);
      try {
        const cfg = await apiGetConfig(token);
        if (cfg && Object.keys(cfg).length) setSchoolConfig({ ...DEFAULT_SCHOOL_CONFIG, ...cfg });
      } catch (e) {
        // keep defaults; server may be unreachable
        setSaveError("Impossible de contacter le serveur. Vérifiez que le backend est démarré et accessible.");
      }
      setLoading(false);
    }
    load();
  }, [token]);

  async function persist(key, arr) {
    setData((prev) => ({ ...prev, [key]: arr }));
    try {
      await apiSaveCollection(token, key, arr);
      setSaveError('');
    } catch (e) {
      setSaveError(e.message || "L'enregistrement a échoué. Vérifiez votre connexion et réessayez.");
    }
  }

  function handleLogoChange(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      setSaveError("L'image est trop volumineuse (max 1,5 Mo). Choisissez un fichier plus léger.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setSchoolConfig((prev) => ({ ...prev, logo: reader.result }));
      setSaveError('');
    };
    reader.onerror = () => setSaveError("Impossible de lire cette image.");
    reader.readAsDataURL(file);
  }

  function removeLogo() {
    setSchoolConfig((prev) => ({ ...prev, logo: '' }));
  }

  async function saveSchoolConfig(e) {
    e.preventDefault();
    try {
      const ok = await apiSaveConfig(token, schoolConfig);
      if (!ok) {
        setSaveError("L'enregistrement a échoué. Vérifiez votre connexion et réessayez.");
      } else {
        setSaveError('');
        setConfigSaved(true);
        setTimeout(() => setConfigSaved(false), 2000);
      }
    } catch (e) {
      setSaveError("L'enregistrement a échoué. Vérifiez votre connexion et réessayez.");
    }
  }

  // The collection actually being displayed/edited: normally the active tab,
  // except inside Configuration, where the "Habilitations" sub-tab drives the 'users' collection.
  const currentCollection = activeTab === 'config' ? (configSubTab === 'habilitations' ? 'users' : null) : activeTab;

  function switchTab(key) {
    setActiveTab(key);
    setFormOpen(false);
    setFormData({});
    setEditingId(null);
    setConfirmDeleteId(null);
    setError('');
    setSearch('');
    if (key === 'config') setConfigSubTab('school');
  }

  function switchConfigSubTab(key) {
    setConfigSubTab(key);
    setFormOpen(false);
    setFormData({});
    setEditingId(null);
    setConfirmDeleteId(null);
    setError('');
    setSearch('');
  }

  function openAddForm() {
    setFormData({});
    setEditingId(null);
    setError('');
    setFormOpen(true);
  }

  function openEditForm(item) {
    setFormData(item);
    setEditingId(item.id);
    setError('');
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setFormData({});
    setEditingId(null);
    setError('');
  }

  function handleSubmit(e) {
    e.preventDefault();
    const fields = FIELD_CONFIGS[currentCollection];
    for (const f of fields) {
      if (f.key === 'password') continue; // validé séparément ci-dessous
      if (f.required && !formData[f.key]) {
        setError(`Le champ « ${f.label} » est obligatoire.`);
        return;
      }
    }
    if (currentCollection === 'users' && !editingId && !formData.password) {
      setError('Le mot de passe est obligatoire pour un nouvel utilisateur.');
      return;
    }
    setError('');
    let arr = [...data[currentCollection]];
    if (editingId) {
      arr = arr.map((item) => (item.id === editingId ? { ...item, ...formData, id: editingId } : item));
    } else {
      arr.push({ ...formData, id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}` });
    }

    if (currentCollection === 'users') {
      // Le serveur transforme le mot de passe en hash et ne le renvoie jamais :
      // on recharge la collection après l'enregistrement pour rester synchronisé.
      (async () => {
        try {
          await apiSaveCollection(token, 'users', arr);
          const fresh = await apiGetCollection(token, 'users');
          setData((prev) => ({ ...prev, users: fresh }));
          setSaveError('');
        } catch (err) {
          setSaveError(err.message || "L'enregistrement a échoué.");
        }
      })();
    } else {
      persist(currentCollection, arr);
    }
    closeForm();
  }

  function handleDelete(id) {
    const arr = data[currentCollection].filter((item) => item.id !== id);
    persist(currentCollection, arr);
    setConfirmDeleteId(null);
  }

  function renderField(field, colorKey) {
    const value = formData[field.key] ?? '';
    const commonClass = `w-full border border-stone-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 ${COLOR_MAP[colorKey].ring} focus:border-transparent`;
    if (field.type === 'select') {
      return (
        <select className={commonClass} value={value} onChange={(e) => setFormData((prev) => ({ ...prev, [field.key]: e.target.value }))}>
          <option value="">— Choisir —</option>
          {field.options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      );
    }
    if (field.type === 'select-ref') {
      const list = data[field.ref] || [];
      return (
        <select className={commonClass} value={value} onChange={(e) => setFormData((prev) => ({ ...prev, [field.key]: e.target.value }))}>
          <option value="">— Choisir —</option>
          {list.map((item) => (
            <option key={item.id} value={item.id}>
              {field.ref === 'students' ? `${item.lastName} ${item.firstName}` : item.name}
            </option>
          ))}
        </select>
      );
    }
    return (
      <input
        type={field.type}
        className={commonClass}
        value={value}
        min={field.min}
        max={field.max}
        step={field.step}
        onChange={(e) => setFormData((prev) => ({ ...prev, [field.key]: e.target.value }))}
      />
    );
  }

  function renderCell(item, field) {
    if (field.type === 'select-ref') return getRefLabel(data, field.ref, item[field.key]) || '—';
    if (field.key === 'note') {
      const n = parseFloat(item.note);
      return <span className={n < 10 ? 'text-rose-600 font-semibold' : 'text-emerald-700 font-semibold'}>{item.note}</span>;
    }
    if (field.key === 'justified') {
      return <span className={item.justified === 'Non' ? 'text-rose-600 font-medium' : 'text-emerald-700 font-medium'}>{item.justified}</span>;
    }
    if (field.key === 'status') {
      const cls = item.status === 'Payé' ? 'text-emerald-700' : item.status === 'Impayé' ? 'text-rose-600' : 'text-amber-600';
      return <span className={`font-medium ${cls}`}>{item.status}</span>;
    }
    if (field.key === 'type') {
      return item.type === 'Entrée'
        ? <span className="inline-flex items-center gap-1 text-emerald-700 font-medium"><ArrowDownCircle className="w-3.5 h-3.5" /> Entrée</span>
        : <span className="inline-flex items-center gap-1 text-rose-600 font-medium"><ArrowUpCircle className="w-3.5 h-3.5" /> Sortie</span>;
    }
    if (field.key === 'active') {
      return <span className={item.active === 'Non' ? 'text-rose-600 font-medium' : 'text-emerald-700 font-medium'}>{item.active}</span>;
    }
    return item[field.key] || '—';
  }

  const activeModule = MODULES.find((m) => m.key === activeTab);
  const activeModuleColor = activeModule ? activeModule.color : 'slate';

  const currentFields = currentCollection ? FIELD_CONFIGS[currentCollection] : [];
  const currentColor = currentCollection === 'users' ? 'violet' : activeModuleColor;
  const c = COLOR_MAP[currentColor];

  const rows = currentCollection
    ? (data[currentCollection] || []).filter((item) => JSON.stringify(item).toLowerCase().includes(search.toLowerCase()))
    : [];

  const canWriteCurrent = currentCollection === 'users' ? isAdmin : (currentCollection ? getPermission(role, currentCollection) === 'write' : false);

  const visibleModules = MODULES.filter((m) => {
    if (m.key === 'dashboard') return true;
    return getPermission(role, m.key) !== 'none';
  });

  const totalStudents = data.students.length;
  const totalTeachers = data.teachers.length;
  const unjustified = data.absences.filter((a) => a.justified === 'Non').length;
  const avgGrade = data.grades.length
    ? (data.grades.reduce((s, g) => s + (parseFloat(g.note) || 0), 0) / data.grades.length).toFixed(2)
    : '—';
  const totalEntrees = data.finances.filter((f) => f.type === 'Entrée').reduce((s, f) => s + (parseFloat(f.amount) || 0), 0);
  const totalSorties = data.finances.filter((f) => f.type === 'Sortie').reduce((s, f) => s + (parseFloat(f.amount) || 0), 0);
  const solde = totalEntrees - totalSorties;
  const unpaidAmount = data.finances
    .filter((f) => f.type === 'Entrée' && f.status !== 'Payé')
    .reduce((s, f) => s + (parseFloat(f.amount) || 0), 0);

  if (authChecking) {
    return (
      <div className="min-h-screen bg-stone-100 flex items-center justify-center">
        <p className="text-stone-500 text-sm">Chargement…</p>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginScreen onLogin={handleLogin} schoolConfig={schoolConfig} />;
  }

  return (
    <div className="min-h-screen bg-stone-100 flex" style={{ fontFamily: "'Inter', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&display=swap');
        .font-display { font-family: 'Fraunces', serif; }
      `}</style>

      {/* Sidebar styled like a physical register's index tabs */}
      <aside className="w-60 bg-slate-900 text-stone-100 flex flex-col py-8 shrink-0">
        <div className="px-6 mb-8 flex items-center gap-3">
          {schoolConfig.logo ? (
            <img src={schoolConfig.logo} alt="Logo" className="w-9 h-9 rounded-full object-cover shrink-0 bg-white" />
          ) : (
            <GraduationCap className="w-8 h-8 text-amber-400 shrink-0" />
          )}
          <div>
            <h1 className="font-display text-base font-semibold leading-tight">{schoolConfig.name || 'Lycée'}</h1>
            <p className="text-xs text-stone-400">Registre administratif</p>
          </div>
        </div>
        <nav className="flex-1 flex flex-col gap-1 pr-4">
          {visibleModules.map((m) => {
            const Icon = m.icon;
            const active = activeTab === m.key;
            const mc = COLOR_MAP[m.color];
            return (
              <button
                key={m.key}
                onClick={() => switchTab(m.key)}
                className={`flex items-center gap-3 pl-6 pr-4 py-3 rounded-r-full text-sm font-medium transition-all ${
                  active ? `${mc.bg} text-white translate-x-2 shadow-lg` : 'text-stone-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="px-6 pt-4 mt-2 border-t border-slate-800">
          <p className="text-xs text-stone-500 mb-3">Année scolaire {schoolConfig.academicYear || '—'}</p>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center shrink-0">
              <UserIcon className="w-4 h-4 text-stone-200" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-stone-100 truncate">{currentUser.name}</p>
              <p className="text-xs text-stone-400 truncate">{currentUser.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium text-stone-300 hover:bg-slate-800 hover:text-white"
          >
            <LogOut className="w-3.5 h-3.5" /> Se déconnecter
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-8 overflow-auto">
        {saveError && (
          <div className="mb-4 px-4 py-2 rounded-md bg-rose-100 text-rose-700 text-sm">{saveError}</div>
        )}

        {loading ? (
          <p className="text-stone-500">Chargement du registre…</p>
        ) : activeTab === 'dashboard' ? (
          <div>
            <h2 className="font-display text-2xl font-semibold text-stone-800 mb-1">Tableau de bord</h2>
            <p className="text-sm text-stone-500 mb-6">Vue d'ensemble de l'établissement.</p>

            <p className="text-xs uppercase tracking-wide text-stone-400 font-semibold mb-2">Effectifs</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <StatCard label="Effectif total élèves" value={totalStudents} icon={GraduationCap} color="sky" />
              <StatCard label="Enseignants" value={totalTeachers} icon={Users} color="indigo" />
              <StatCard label="Moyenne générale" value={avgGrade === '—' ? '—' : `${avgGrade}/20`} icon={BookOpen} color="rose" />
              <StatCard label="Absences non justifiées" value={unjustified} icon={ClipboardX} color="amber" />
            </div>

            <p className="text-xs uppercase tracking-wide text-stone-400 font-semibold mb-2">Finances</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard label="Entrées totales" value={`${totalEntrees.toLocaleString('fr-FR')} CFA`} icon={ArrowDownCircle} color="emerald" />
              <StatCard label="Sorties totales" value={`${totalSorties.toLocaleString('fr-FR')} CFA`} icon={ArrowUpCircle} color="rose" />
              <StatCard label="Solde" value={`${solde.toLocaleString('fr-FR')} CFA`} icon={Scale} color={solde >= 0 ? 'emerald' : 'rose'} />
              <StatCard label="Montant dû (impayés)" value={`${unpaidAmount.toLocaleString('fr-FR')} CFA`} icon={Wallet} color="teal" />
            </div>
          </div>
        ) : activeTab === 'config' ? (
          <div>
            <h2 className="font-display text-2xl font-semibold text-stone-800 mb-1 flex items-center gap-2">
              <Settings className="w-6 h-6 text-violet-700" /> Configuration
            </h2>
            <p className="text-sm text-stone-500 mb-6">Données de l'établissement et habilitations des utilisateurs.</p>

            <div className="flex gap-2 mb-6 flex-wrap">
              <button
                onClick={() => switchConfigSubTab('school')}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border ${
                  configSubTab === 'school' ? 'bg-violet-700 text-white border-violet-700' : 'border-stone-300 text-stone-600 hover:bg-stone-50'
                }`}
              >
                <School className="w-4 h-4" /> Établissement
              </button>
              {isAdmin && (
                <button
                  onClick={() => switchConfigSubTab('habilitations')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border ${
                    configSubTab === 'habilitations' ? 'bg-violet-700 text-white border-violet-700' : 'border-stone-300 text-stone-600 hover:bg-stone-50'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" /> Habilitations
                </button>
              )}
              <button
                onClick={() => switchConfigSubTab('account')}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border ${
                  configSubTab === 'account' ? 'bg-violet-700 text-white border-violet-700' : 'border-stone-300 text-stone-600 hover:bg-stone-50'
                }`}
              >
                <Lock className="w-4 h-4" /> Mon compte
              </button>
            </div>

            {configSubTab === 'account' ? (
              <MyAccountPanel token={token} currentUser={currentUser} />
            ) : configSubTab === 'school' ? (
              <form onSubmit={saveSchoolConfig} className="bg-white rounded-lg border border-stone-200 p-6 max-w-2xl">
                <div className="mb-5">
                  <span className="block mb-2 text-sm font-medium text-stone-700">Logo de l'établissement</span>
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-lg border-2 border-dashed border-stone-300 flex items-center justify-center overflow-hidden bg-stone-50 shrink-0">
                      {schoolConfig.logo ? (
                        <img src={schoolConfig.logo} alt="Logo de l'établissement" className="w-full h-full object-cover" />
                      ) : (
                        <ImagePlus className="w-6 h-6 text-stone-300" />
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="inline-flex items-center gap-2 px-3 py-2 rounded-md border border-stone-300 text-sm font-medium text-stone-600 cursor-pointer hover:bg-stone-50 w-fit">
                        <ImagePlus className="w-4 h-4" />
                        {schoolConfig.logo ? 'Changer le logo' : 'Choisir un logo'}
                        <input type="file" accept="image/*" className="hidden" onChange={handleLogoChange} />
                      </label>
                      {schoolConfig.logo && (
                        <button type="button" onClick={removeLogo} className="inline-flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-rose-600 hover:bg-rose-50 w-fit">
                          <Trash className="w-4 h-4" /> Supprimer le logo
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="text-sm">
                    <span className="block mb-1 font-medium text-stone-700">Nom de l'établissement</span>
                    <input className="w-full border border-stone-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-700" value={schoolConfig.name} onChange={(e) => setSchoolConfig((p) => ({ ...p, name: e.target.value }))} />
                  </label>
                  <label className="text-sm">
                    <span className="block mb-1 font-medium text-stone-700">Année scolaire</span>
                    <input className="w-full border border-stone-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-700" value={schoolConfig.academicYear} onChange={(e) => setSchoolConfig((p) => ({ ...p, academicYear: e.target.value }))} />
                  </label>
                  <label className="text-sm md:col-span-2">
                    <span className="block mb-1 font-medium text-stone-700">Adresse</span>
                    <input className="w-full border border-stone-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-700" value={schoolConfig.address} onChange={(e) => setSchoolConfig((p) => ({ ...p, address: e.target.value }))} />
                  </label>
                  <label className="text-sm">
                    <span className="block mb-1 font-medium text-stone-700">Téléphone</span>
                    <input className="w-full border border-stone-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-700" value={schoolConfig.phone} onChange={(e) => setSchoolConfig((p) => ({ ...p, phone: e.target.value }))} />
                  </label>
                  <label className="text-sm">
                    <span className="block mb-1 font-medium text-stone-700">Email</span>
                    <input className="w-full border border-stone-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-700" value={schoolConfig.email} onChange={(e) => setSchoolConfig((p) => ({ ...p, email: e.target.value }))} />
                  </label>
                  <label className="text-sm md:col-span-2">
                    <span className="block mb-1 font-medium text-stone-700">Chef d'établissement</span>
                    <input className="w-full border border-stone-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-700" value={schoolConfig.director} onChange={(e) => setSchoolConfig((p) => ({ ...p, director: e.target.value }))} />
                  </label>
                  <label className="text-sm">
                    <span className="block mb-1 font-medium text-stone-700">Inspection d'Académie</span>
                    <input className="w-full border border-stone-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-700" value={schoolConfig.inspectionAcademie} onChange={(e) => setSchoolConfig((p) => ({ ...p, inspectionAcademie: e.target.value }))} />
                  </label>
                  <label className="text-sm">
                    <span className="block mb-1 font-medium text-stone-700">IEF (Inspection de l'Éducation et de la Formation)</span>
                    <input className="w-full border border-stone-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-700" value={schoolConfig.ief} onChange={(e) => setSchoolConfig((p) => ({ ...p, ief: e.target.value }))} />
                  </label>
                </div>
                <div className="flex items-center gap-3 mt-5">
                  {getPermission(role, 'config') === 'write' && (
                    <button type="submit" className="flex items-center gap-2 px-4 py-2 rounded-md text-white text-sm font-medium bg-violet-700 hover:opacity-90">
                      <Save className="w-4 h-4" /> Enregistrer
                    </button>
                  )}
                  {configSaved && <span className="text-emerald-700 text-sm flex items-center gap-1"><Check className="w-4 h-4" /> Enregistré</span>}
                </div>
              </form>
            ) : (
              <CollectionPanel
                collectionKey="users"
                title="Habilitations"
                fields={currentFields}
                rows={rows}
                data={data}
                color={c}
                search={search}
                setSearch={setSearch}
                formOpen={formOpen}
                openAddForm={openAddForm}
                openEditForm={openEditForm}
                closeForm={closeForm}
                handleSubmit={handleSubmit}
                editingId={editingId}
                error={error}
                renderField={renderField}
                renderCell={renderCell}
                confirmDeleteId={confirmDeleteId}
                setConfirmDeleteId={setConfirmDeleteId}
                handleDelete={handleDelete}
                colorKey={currentColor}
                canWrite={true}
              />
            )}
          </div>
        ) : (
          <CollectionPanel
            collectionKey={activeTab}
            title={activeModule.label}
            icon={activeModule.icon}
            fields={currentFields}
            rows={rows}
            data={data}
            color={c}
            search={search}
            setSearch={setSearch}
            formOpen={formOpen}
            openAddForm={openAddForm}
            openEditForm={openEditForm}
            closeForm={closeForm}
            handleSubmit={handleSubmit}
            editingId={editingId}
            error={error}
            renderField={renderField}
            renderCell={renderCell}
            confirmDeleteId={confirmDeleteId}
            setConfirmDeleteId={setConfirmDeleteId}
            handleDelete={handleDelete}
            colorKey={currentColor}
            onOpenBulletin={activeTab === 'students' ? (item) => setBulletinStudent(item) : undefined}
            onOpenCard={activeTab === 'students' ? (item) => setCardStudent(item) : undefined}
            canWrite={canWriteCurrent}
          />
        )}
      </main>

      {bulletinStudent && (
        <BulletinModal
          student={bulletinStudent}
          grades={data.grades.filter((g) => g.studentId === bulletinStudent.id)}
          schoolConfig={schoolConfig}
          onClose={() => setBulletinStudent(null)}
        />
      )}

      {cardStudent && (
        <CarteEleveModal
          student={cardStudent}
          schoolConfig={schoolConfig}
          onClose={() => setCardStudent(null)}
        />
      )}
    </div>
  );
}

function CollectionPanel({
  collectionKey, title, icon: Icon, fields, rows, color, search, setSearch, formOpen, openAddForm, openEditForm,
  closeForm, handleSubmit, editingId, error, renderField, renderCell, confirmDeleteId, setConfirmDeleteId,
  handleDelete, colorKey, onOpenBulletin, onOpenCard, canWrite = true,
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-stone-800 flex items-center gap-2">
            {Icon && <Icon className={`w-6 h-6 ${color.text}`} />}
            {title}
          </h2>
          <p className="text-sm text-stone-500 mt-1">{rows.length} enregistrement{rows.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher…"
              className="pl-9 pr-3 py-2 text-sm border border-stone-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-stone-400"
            />
          </div>
          {canWrite && (
            <button
              onClick={openAddForm}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-white text-sm font-medium ${color.bg} hover:opacity-90 transition-opacity`}
            >
              <Plus className="w-4 h-4" /> Ajouter
            </button>
          )}
        </div>
      </div>

      {!canWrite && (
        <div className="mb-4 px-4 py-2 rounded-md bg-stone-100 text-stone-500 text-xs flex items-center gap-2">
          <Lock className="w-3.5 h-3.5" /> Accès en lecture seule pour votre rôle.
        </div>
      )}

      {formOpen && (
        <form onSubmit={handleSubmit} className={`mb-6 p-5 rounded-lg border ${color.bgLight} border-stone-200`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-stone-800">{editingId ? "Modifier l'enregistrement" : 'Nouvel enregistrement'}</h3>
            <button type="button" onClick={closeForm} className="text-stone-500 hover:text-stone-800">
              <X className="w-5 h-5" />
            </button>
          </div>
          {error && <p className="text-rose-600 text-sm mb-3">{error}</p>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fields.map((f) => (
              <label key={f.key} className="text-sm">
                <span className="block mb-1 font-medium text-stone-700">
                  {f.key === 'password'
                    ? (editingId ? 'Nouveau mot de passe (laisser vide pour ne pas changer)' : 'Mot de passe')
                    : f.label}
                  {(f.required || (f.key === 'password' && !editingId)) && <span className="text-rose-500"> *</span>}
                </span>
                {renderField(f, colorKey)}
              </label>
            ))}
          </div>
          <div className="flex gap-2 mt-5">
            <button type="submit" className={`flex items-center gap-2 px-4 py-2 rounded-md text-white text-sm font-medium ${color.bg} hover:opacity-90`}>
              <Save className="w-4 h-4" /> Enregistrer
            </button>
            <button type="button" onClick={closeForm} className="px-4 py-2 rounded-md text-sm font-medium text-stone-600 border border-stone-300 hover:bg-stone-50">
              Annuler
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-lg border border-stone-200 overflow-hidden">
        {rows.length === 0 ? (
          <div className="p-10 text-center text-stone-500 text-sm">
            Aucun enregistrement pour l'instant. Ajoutez le premier avec le bouton « Ajouter ».
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50">
                {fields.filter((f) => f.key !== 'password').map((f) => (
                  <th key={f.key} className="text-left px-4 py-3 font-semibold text-stone-600">{f.label}</th>
                ))}
                <th className="text-right px-4 py-3 font-semibold text-stone-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => (
                <tr key={item.id} className="border-b border-stone-100 last:border-0 hover:bg-stone-50">
                  {fields.filter((f) => f.key !== 'password').map((f) => (
                    <td key={f.key} className="px-4 py-3 text-stone-700">{renderCell(item, f)}</td>
                  ))}
                  <td className="px-4 py-3 text-right">
                    {confirmDeleteId === item.id ? (
                      <span className="inline-flex items-center gap-2">
                        <span className="text-stone-500">Confirmer ?</span>
                        <button onClick={() => handleDelete(item.id)} className="text-rose-600 hover:text-rose-800">
                          <Check className="w-4 h-4" />
                        </button>
                        <button onClick={() => setConfirmDeleteId(null)} className="text-stone-400 hover:text-stone-600">
                          <X className="w-4 h-4" />
                        </button>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-3">
                        {onOpenBulletin && (
                          <button onClick={() => onOpenBulletin(item)} title="Générer le bulletin" className="text-stone-500 hover:text-indigo-700">
                            <FileText className="w-4 h-4" />
                          </button>
                        )}
                        {onOpenCard && (
                          <button onClick={() => onOpenCard(item)} title="Générer la carte élève" className="text-stone-500 hover:text-teal-700">
                            <CreditCard className="w-4 h-4" />
                          </button>
                        )}
                        {canWrite && (
                          <>
                            <button onClick={() => openEditForm(item)} className="text-stone-500 hover:text-slate-800">
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button onClick={() => setConfirmDeleteId(item.id)} className="text-stone-500 hover:text-rose-700">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color }) {
  const c = COLOR_MAP[color];
  return (
    <div className="bg-white rounded-lg border border-stone-200 p-5 flex items-center gap-4">
      <div className={`w-11 h-11 rounded-full ${c.bgLight} flex items-center justify-center shrink-0`}>
        <Icon className={`w-5 h-5 ${c.text}`} />
      </div>
      <div>
        <p className="text-2xl font-display font-semibold text-stone-800">{value}</p>
        <p className="text-xs text-stone-500">{label}</p>
      </div>
    </div>
  );
}

function LetterHead({ schoolConfig }) {
  return (
    <div className="flex items-center gap-4 border-b-2 border-stone-800 pb-4 mb-5">
      {schoolConfig.logo ? (
        <img src={schoolConfig.logo} alt="Logo" className="w-16 h-16 object-cover rounded shrink-0" />
      ) : (
        <div className="w-16 h-16 rounded bg-stone-100 flex items-center justify-center shrink-0">
          <GraduationCap className="w-8 h-8 text-stone-400" />
        </div>
      )}
      <div className="flex-1 text-sm leading-snug">
        {schoolConfig.inspectionAcademie && <p className="uppercase text-stone-600">Inspection d'Académie {schoolConfig.inspectionAcademie}</p>}
        {schoolConfig.ief && <p className="uppercase text-stone-600">IEF {schoolConfig.ief}</p>}
        <p className="font-display text-lg font-semibold text-stone-900">{schoolConfig.name || 'Lycée'}</p>
        {schoolConfig.address && <p className="text-stone-500">{schoolConfig.address}</p>}
        <p className="text-stone-500">
          {[schoolConfig.phone, schoolConfig.email].filter(Boolean).join(' · ')}
        </p>
      </div>
    </div>
  );
}

function BulletinModal({ student, grades, schoolConfig, onClose }) {
  const [semester, setSemester] = useState('Semestre 1');
  const filtered = grades.filter((g) => g.term === semester);
  const bySubject = {};
  filtered.forEach((g) => {
    if (!bySubject[g.subject]) bySubject[g.subject] = [];
    bySubject[g.subject].push(parseFloat(g.note) || 0);
  });
  const subjectRows = Object.keys(bySubject).sort().map((subject) => {
    const notes = bySubject[subject];
    const avg = notes.reduce((s, n) => s + n, 0) / notes.length;
    return { subject, notes, avg };
  });
  const overallAvg = subjectRows.length
    ? (subjectRows.reduce((s, r) => s + r.avg, 0) / subjectRows.length).toFixed(2)
    : null;

  return (
    <div className="fixed inset-0 bg-stone-900/50 flex items-center justify-center p-4 z-50 print:bg-white print:p-0">
      <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-auto print:max-h-none print:rounded-none print:max-w-none">
        <div className="flex items-center justify-between p-4 border-b border-stone-200 print:hidden">
          <h3 className="font-semibold text-stone-800">Bulletin de notes</h3>
          <button onClick={onClose} className="text-stone-500 hover:text-stone-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 flex items-center gap-3 print:hidden">
          <label className="text-sm font-medium text-stone-700">Période :</label>
          <select
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            className="border border-stone-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-700"
          >
            {SEMESTRES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <button
            onClick={() => window.print()}
            className="ml-auto flex items-center gap-2 px-4 py-2 rounded-md text-white text-sm font-medium bg-indigo-700 hover:opacity-90"
          >
            <Printer className="w-4 h-4" /> Imprimer
          </button>
        </div>

        <div className="print-area px-8 py-6">
          <LetterHead schoolConfig={schoolConfig} />
          <h2 className="text-center font-display text-xl font-semibold mb-1">Bulletin de notes — {semester}</h2>
          <p className="text-center text-sm text-stone-500 mb-6">Année scolaire {schoolConfig.academicYear || '—'}</p>

          <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm mb-6">
            <p><span className="text-stone-500">Élève : </span><span className="font-medium">{student.lastName} {student.firstName}</span></p>
            <p><span className="text-stone-500">Classe : </span><span className="font-medium">{student.className || '—'}</span></p>
            <p><span className="text-stone-500">Date de naissance : </span><span className="font-medium">{student.birthdate || '—'}</span></p>
          </div>

          {subjectRows.length === 0 ? (
            <p className="text-sm text-stone-500 italic">Aucune note enregistrée pour cette période.</p>
          ) : (
            <table className="w-full text-sm border border-stone-300 border-collapse">
              <thead>
                <tr className="bg-stone-100">
                  <th className="text-left px-3 py-2 border border-stone-300">Matière</th>
                  <th className="text-center px-3 py-2 border border-stone-300">Notes</th>
                  <th className="text-center px-3 py-2 border border-stone-300">Moyenne /20</th>
                </tr>
              </thead>
              <tbody>
                {subjectRows.map((r) => (
                  <tr key={r.subject}>
                    <td className="px-3 py-2 border border-stone-300">{r.subject}</td>
                    <td className="px-3 py-2 border border-stone-300 text-center">{r.notes.join(' · ')}</td>
                    <td className={`px-3 py-2 border border-stone-300 text-center font-semibold ${r.avg < 10 ? 'text-rose-600' : 'text-emerald-700'}`}>
                      {r.avg.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-stone-50">
                  <td className="px-3 py-2 border border-stone-300 font-semibold" colSpan={2}>Moyenne générale</td>
                  <td className="px-3 py-2 border border-stone-300 text-center font-bold">{overallAvg}/20</td>
                </tr>
              </tfoot>
            </table>
          )}

          <div className="flex justify-between mt-16 text-sm">
            <div className="text-center">
              <p className="mb-16">Le Professeur principal</p>
              <p className="border-t border-stone-400 pt-1 w-40">Signature</p>
            </div>
            <div className="text-center">
              <p className="mb-16">{schoolConfig.director ? `Le Chef d'établissement` : "Le Chef d'établissement"}</p>
              <p className="border-t border-stone-400 pt-1 w-40">{schoolConfig.director || 'Signature et cachet'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CarteEleveModal({ student, schoolConfig, onClose }) {
  return (
    <div className="fixed inset-0 bg-stone-900/50 flex items-center justify-center p-4 z-50 print:bg-white print:p-0">
      <div className="bg-white rounded-lg w-full max-w-md print:max-w-none print:rounded-none">
        <div className="flex items-center justify-between p-4 border-b border-stone-200 print:hidden">
          <h3 className="font-semibold text-stone-800">Carte élève</h3>
          <button onClick={onClose} className="text-stone-500 hover:text-stone-800">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 print:hidden">
          <button
            onClick={() => window.print()}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-md text-white text-sm font-medium bg-teal-700 hover:opacity-90"
          >
            <Printer className="w-4 h-4" /> Imprimer
          </button>
        </div>

        <div className="print-area p-6 flex justify-center">
          <div className="w-[340px] rounded-xl border-2 border-slate-800 overflow-hidden shadow-sm">
            <div className="bg-slate-900 text-white px-4 py-2 flex items-center gap-2">
              {schoolConfig.logo ? (
                <img src={schoolConfig.logo} alt="Logo" className="w-8 h-8 rounded-full object-cover bg-white" />
              ) : (
                <GraduationCap className="w-6 h-6 text-amber-400" />
              )}
              <div className="leading-tight">
                <p className="text-[11px] uppercase tracking-wide text-stone-300">Carte d'élève</p>
                <p className="text-sm font-display font-semibold">{schoolConfig.name || 'Lycée'}</p>
              </div>
            </div>
            <div className="p-4 flex gap-4">
              <div className="w-20 h-24 rounded bg-stone-100 border border-stone-300 flex items-center justify-center shrink-0">
                <Users className="w-8 h-8 text-stone-300" />
              </div>
              <div className="text-sm leading-snug flex-1">
                <p className="font-semibold text-stone-900">{student.lastName} {student.firstName}</p>
                <p className="text-stone-600">Classe : {student.className || '—'}</p>
                <p className="text-stone-600">Né(e) le : {student.birthdate || '—'}</p>
                <p className="text-stone-600">Année : {schoolConfig.academicYear || '—'}</p>
                <p className="text-stone-400 text-xs mt-1">N° {student.id.slice(-8)}</p>
              </div>
            </div>
            <div className="px-4 pb-3 flex items-center justify-between text-[11px] text-stone-500">
              <span>{schoolConfig.inspectionAcademie ? `IA ${schoolConfig.inspectionAcademie}` : ''}</span>
              <span>{schoolConfig.ief ? `IEF ${schoolConfig.ief}` : ''}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LoginScreen({ onLogin, schoolConfig }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await onLogin(email, password);
    } catch (err) {
      setError(err.message || 'Échec de la connexion');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-stone-100 flex items-center justify-center p-4" style={{ fontFamily: "'Inter', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&display=swap');
        .font-display { font-family: 'Fraunces', serif; }
      `}</style>
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-6">
          {schoolConfig.logo ? (
            <img src={schoolConfig.logo} alt="Logo" className="w-14 h-14 rounded-full object-cover mb-3" />
          ) : (
            <div className="w-14 h-14 rounded-full bg-slate-900 flex items-center justify-center mb-3">
              <GraduationCap className="w-7 h-7 text-amber-400" />
            </div>
          )}
          <h1 className="font-display text-xl font-semibold text-stone-800">{schoolConfig.name || 'Lycée'}</h1>
          <p className="text-sm text-stone-500">Registre administratif</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-stone-200 p-6">
          <h2 className="font-semibold text-stone-800 mb-4">Connexion</h2>
          {error && <p className="text-rose-600 text-sm mb-3">{error}</p>}
          <label className="text-sm block mb-3">
            <span className="block mb-1 font-medium text-stone-700">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border border-stone-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-700"
            />
          </label>
          <label className="text-sm block mb-4">
            <span className="block mb-1 font-medium text-stone-700">Mot de passe</span>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full border border-stone-300 rounded-md px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-slate-700"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </label>
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-md text-white text-sm font-medium bg-slate-900 hover:opacity-90 disabled:opacity-60"
          >
            {loading ? 'Connexion…' : 'Se connecter'}
          </button>
        </form>
      </div>
    </div>
  );
}

function MyAccountPanel({ token, currentUser }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess(false);
    if (newPassword !== confirmPassword) {
      setError('La confirmation ne correspond pas au nouveau mot de passe.');
      return;
    }
    if (newPassword.length < 6) {
      setError('Le nouveau mot de passe doit contenir au moins 6 caractères.');
      return;
    }
    setLoading(true);
    try {
      await apiChangePassword(token, currentPassword, newPassword);
      setSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.message || 'Échec du changement de mot de passe');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-lg border border-stone-200 p-6 max-w-md">
      <div className="mb-5 text-sm">
        <p className="text-stone-500">Connecté en tant que</p>
        <p className="font-medium text-stone-800">{currentUser.name} — {currentUser.role}</p>
        <p className="text-stone-500">{currentUser.email}</p>
      </div>
      <form onSubmit={handleSubmit}>
        <h3 className="font-semibold text-stone-800 mb-3">Changer mon mot de passe</h3>
        {error && <p className="text-rose-600 text-sm mb-3">{error}</p>}
        {success && <p className="text-emerald-700 text-sm mb-3 flex items-center gap-1"><Check className="w-4 h-4" /> Mot de passe mis à jour.</p>}
        <label className="text-sm block mb-3">
          <span className="block mb-1 font-medium text-stone-700">Mot de passe actuel</span>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
            className="w-full border border-stone-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-700"
          />
        </label>
        <label className="text-sm block mb-3">
          <span className="block mb-1 font-medium text-stone-700">Nouveau mot de passe</span>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            className="w-full border border-stone-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-700"
          />
        </label>
        <label className="text-sm block mb-4">
          <span className="block mb-1 font-medium text-stone-700">Confirmer le nouveau mot de passe</span>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            className="w-full border border-stone-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-700"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-md text-white text-sm font-medium bg-violet-700 hover:opacity-90 disabled:opacity-60"
        >
          <Save className="w-4 h-4" /> {loading ? 'Enregistrement…' : 'Mettre à jour'}
        </button>
      </form>
    </div>
  );
}
