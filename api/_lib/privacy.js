// Health signals must never reach an AI provider without independently verified consent.
export function hasPersonalHealthPayload({ records, data, heartRate, sessionSteps } = {}) {
  return [records, data, heartRate, sessionSteps].some(value => value !== undefined && value !== null);
}

export function hasAiSharingConsent(body, storedConsent) {
  return body?.aiSharing === true
    && storedConsent?.aiSharing === true
    && storedConsent?.healthData === true;
}
