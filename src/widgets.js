// Dashboard widget: live tiles bound to the meter features, plus a refresh button.

import { WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { FEATURE, latest, refresh } from './devices/energy.js';

export const ENERGY_STATUS_WIDGET = 'energy_status';
const REFRESH_ACTION = 'refresh';

export const WIDGETS = {
  [ENERGY_STATUS_WIDGET]: {
    async get(gladys, { client }) {
      const connected = Boolean(client.customerId) && !latest.error;
      const components = [];
      if (client.customerId) {
        const ids = gladys.externalIds('meter', client.customerId);
        const tiles = [
          [FEATURE.POWER, { en: 'Power', fr: 'Puissance', de: 'Leistung', es: 'Potencia' }, 'zap'],
          [
            FEATURE.ELECTRICITY_TODAY,
            { en: 'Electricity today', fr: 'Électricité jour', de: 'Strom heute', es: 'Luz hoy' },
            'sun',
          ],
          [
            FEATURE.GAS_TODAY,
            { en: 'Gas today', fr: 'Gaz du jour', de: 'Gas heute', es: 'Gas hoy' },
            'flame',
          ],
        ];
        for (const [key, label, icon] of tiles) {
          components.push({ type: 'value', label, icon, device_feature: ids.feature(key) });
        }
      }
      components.push({
        type: 'status',
        items: [
          {
            label: {
              en: 'EnergyFlip cloud',
              fr: 'Cloud EnergyFlip',
              de: 'EnergyFlip-Cloud',
              es: 'Nube EnergyFlip',
            },
            icon: 'cloud',
            value: connected
              ? { en: 'Connected', fr: 'Connecté', de: 'Verbunden', es: 'Conectado' }
              : {
                  en: 'Not connected',
                  fr: 'Non connecté',
                  de: 'Nicht verbunden',
                  es: 'No conectado',
                },
            color: connected ? WIDGET_COLORS.SUCCESS : WIDGET_COLORS.DANGER,
          },
        ],
      });
      components.push({
        type: 'button',
        label: { en: 'Refresh', fr: 'Rafraîchir', de: 'Aktualisieren', es: 'Actualizar' },
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: REFRESH_ACTION },
      });
      return { ttl_seconds: 300, components };
    },

    async action(gladys, { actionKey, client, config }) {
      if (actionKey !== REFRESH_ACTION) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      await refresh(gladys, client, config);
      return { en: 'Updated', fr: 'Mis à jour', de: 'Aktualisiert', es: 'Actualizado' };
    },
  },
};

export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
