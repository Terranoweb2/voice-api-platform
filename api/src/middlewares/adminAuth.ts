import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const JWT_ADMIN_SECRET = process.env.JWT_ADMIN_SECRET || 'admin-secret-key-change-in-production';

export interface AdminRequest extends Request {
  admin?: {
    id: string;
    email: string;
    username: string;
    role: string;
    permissions?: any;
  };
}

/**
 * Middleware: Authentifier un administrateur via JWT
 */
export const authenticateAdmin = async (
  req: AdminRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    // Récupérer le token depuis le header Authorization
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Token d\'authentification manquant',
        message: 'Veuillez fournir un token dans le header Authorization: Bearer <token>',
      });
    }

    const token = authHeader.substring(7); // Retirer "Bearer "

    // Vérifier et décoder le token
    let decoded: any;
    try {
      decoded = jwt.verify(token, JWT_ADMIN_SECRET);
    } catch (err: any) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
          error: 'Token expiré',
          message: 'Votre session a expiré. Veuillez vous reconnecter.',
        });
      }
      return res.status(401).json({
        error: 'Token invalide',
        message: 'Le token fourni n\'est pas valide.',
      });
    }

    // Vérifier que c'est un token admin
    if (decoded.type !== 'admin') {
      return res.status(403).json({
        error: 'Accès refusé',
        message: 'Ce token n\'est pas un token administrateur.',
      });
    }

    // Récupérer l'admin depuis la base de données
    const admin = await prisma.admin.findUnique({
      where: { id: decoded.adminId },
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        permissions: true,
        isActive: true,
      },
    });

    if (!admin) {
      return res.status(404).json({
        error: 'Administrateur non trouvé',
        message: 'Le compte administrateur associé à ce token n\'existe plus.',
      });
    }

    // Vérifier que le compte est actif
    if (!admin.isActive) {
      return res.status(403).json({
        error: 'Compte désactivé',
        message: 'Votre compte administrateur a été désactivé.',
      });
    }

    // Attacher les infos admin à la requête
    req.admin = {
      id: admin.id,
      email: admin.email,
      username: admin.username,
      role: admin.role,
      permissions: admin.permissions,
    };

    next();
  } catch (error: any) {
    console.error('Admin authentication error:', error);
    return res.status(500).json({
      error: 'Erreur d\'authentification',
      details: error.message,
    });
  }
};

/**
 * Middleware: Vérifier que l'admin est un super administrateur
 */
export const requireSuperAdmin = (
  req: AdminRequest,
  res: Response,
  next: NextFunction
) => {
  if (!req.admin) {
    return res.status(401).json({
      error: 'Non authentifié',
      message: 'Vous devez être connecté en tant qu\'administrateur.',
    });
  }

  if (req.admin.role !== 'superadmin') {
    return res.status(403).json({
      error: 'Accès refusé',
      message: 'Cette action nécessite les privilèges de super administrateur.',
      requiredRole: 'superadmin',
      currentRole: req.admin.role,
    });
  }

  next();
};

/**
 * Middleware: Vérifier qu'un admin a une permission spécifique
 */
export const requirePermission = (resource: string, action: string) => {
  return (req: AdminRequest, res: Response, next: NextFunction) => {
    if (!req.admin) {
      return res.status(401).json({
        error: 'Non authentifié',
      });
    }

    // Super admin a toutes les permissions
    if (req.admin.role === 'superadmin') {
      return next();
    }

    // Vérifier les permissions
    const permissions = req.admin.permissions as any;

    if (!permissions || !permissions[resource]) {
      return res.status(403).json({
        error: 'Permission refusée',
        message: `Vous n'avez pas accès à la ressource: ${resource}`,
      });
    }

    const resourcePermissions = permissions[resource];

    if (!Array.isArray(resourcePermissions) || !resourcePermissions.includes(action)) {
      return res.status(403).json({
        error: 'Permission refusée',
        message: `Vous n'avez pas la permission ${action} sur ${resource}`,
        required: `${resource}.${action}`,
      });
    }

    next();
  };
};

/**
 * Middleware: Vérifier le rôle minimum requis
 */
export const requireRole = (minRole: 'superadmin' | 'admin' | 'moderator' | 'support') => {
  const roleHierarchy = {
    superadmin: 4,
    admin: 3,
    moderator: 2,
    support: 1,
  };

  return (req: AdminRequest, res: Response, next: NextFunction) => {
    if (!req.admin) {
      return res.status(401).json({
        error: 'Non authentifié',
      });
    }

    const userRoleLevel = roleHierarchy[req.admin.role as keyof typeof roleHierarchy] || 0;
    const requiredRoleLevel = roleHierarchy[minRole];

    if (userRoleLevel < requiredRoleLevel) {
      return res.status(403).json({
        error: 'Rôle insuffisant',
        message: `Cette action nécessite au minimum le rôle: ${minRole}`,
        requiredRole: minRole,
        currentRole: req.admin.role,
      });
    }

    next();
  };
};
