import { UserRole } from '@/types';

export const STAFF_ROLES: readonly UserRole[] = [
  'cajero_vendedor',
  'encargado_almacen',
  'supervisor',
  'repartidor',
  'admin_general',
  'jefe_taller',
  'mecanico',
] as const;

export function isStaffRole(role: UserRole): boolean {
  return STAFF_ROLES.includes(role);
}

export function canManageInventory(role: UserRole): boolean {
  return role === 'admin_general' || role === 'supervisor' || role === 'encargado_almacen';
}

export function canManageWorkshop(role: UserRole): boolean {
  return role === 'admin_general' || role === 'supervisor' || role === 'jefe_taller' || role === 'mecanico';
}
