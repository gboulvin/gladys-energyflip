// Entry point: SDK wiring only. Handlers are registered before connect().
import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from './src/config.js';
import { EnergyFlipClient } from './src/energyflip.js';
import { buildDiscoveredDevices, createPoller } from './src/devices/index.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();

let config = normalizeConfig();
let client = new EnergyFlipClient(config);
// Widget and scene handlers get the CURRENT client: it is replaced on config change.
const currentClient = () => client;

function applyConfig(raw) {
  config = normalizeConfig(raw);
  client = new EnergyFlipClient(config);
}

const pollDevice = createPoller();

gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> publishing discovered devices');
  await gladys.publishDiscoveredDevices(await buildDiscoveredDevices(gladys, client));
});

gladys.onPoll(async (device) => {
  await pollDevice(gladys, client, device, config);
});

// Configuration screen button: check the account credentials.
gladys.onAction('test_connection', async () => {
  const probe = new EnergyFlipClient(config);
  try {
    await probe.ensureReady();
  } catch (err) {
    return {
      en: `Connection failed: ${err.message}`,
      fr: `Connexion échouée : ${err.message}`,
      de: `Verbindung fehlgeschlagen: ${err.message}`,
      es: `Conexión fallida: ${err.message}`,
    };
  }
  return {
    en: 'Connected to EnergyFlip.',
    fr: 'Connecté à EnergyFlip.',
    de: 'Mit EnergyFlip verbunden.',
    es: 'Conectado a EnergyFlip.',
  };
});

for (const [key, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(key, (fields) =>
    handler(gladys, { fields, config, client: currentClient() }),
  );
}

for (const [key, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(key, (request) =>
    widget.get(gladys, { ...request, config, client: currentClient() }),
  );
  gladys.onWidgetAction(key, (actionKey, params, { settings }) =>
    widget.action(gladys, { actionKey, params, settings, config, client: currentClient() }),
  );
}

async function connectToCloud() {
  if (!config.username || !config.password) {
    await gladys.setConnectionStatus(false, {
      en: 'Enter your EnergyFlip username and password.',
      fr: "Saisissez l'identifiant et le mot de passe EnergyFlip.",
      de: 'Geben Sie Benutzername und Passwort von EnergyFlip ein.',
      es: 'Introduzca el usuario y la contraseña de EnergyFlip.',
    });
    return;
  }
  try {
    await gladys.publishDiscoveredDevices(await buildDiscoveredDevices(gladys, client));
    await gladys.setConnectionStatus(true);
  } catch (err) {
    logger.error('EnergyFlip connection failed', err.message);
    await gladys
      .setConnectionStatus(false, {
        en: 'Could not reach EnergyFlip, check your credentials.',
        fr: 'EnergyFlip est injoignable, vérifiez vos identifiants.',
        de: 'EnergyFlip nicht erreichbar, Zugangsdaten prüfen.',
        es: 'No se alcanza EnergyFlip, revise sus credenciales.',
      })
      .catch(() => {});
  }
  refreshWidgets(gladys);
}

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  applyConfig(newConfig);
  await connectToCloud();
});

gladys.on('connected', async () => {
  try {
    applyConfig(await gladys.getConfig());
    await connectToCloud();
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
  }
});

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info('Starting the EnergyFlip integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
