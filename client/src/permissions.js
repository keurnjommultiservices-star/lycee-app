export const PERMISSIONS = {
  'Administrateur': { students: 'write', teachers: 'write', grades: 'write', schedule: 'write', absences: 'write', finances: 'write', config: 'write' },
  'Direction':       { students: 'write', teachers: 'write', grades: 'write', schedule: 'write', absences: 'write', finances: 'write', config: 'read' },
  'Enseignant':      { students: 'read',  teachers: 'read',  grades: 'write', schedule: 'read',  absences: 'write', finances: 'none',  config: 'none' },
  'Secrétariat':     { students: 'write', teachers: 'write', grades: 'read',  schedule: 'write', absences: 'write', finances: 'write', config: 'none' },
  'Comptabilité':    { students: 'none',  teachers: 'none',  grades: 'none',  schedule: 'none',  absences: 'none',  finances: 'write', config: 'none' },
  'Vie scolaire':    { students: 'read',  teachers: 'read',  grades: 'none',  schedule: 'read',  absences: 'write', finances: 'none',  config: 'none' },
};

export function getPermission(role, collection) {
  if (!PERMISSIONS[role]) return 'none';
  return PERMISSIONS[role][collection] || 'none';
}
