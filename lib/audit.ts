import AuditLog from '@/lib/models/AuditLog';

export async function logAudit(userId: string, action: string, details?: string, ip?: string) {
  try {
    await AuditLog.create({
      userId,
      action,
      details,
      ip,
    });
  } catch (error) {
    console.error('Audit log failed:', error);
    // Don't fail the request if audit logging fails
  }
}
