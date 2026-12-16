// Device registry: the account's meter, plus the poll dispatcher.

import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { DEVICE_TYPE, HIGH_POWER_TRIGGER, buildDevice, refresh } from './energy.js';

// Every scene trigger key the code fires: each must be declared in the manifest.
export const SCENE_TRIGGER_KEYS = [HIGH_POWER_TRIGGER];

/** Discovery payload: logs in, then builds the device from the customer id. */
export async function buildDiscoveredDevices(gladys, client) {
  await client.ensureReady();
  return [buildDevice(gladys, client.customerId)];
}

// Gladys' poll ticks drift: a read due within the next half-minute runs now.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

/**
 * Create the `onPoll` dispatcher, applying the user's refresh interval by
 * skipping the minute polls in between. Resolves `true` when read.
 */
export function createPoller() {
  let lastRead;
  return async function pollDevice(gladys, client, device, config) {
    if (
      !client.customerId ||
      device.external_id !== buildDevice(gladys, client.customerId).external_id
    ) {
      return false;
    }
    const now = Date.now();
    if (
      lastRead !== undefined &&
      now - lastRead < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
    ) {
      return false;
    }
    await refresh(gladys, client, config);
    lastRead = now;
    return true;
  };
}

export { DEVICE_TYPE };
