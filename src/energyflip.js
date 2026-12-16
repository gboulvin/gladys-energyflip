// -----------------------------------------------------------------------------
// EnergyFlip cloud client (formerly Huisbaasje).
//
// The API is the one of the EnergyFlip app (OAuth2 password grant). Only the
// network is injected (`fetchImpl`), so the tests never touch it.
// -----------------------------------------------------------------------------

export const API_BASE = 'https://api.aurumeurope.com';
// Public client id of the EnergyFlip app, not a secret.
const OAUTH_CLIENT_ID = 'b58efc0b';
const OAUTH_SCOPE = 'role:enduser realm:aurum';
const REQUEST_TIMEOUT_MS = 10_000;

export const SOURCE_TYPES = ['electricity', 'gas'];

export class EnergyFlipAuthError extends Error {}

export class EnergyFlipClient {
  constructor({ username, password, fetchImpl = globalThis.fetch }) {
    this.username = username;
    this.password = password;
    this.fetchImpl = fetchImpl;
    this.token = null;
    this.customerId = null;
    this.sources = {};
  }

  async request(path, { method = 'GET', body, auth = true } = {}) {
    const headers = { Accept: 'application/json' };
    if (auth) {
      headers.Authorization = `Bearer ${this.token}`;
    }
    let response;
    try {
      response = await this.fetchImpl(`${API_BASE}${path}`, {
        method,
        headers,
        body,
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (err) {
      throw new Error(`EnergyFlip unreachable: ${err.message}`, { cause: err });
    }
    if (response.status === 401 || response.status === 400) {
      this.token = null;
      throw new EnergyFlipAuthError('EnergyFlip refused the credentials');
    }
    if (!response.ok) {
      throw new Error(`EnergyFlip answered HTTP ${response.status}`);
    }
    return response.json();
  }

  async authenticate() {
    if (!this.username || !this.password) {
      throw new EnergyFlipAuthError('Username or password missing');
    }
    const body = new URLSearchParams({
      grant_type: 'password',
      client_id: OAUTH_CLIENT_ID,
      username: this.username,
      password: this.password,
      scope: OAUTH_SCOPE,
    });
    const json = await this.request('/oauth2/v1/token', { method: 'POST', body, auth: false });
    this.token = json.access_token;
    this.customerId = null;
    this.sources = {};
  }

  async loadOverview() {
    const json = await this.request('/user/v3/customers/overview');
    const summary = json.data.customerSummary;
    this.customerId = String(summary.sessionIdentifiers.customerId);
    this.sources = {};
    for (const source of summary.sources) {
      this.sources[source.type] = source.source;
    }
  }

  /** Log in if needed and make sure the customer and its sources are known. */
  async ensureReady() {
    if (!this.token) {
      await this.authenticate();
    }
    if (!this.customerId) {
      await this.loadOverview();
    }
  }

  /**
   * Current readings, per source type: `{ power_w, today, month }`.
   * The live value is in kW for electricity (converted to W); the totals are
   * in kWh (electricity) and m³ (gas).
   */
  async readings() {
    await this.ensureReady();
    const ids = SOURCE_TYPES.map((type) => this.sources[type]).filter(Boolean);
    const json = await this.request(
      `/user/v3/customers/${this.customerId}/actuals?sources=${ids.join(',')}`,
    );
    const result = {};
    for (const actual of json.data.actuals) {
      const measurements = actual.measurements ?? [];
      const latest = measurements.reduce(
        (best, item) => (best === null || item.time > best.time ? item : best),
        null,
      );
      result[actual.type] = {
        live: latest ? Number(latest.value) : null,
        today: actual.thisDay?.value ?? null,
        month: actual.thisMonth?.value ?? null,
      };
    }
    if (result.electricity?.live !== null && result.electricity?.live !== undefined) {
      result.electricity.power_w = Math.round(result.electricity.live * 1000);
    }
    return result;
  }
}
