import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PERMISSIONS, getPermission } from './permissions.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

const COLLECTIONS = ['students', 'teachers', 'grades', 'schedule', 'absences', 'finances', 'users'];

const DEFAULT_SCHOOL_CONFIG = {
  name: 'Lycée Jean Moulin',
  address: '',
  phone: '',
  email: '',
  director: '',
  academicYear: '2026–2027',
  logo: '',
  inspectionAcademie: '',
  ief: '',
};

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  console.warn('\n⚠️  JWT_SECRET n\'est pas défini dans les variables d\'environnement.');
  console.warn('   Une valeur temporaire est utilisée pour ce démarrage — définissez JWT_SECRET avant de déployer en production.\n');
}
const EFFECTIVE_JWT_SECRET = JWT_SECRET || 'dev-only-insecure-secret-change-me';
const TOKEN_EXPIRY = '12h';

function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    const initial = { schoolConfig: { ...DEFAULT_SCHOOL_CONFIG } };
    COLLECTIONS.forEach((c) => {
      initial[c] = [];
    });
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2));
  }
  // Bootstrap: create a first Administrateur account if none exists yet.
  const db = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
  if (!Array.isArray(db.users) || db.users.length === 0) {
    const email = process.env.ADMIN_EMAIL || 'admin@lycee.local';
    const password = process.env.ADMIN_PASSWORD || 'admin1234';
    const passwordHash = bcrypt.hashSync(password, 10);
    db.users = [{
      id: `${Date.now()}-admin`,
      name: 'Administrateur',
      email,
      role: 'Administrateur',
      active: 'Oui',
      passwordHash,
    }];
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
    console.warn('\n🔐 Compte administrateur initial créé :');
    console.warn(`   Email : ${email}`);
    console.warn(`   Mot de passe : ${password}`);
    console.warn('   ⚠️  Connectez-vous puis changez ce mot de passe immédiatement (Configuration → Mon compte).\n');
  }
}

function readDb() {
  ensureDb();
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
}

let writeQueue = Promise.resolve();
function writeDb(db) {
  writeQueue = writeQueue.then(() => fs.promises.writeFile(DB_PATH, JSON.stringify(db, null, 2)));
  return writeQueue;
}

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...rest } = user;
  return rest;
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

// --- Auth middleware ---
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Authentification requise' });
  try {
    const payload = jwt.verify(token, EFFECTIVE_JWT_SECRET);
    req.authUser = payload; // { id, role }
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Session invalide ou expirée' });
  }
}

function getCurrentUserRecord(req) {
  const db = readDb();
  return (db.users || []).find((u) => u.id === req.authUser.id) || null;
}

// --- Auth routes ---
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Email et mot de passe requis' });
  const db = readDb();
  const user = (db.users || []).find((u) => (u.email || '').toLowerCase() === String(email).toLowerCase());
  if (!user) return res.status(401).json({ error: 'Identifiants incorrects' });
  if (user.active === 'Non') return res.status(403).json({ error: 'Ce compte est désactivé. Contactez un administrateur.' });
  if (!user.passwordHash || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Identifiants incorrects' });
  }
  const token = jwt.sign({ id: user.id, role: user.role }, EFFECTIVE_JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
  res.json({ token, user: sanitizeUser(user) });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  const user = getCurrentUserRecord(req);
  if (!user) return res.status(401).json({ error: 'Utilisateur introuvable' });
  res.json({ user: sanitizeUser(user) });
});

app.put('/api/auth/password', requireAuth, (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) return res.status(400).json({ error: 'Mot de passe actuel et nouveau mot de passe requis' });
  if (String(newPassword).length < 6) return res.status(400).json({ error: 'Le nouveau mot de passe doit contenir au moins 6 caractères' });
  const db = readDb();
  const user = (db.users || []).find((u) => u.id === req.authUser.id);
  if (!user) return res.status(401).json({ error: 'Utilisateur introuvable' });
  if (!bcrypt.compareSync(currentPassword, user.passwordHash)) {
    return res.status(400).json({ error: 'Mot de passe actuel incorrect' });
  }
  user.passwordHash = bcrypt.hashSync(newPassword, 10);
  writeDb(db).then(() => res.json({ ok: true })).catch(() => res.status(500).json({ error: "Échec de l'écriture sur le disque" }));
});

app.get('/api/health', (req, res) => res.json({ ok: true }));

// --- Collections (protected) ---
app.get('/api/collections/:name', requireAuth, (req, res) => {
  const { name } = req.params;
  if (!COLLECTIONS.includes(name)) return res.status(404).json({ error: 'Collection inconnue' });
  if (name === 'users' && req.authUser.role !== 'Administrateur') {
    return res.status(403).json({ error: 'Accès réservé aux administrateurs' });
  }
  if (name !== 'users' && getPermission(req.authUser.role, name) === 'none') {
    return res.status(403).json({ error: 'Accès non autorisé pour votre rôle' });
  }
  const db = readDb();
  const rows = db[name] || [];
  res.json(name === 'users' ? rows.map(sanitizeUser) : rows);
});

app.put('/api/collections/:name', requireAuth, async (req, res) => {
  const { name } = req.params;
  if (!COLLECTIONS.includes(name)) return res.status(404).json({ error: 'Collection inconnue' });
  if (!Array.isArray(req.body)) return res.status(400).json({ error: 'Le corps de la requête doit être un tableau' });

  if (name === 'users') {
    if (req.authUser.role !== 'Administrateur') {
      return res.status(403).json({ error: 'Accès réservé aux administrateurs' });
    }
    const db = readDb();
    const existing = db.users || [];
    const nextUsers = [];
    for (const incoming of req.body) {
      const prior = existing.find((u) => u.id === incoming.id);
      const { password, ...rest } = incoming;
      if (password) {
        rest.passwordHash = bcrypt.hashSync(password, 10);
      } else if (prior) {
        rest.passwordHash = prior.passwordHash;
      } else {
        return res.status(400).json({ error: 'Un mot de passe est requis pour un nouvel utilisateur.' });
      }
      nextUsers.push(rest);
    }
    db.users = nextUsers;
    try {
      await writeDb(db);
      return res.json({ ok: true });
    } catch (e) {
      return res.status(500).json({ error: "Échec de l'écriture sur le disque" });
    }
  }

  if (getPermission(req.authUser.role, name) !== 'write') {
    return res.status(403).json({ error: 'Accès en écriture non autorisé pour votre rôle' });
  }
  const db = readDb();
  db[name] = req.body;
  try {
    await writeDb(db);
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: "Échec de l'écriture sur le disque" });
  }
});

// --- School config (protected) ---
app.get('/api/config', requireAuth, (req, res) => {
  const db = readDb();
  res.json({ ...DEFAULT_SCHOOL_CONFIG, ...(db.schoolConfig || {}) });
});

app.put('/api/config', requireAuth, async (req, res) => {
  if (getPermission(req.authUser.role, 'config') !== 'write') {
    return res.status(403).json({ error: 'Accès en écriture non autorisé pour votre rôle' });
  }
  const db = readDb();
  db.schoolConfig = { ...db.schoolConfig, ...req.body };
  try {
    await writeDb(db);
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: "Échec de l'écriture sur le disque" });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Serveur de gestion du lycée démarré sur le port ${PORT}`);
});
