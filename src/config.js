// Defaults mirror the `default` values of the manifest `config_schema`.
export const DEFAULT_CONFIG = {
  username: '',
  password: '',
  poll_frequency: 300,
  // Power (W) above which the `high_power` scene trigger fires; 0 disables it.
  power_alert_w: 5000,
  // Reserved key: the integration is cloud only, so Gladys shows no choice.
  GLADYS_PREFER_LOCAL: true,
};

/**
 * Merge the user config with the defaults and force the types.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    username: String(raw.username ?? '').trim(),
    password: String(raw.password ?? ''),
    poll_frequency: Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency),
    power_alert_w: Number(raw.power_alert_w ?? DEFAULT_CONFIG.power_alert_w),
    GLADYS_PREFER_LOCAL: raw.GLADYS_PREFER_LOCAL !== false,
  };
}
