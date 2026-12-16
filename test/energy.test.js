import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { EnergyFlipClient, EnergyFlipAuthError } from '../src/energyflip.js';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';
import { buildDiscoveredDevices, createPoller } from '../src/devices/index.js';
import { buildDevice, refresh, resetState, HIGH_POWER_TRIGGER } from '../src/devices/energy.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { WIDGETS, ENERGY_STATUS_WIDGET } from '../src/widgets.js';

const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });

// Fake EnergyFlip cloud; `power` (kW) can be changed between reads.
function fakeCloud(state = { power: 1.5 }) {
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push(url);
    if (url.endsWith('/oauth2/v1/token')) {
      return options.body.get('password') === 'good'
        ? json({ access_token: 'tok' })
        : json({}, 401);
    }
    if (url.endsWith('/customers/overview')) {
      return json({
        data: {
          customerSummary: {
            sessionIdentifiers: { customerId: 42 },
            sources: [
              { type: 'electricity', source: 'e1' },
              { type: 'gas', source: 'g1' },
            ],
          },
        },
      });
    }
    return json({
      data: {
        actuals: [
          {
            type: 'electricity',
            measurements: [
              { time: '2026-01-01T10:00:00', value: 9 },
              { time: '2026-01-01T10:01:00', value: state.power },
            ],
            thisDay: { value: 7.5 },
            thisMonth: { value: 120 },
          },
          { type: 'gas', measurements: [], thisDay: { value: 1.2 }, thisMonth: { value: 30 } },
        ],
      },
    });
  };
  return { fetchImpl, calls };
}

const clientFor = (cloud, password = 'good') =>
  new EnergyFlipClient({ username: 'u', password, fetchImpl: cloud.fetchImpl });

test('config defaults and coercion', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
  const config = normalizeConfig({ poll_frequency: '600', username: ' a ' });
  assert.equal(config.poll_frequency, 600);
  assert.equal(config.username, 'a');
});

test('the client reads the latest measurement, in watts', async () => {
  const readings = await clientFor(fakeCloud()).readings();
  assert.equal(readings.electricity.power_w, 1500);
  assert.equal(readings.electricity.today, 7.5);
  assert.equal(readings.gas.today, 1.2);
});

test('wrong credentials raise an auth error', async () => {
  await assert.rejects(clientFor(fakeCloud(), 'bad').readings(), EnergyFlipAuthError);
});

test('discovery builds one device from the customer id, with complete features', async () => {
  const gladys = createFakeGladys();
  const [device] = await buildDiscoveredDevices(gladys, clientFor(fakeCloud()));
  assert.equal(device.external_id, gladys.externalIds('meter', '42').device);
  for (const f of device.features) {
    for (const key of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
      assert.notEqual(f[key], undefined, `${f.external_id} lacks ${key}`);
    }
  }
});

test('refresh publishes the states and fires high_power once per crossing', async () => {
  resetState();
  const gladys = createFakeGladys();
  const cloud = fakeCloud({ power: 6 });
  const client = clientFor(cloud);
  const config = normalizeConfig({ power_alert_w: 5000 });
  await refresh(gladys, client, config);
  assert.equal(gladys.fake.states.length, 5);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.equal(gladys.fake.sceneEvents[0].key, HIGH_POWER_TRIGGER);
  assert.equal(gladys.fake.sceneEvents[0].data.power, 6000);
  await refresh(gladys, client, config);
  assert.equal(gladys.fake.sceneEvents.length, 1, 'still above: no new event');
});

test('the poller honours the refresh interval', async () => {
  resetState();
  const gladys = createFakeGladys();
  const client = clientFor(fakeCloud());
  await client.ensureReady();
  const device = buildDevice(gladys, client.customerId);
  const poll = createPoller();
  const config = normalizeConfig({ poll_frequency: 300 });
  assert.equal(await poll(gladys, client, device, config), true);
  assert.equal(await poll(gladys, client, device, config), false);
  assert.equal(await poll(gladys, client, { external_id: 'other' }, config), false);
});

test('the refresh_data scene action returns the declared outputs', async () => {
  resetState();
  const gladys = createFakeGladys();
  const out = await SCENE_ACTIONS.refresh_data(gladys, {
    client: clientFor(fakeCloud()),
    config: normalizeConfig(),
  });
  assert.deepEqual(out, { power_w: 1500, electricity_today_kwh: 7.5, gas_today_m3: 1.2 });
});

test('the widget content is valid and its button refreshes', async () => {
  resetState();
  const gladys = createFakeGladys();
  const client = clientFor(fakeCloud());
  await client.ensureReady();
  const widget = WIDGETS[ENERGY_STATUS_WIDGET];
  const content = await widget.get(gladys, { settings: {}, client });
  assert.deepEqual(validateWidgetContent(content), []);
  const message = await widget.action(gladys, {
    actionKey: 'refresh',
    client,
    config: normalizeConfig(),
  });
  assert.ok(message.en);
  await assert.rejects(widget.action(gladys, { actionKey: 'nope', client }));
});
