export interface User {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  department: Department;
  permissions: Permission[];
  lastLogin?: string;
  isActive: boolean;
  twoFactorEnabled: boolean;
}

export type UserRole = 'admin' | 'analyst' | 'viewer';

export type Department = 
  | 'IT' 
  | 'Security' 
  | 'Compliance' 
  | 'Operations' 
  | 'Management';

export type Permission = 
  | 'view_dashboard'
  | 'view_alerts'
  | 'view_analytics'
  | 'view_incidents'
  | 'view_devices'
  | 'view_compliance'
  | 'create_alerts'
  | 'update_alerts'
  | 'delete_alerts'
  | 'create_incidents'
  | 'update_incidents'
  | 'delete_incidents'
  | 'manage_users'
  | 'manage_system'
  | 'view_logs'
  | 'export_data'
  | 'configure_ai_models'
  | 'manage_threat_intelligence';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  user: User;
  token: string;
  expiresAt: string;
}

export interface AuthError {
  error: string;
  code: string;
  details?: any[];
}

export interface ProfileUpdateRequest {
  firstName?: string;
  lastName?: string;
  email?: string;
}

export interface PasswordChangeRequest {
  currentPassword: string;
  newPassword: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface SessionToken {
  token: string;
  createdAt: string;
  expiresAt: string;
  deviceInfo: {
    userAgent: string;
    ipAddress: string;
    deviceType: string;
  };
}

export interface AuditLogEntry {
  action: string;
  timestamp: string;
  ipAddress?: string;
  userAgent?: string;
  details?: any;
}

// Role-based access control helpers
export const hasPermission = (user: User | null, permission: Permission): boolean => {
  if (!user) return false;
  return user.permissions.includes(permission);
};

export const hasRole = (user: User | null, role: UserRole): boolean => {
  if (!user) return false;
  return user.role === role;
};

export const canAccessDepartment = (user: User | null, department: Department): boolean => {
  if (!user) return false;
  if (user.role === 'admin') return true;
  return user.department === department;
};

// Default permissions for each role
export const DEFAULT_PERMISSIONS: Record<UserRole, Permission[]> = {
  admin: [
    'view_dashboard', 'view_alerts', 'view_analytics', 'view_incidents',
    'view_devices', 'view_compliance', 'create_alerts', 'update_alerts',
    'delete_alerts', 'create_incidents', 'update_incidents', 'delete_incidents',
    'manage_users', 'manage_system', 'view_logs', 'export_data',
    'configure_ai_models', 'manage_threat_intelligence'
  ],
  analyst: [
    'view_dashboard', 'view_alerts', 'view_analytics', 'view_incidents',
    'view_devices', 'view_compliance', 'create_alerts', 'update_alerts',
    'create_incidents', 'update_incidents', 'view_logs', 'export_data'
  ],
  viewer: [
    'view_dashboard', 'view_alerts', 'view_analytics', 'view_incidents',
    'view_devices', 'view_compliance'
  ]
}; 