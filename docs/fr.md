# EnergyFlip

Suivi EnergyFlip (ex-Huisbaasje) : consommation d'électricité et de gaz, puissance instantanée. Service cloud, disponible partout où l'application EnergyFlip fonctionne.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **EnergyFlip** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur.

## Configuration

Saisissez l'identifiant (e-mail) et le mot de passe de votre compte EnergyFlip, puis enregistrez. **Tester la connexion** les vérifie. Facultatif : l'intervalle de rafraîchissement (60 s minimum) et le seuil de forte puissance en watts (0 désactive).

## Utilisation

Lancez la découverte et créez l'appareil **EnergyFlip**. Il expose la puissance électrique instantanée (W), l'électricité du jour et du mois (kWh) et le gaz du jour et du mois (m³, sans unité dans Gladys). Les valeurs viennent du cloud EnergyFlip ; la mesure en direct est en kW et affichée en W.

## Scènes et tableaux de bord

- **Déclencheur « Forte puissance »** : se déclenche une fois à chaque dépassement du seuil configuré (variable : power, en W).
- **Action « Rafraîchir les données EnergyFlip »** : lit le cloud immédiatement ; sorties : power_w, electricity_today_kwh, gas_today_m3.
- **Widget « Énergie »** : puissance en direct, électricité et gaz du jour, état du cloud et bouton de rafraîchissement.
