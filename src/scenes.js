// Scene actions, declared in the manifest `scene_actions` and keyed the same.
import { refresh } from './devices/energy.js';

export const SCENE_ACTIONS = {
  // Read the cloud now and hand the values to the following actions.
  async refresh_data(gladys, { client, config }) {
    const readings = await refresh(gladys, client, config);
    return {
      power_w: readings.electricity?.power_w ?? null,
      electricity_today_kwh: readings.electricity?.today ?? null,
      gas_today_m3: readings.gas?.today ?? null,
    };
  },
};
