// -----------------------------------------------------------------------------
// Device: the EnergyFlip meter of the account. One device per customer; its
// external id is built from the customer id the platform gives (never a label).
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'energy' });

export const DEVICE_TYPE = 'meter';
export const HIGH_POWER_TRIGGER = 'high_power';

// Feature keys: stored by Gladys forever, never rename.
export const FEATURE = {
  POWER: 'electricity-power',
  ELECTRICITY_TODAY: 'electricity-today',
  ELECTRICITY_MONTH: 'electricity-month',
  GAS_TODAY: 'gas-today',
  GAS_MONTH: 'gas-month',
};

const feature = (ids, key, name, category, type, unit, max) => ({
  name,
  external_id: ids.feature(key),
  category,
  type,
  ...(unit ? { unit } : {}),
  min: 0,
  max,
  read_only: true,
  has_feedback: false,
  keep_history: true,
});

export function buildDevice(gladys, customerId) {
  const ids = gladys.externalIds(DEVICE_TYPE, String(customerId));
  const { ENERGY_SENSOR, VOLUME_SENSOR } = DEVICE_FEATURE_CATEGORIES;
  return {
    name: 'EnergyFlip',
    external_id: ids.device,
    should_poll: true,
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: [
      feature(
        ids,
        FEATURE.POWER,
        'Electricity power',
        ENERGY_SENSOR,
        DEVICE_FEATURE_TYPES.ENERGY_SENSOR.POWER,
        DEVICE_FEATURE_UNITS.WATT,
        100000,
      ),
      feature(
        ids,
        FEATURE.ELECTRICITY_TODAY,
        'Electricity today',
        ENERGY_SENSOR,
        DEVICE_FEATURE_TYPES.ENERGY_SENSOR.DAILY_CONSUMPTION,
        DEVICE_FEATURE_UNITS.KILOWATT_HOUR,
        1000,
      ),
      feature(
        ids,
        FEATURE.ELECTRICITY_MONTH,
        'Electricity this month',
        ENERGY_SENSOR,
        DEVICE_FEATURE_TYPES.ENERGY_SENSOR.ENERGY,
        DEVICE_FEATURE_UNITS.KILOWATT_HOUR,
        100000,
      ),
      // Gas is a volume in m³: the SDK has no such unit, it is documented.
      feature(
        ids,
        FEATURE.GAS_TODAY,
        'Gas today (m³)',
        VOLUME_SENSOR,
        DEVICE_FEATURE_TYPES.VOLUME_SENSOR.DECIMAL,
        null,
        1000,
      ),
      feature(
        ids,
        FEATURE.GAS_MONTH,
        'Gas this month (m³)',
        VOLUME_SENSOR,
        DEVICE_FEATURE_TYPES.VOLUME_SENSOR.DECIMAL,
        null,
        100000,
      ),
    ],
  };
}

// Last published values, read by the widget and the scene action.
export const latest = { readings: null, at: null, error: null };

let previousPower = null;

/**
 * Read the cloud, publish the states and fire `high_power` on the upward
 * crossing of the threshold (one event per crossing, never one per poll).
 */
export async function refresh(gladys, client, config) {
  let readings;
  try {
    readings = await client.readings();
  } catch (err) {
    latest.error = err.message;
    throw err;
  }
  latest.readings = readings;
  latest.at = Date.now();
  latest.error = null;

  const ids = gladys.externalIds(DEVICE_TYPE, client.customerId);
  const values = [
    [FEATURE.POWER, readings.electricity?.power_w],
    [FEATURE.ELECTRICITY_TODAY, readings.electricity?.today],
    [FEATURE.ELECTRICITY_MONTH, readings.electricity?.month],
    [FEATURE.GAS_TODAY, readings.gas?.today],
    [FEATURE.GAS_MONTH, readings.gas?.month],
  ];
  const states = values
    .filter(([, value]) => typeof value === 'number' && Number.isFinite(value))
    .map(([key, state]) => ({ device_feature_external_id: ids.feature(key), state }));
  if (states.length > 0) {
    await gladys.publishStates(states);
  }

  const power = readings.electricity?.power_w;
  if (typeof power === 'number') {
    const threshold = config.power_alert_w;
    if (
      threshold > 0 &&
      power >= threshold &&
      (previousPower === null || previousPower < threshold)
    ) {
      logger.info(`Power ${power} W reached the threshold ${threshold} W`);
      await gladys.publishSceneEvent(HIGH_POWER_TRIGGER, { device: ids.device, power });
    }
    previousPower = power;
  }
  return readings;
}

export function resetState() {
  previousPower = null;
  latest.readings = null;
  latest.at = null;
  latest.error = null;
}
