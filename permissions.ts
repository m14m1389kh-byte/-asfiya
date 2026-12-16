export type PermissionSession = {
  role: string;
  permissions: string[];
};

export function hasPermission(session: PermissionSession | null, permission: string) {
  if (!session) return false;
  if (session.role === "super-admin" || session.permissions.includes("*")) return true;
  if (session.permissions.includes(permission)) return true;
  const wildcard = permission.split(".")[0] + ".*";
  return session.permissions.includes(wildcard);
}
