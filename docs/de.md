# EnergyFlip

EnergyFlip (früher Huisbaasje): Strom- und Gasverbrauch sowie aktuelle Leistung. Cloud-Dienst, überall nutzbar, wo die EnergyFlip-App funktioniert.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **EnergyFlip** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist.

## Konfiguration

Geben Sie Benutzername (E-Mail) und Passwort Ihres EnergyFlip-Kontos ein und speichern Sie. Mit **Verbindung testen** prüfen Sie die Angaben. Optional: Aktualisierungsintervall (mindestens 60 s) und Schwelle für hohe Leistung in Watt (0 deaktiviert).

## Nutzung

Starten Sie die Suche und legen Sie das Gerät **EnergyFlip** an. Es liefert die aktuelle Stromleistung (W), Strom heute und im Monat (kWh) sowie Gas heute und im Monat (m³, in Gladys ohne Einheit). Die Werte stammen aus der EnergyFlip-Cloud; der Live-Wert kommt in kW und wird in W angezeigt.

## Szenen und Dashboards

- **Auslöser „Hohe Leistung“**: löst einmal aus, sobald die Leistung die eingestellte Schwelle überschreitet (Variable: power in W).
- **Aktion „EnergyFlip-Daten aktualisieren“**: liest die Cloud sofort; Ausgaben: power_w, electricity_today_kwh, gas_today_m3.
- **Widget „Energie“**: Live-Leistung, Strom und Gas heute, Cloud-Status und Aktualisieren-Knopf.
