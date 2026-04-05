export const DEMO_HOUSEHOLD_ID = 'demo-household';
export const DEMO_USER_EMAIL = 'demo@pantry.local';

export function getDemoSession() {
  return {
    householdId: DEMO_HOUSEHOLD_ID,
    email: DEMO_USER_EMAIL,
  };
}
