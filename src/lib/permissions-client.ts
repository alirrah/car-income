import { Permission } from "@prisma/client";

export function hasPermission(
  permissions: Permission[] | undefined,
  required: Permission | Permission[],
): boolean {
  if (!permissions?.length) return false;
  const needed = Array.isArray(required) ? required : [required];
  return needed.every((p) => permissions.includes(p));
}
