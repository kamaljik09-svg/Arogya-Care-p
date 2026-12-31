// Health signals must never reach an AI provider without independently verified consent.
export function hasPersonalHealthPayload({ records, data, heartRate, sessionSteps } = {}) {
  return [records, data, heartRate, sessionSteps].some(value => value !== undefined && value !== null);
}
