import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { db } from '../db';

// Require secure JWT Secret
const RUNTIME_SECRET = crypto.randomBytes(32).toString('hex');
const JWT_SECRET = process.env.JWT_SECRET || RUNTIME_SECRET;

if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production') {
  console.error('[Security Warning] JWT_SECRET environment variable is not defined in production. Using high-entropy runtime secret.');
}

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    organizationId: string;
    email: string;
    role: string;
    name: string;
  };
  apiKey?: {
    id: string;
    organizationId: string;
    scopes: string[];
    name: string;
  };
}

/**
 * Hash plain password with bcrypt salt (cost factor 10)
 */
export async function hashPassword(password: string): Promise<string> {
  if (!password) throw new Error('Password is required for hashing');
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

/**
 * Verify plain password against stored bcrypt hash
 */
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  if (!password || !hash) return false;
  return bcrypt.compare(password, hash);
}

/**
 * Generates signed JSON Web Token (JWT)
 */
export function generateToken(payload: { id: string; organizationId: string; email: string; role: string; name: string }): string {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: '7d',
    issuer: 'veyrivo-recommendai',
    audience: payload.organizationId
  });
}

/**
 * Verifies signed JWT
 */
export function verifyToken(token: string): any {
  try {
    return jwt.verify(token, JWT_SECRET, { issuer: 'veyrivo-recommendai' });
  } catch {
    return null;
  }
}

/**
 * Express Middleware: Authenticates JWT token from Authorization header or X-API-Key header
 */
export function authenticateJWT(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  const apiKeyHeader = req.headers['x-api-key'] as string;

  // 1. Check API Key
  if (apiKeyHeader) {
    const key = Array.from(db.apiKeys.values()).find(k => k.key === apiKeyHeader && k.status === 'ACTIVE');
    if (key) {
      req.apiKey = {
        id: key.id,
        organizationId: key.organizationId,
        scopes: key.scopes || [],
        name: key.name
      };
      key.lastUsedAt = new Date().toISOString();
      return next();
    } else {
      return res.status(401).json({ success: false, error: 'Invalid or revoked API Key.' });
    }
  }

  // 2. Check Bearer JWT Token
  if (!authHeader) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required. Provide Authorization: Bearer <token> or X-API-Key header.'
    });
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || (parts[0] !== 'Bearer' && parts[0] !== 'Token')) {
    return res.status(401).json({ success: false, error: 'Invalid authorization format. Format: Bearer <token>' });
  }

  const decoded = verifyToken(parts[1]);
  if (!decoded) {
    return res.status(401).json({ success: false, error: 'Invalid or expired JWT token.' });
  }

  req.user = decoded;
  next();
}

/**
 * Express Middleware: Enforces minimum user role (e.g. Admin, SuperAdmin, Business)
 */
export function requireRole(...allowedRoles: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (req.apiKey) {
      // API keys with admin scopes are permitted for administrative tasks
      if (req.apiKey.scopes.includes('admin:models') || req.apiKey.scopes.includes('admin:batch') || req.apiKey.scopes.includes('admin:all')) {
        return next();
      }
    }

    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Authentication required.' });
    }

    const userRole = req.user.role?.toLowerCase();
    const isAllowed = allowedRoles.some(r => r.toLowerCase() === userRole);

    if (!isAllowed) {
      return res.status(403).json({
        success: false,
        error: `Access forbidden. Required role: [${allowedRoles.join(', ')}]. Current role: ${req.user.role}`
      });
    }

    next();
  };
}

/**
 * Express Middleware: Enforces strict Multi-Tenant Data Isolation
 * Prevents unauthorized tenant hopping across organizations.
 */
export function enforceTenantAccess(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const targetOrgId = (req.headers['x-organization-id'] as string) || (req.query.organizationId as string) || (req.body && req.body.organizationId);

  if (!targetOrgId) {
    return next();
  }

  // If using API Key, must belong to matching organization
  if (req.apiKey) {
    if (req.apiKey.organizationId !== targetOrgId) {
      return res.status(403).json({
        success: false,
        error: `Tenant access denied. API key belongs to '${req.apiKey.organizationId}', not '${targetOrgId}'.`
      });
    }
    return next();
  }

  // If using User JWT
  if (req.user) {
    const isSuperAdmin = req.user.role?.toLowerCase() === 'superadmin';
    if (!isSuperAdmin && req.user.organizationId !== targetOrgId) {
      return res.status(403).json({
        success: false,
        error: `Tenant access denied. User belongs to '${req.user.organizationId}', not '${targetOrgId}'.`
      });
    }
  }

  next();
}

/**
 * Convenience middleware for Admin-only routes
 */
export const requireAdmin = requireRole('Admin', 'SuperAdmin');
