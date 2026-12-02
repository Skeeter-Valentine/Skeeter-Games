// Emergency brake: when this month's Google Cloud bill reaches BRAKE_DOLLARS,
// turn billing off for the project so charges stop. Cloud Billing sends the
// budget's status to the "billing-brake" Pub/Sub topic about every 20 minutes
// (the budget has to be connected to that topic in Billing > Budgets & alerts).
//
// With billing off, Cloud Functions stop (leaderboards, gauntlet saving,
// sign-in extras, EPL pool); the games themselves keep working because the
// site is hosted on Netlify. To undo: Firebase console > Usage and billing >
// switch the project back to the Blaze plan (or link the billing account again
// in the Google Cloud console).
export const BRAKE_DOLLARS = 30;
export const BRAKE_TOPIC = 'billing-brake';

// The budget message: { costAmount, budgetAmount, currencyCode, ... }, where
// costAmount is the month's spend so far.
export function shouldBrake(message, limit = BRAKE_DOLLARS) {
  const cost = Number(message?.costAmount);
  return Number.isFinite(cost) && cost >= limit;
}
