# EnergyFlip

EnergyFlip (formerly Huisbaasje) consumption tracking: electricity, gas, instantaneous power. Cloud service, available worldwide wherever the EnergyFlip app works.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **EnergyFlip** and click **Install**.
3. Wait for the container to start.

## Configuration

Enter the username (e-mail) and password of your EnergyFlip account, then save. Use **Test the connection** to check them. Optional: the refresh interval (60 s minimum) and the high power threshold in watts (0 disables it).

## Usage

Open the discovery and create the **EnergyFlip** device. It exposes the instantaneous electricity power (W), electricity today and this month (kWh) and gas today and this month (m³, without unit in Gladys). Values are read from the EnergyFlip cloud; the live reading is in kW and shown in W.

## Scenes and dashboards

- **Trigger "High power"**: fires once each time the power rises above the configured threshold (variable: power in W).
- **Action "Refresh EnergyFlip data"**: reads the cloud now; outputs: power_w, electricity_today_kwh, gas_today_m3.
- **Widget "Energy"**: live power, electricity and gas of the day, cloud status and a refresh button.
