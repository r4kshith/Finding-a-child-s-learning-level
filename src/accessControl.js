export const SIMULATED_ROLES = [
  { key: "head", label: "Authorised Head" },
  { key: "educator", label: "Educator (Non-Head)" },
  { key: "viewer", label: "Viewer (Non-Head)" },
];

const ROLE_LABEL_MAP = new Map(SIMULATED_ROLES.map((r) => [r.key, r.label]));

/**
 * Return the human-readable label for a simulated role key.
 * @param {string} roleKey
 */
export function getRoleLabel(roleKey) {
  return ROLE_LABEL_MAP.get(roleKey) || "Unknown Role";
}

/**
 * View/route-level access check for the Educator Monitoring view.
 * Only the simulated "head" (Authorised Head) role is permitted.
 * Prototype demonstration only — not production-secure.
 *
 * @param {string} role
 */
export function canAccessEducatorView(role) {
  return role === "head";
}

/**
 * Resolve view-level access decision and user-facing message for the
 * Educator Monitoring view.
 *
 * @param {string} role
 */
export function resolveEducatorViewAccess(role) {
  const roleLabel = getRoleLabel(role);
  if (canAccessEducatorView(role)) {
    return {
      allowed: true,
      role,
      roleLabel,
      message: `Access granted for ${roleLabel} (simulated prototype role).`,
    };
  }

  return {
    allowed: false,
    role,
    roleLabel,
    message:
      `Access denied: Educator Monitoring is restricted to the Authorised Head role. ` +
      `Current simulated role: ${roleLabel}. Switch to Authorised Head in the prototype role bar to view educator records. ` +
      `(Prototype demonstration only — not production-secure.)`,
  };
}
