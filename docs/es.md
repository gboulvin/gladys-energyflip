# EnergyFlip

EnergyFlip (antes Huisbaasje): consumo de electricidad y gas, y potencia instantánea. Servicio en la nube, disponible donde funcione la app EnergyFlip.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **EnergyFlip** y pulse **Instalar**.
3. Espere a que arranque el contenedor.

## Configuración

Introduzca el usuario (correo) y la contraseña de su cuenta EnergyFlip y guarde. **Probar la conexión** los comprueba. Opcional: intervalo de actualización (mínimo 60 s) y umbral de potencia alta en vatios (0 lo desactiva).

## Uso

Lance el descubrimiento y cree el dispositivo **EnergyFlip**. Expone la potencia eléctrica instantánea (W), la electricidad de hoy y del mes (kWh) y el gas de hoy y del mes (m³, sin unidad en Gladys). Los valores vienen de la nube EnergyFlip; la lectura en vivo llega en kW y se muestra en W.

## Escenas y paneles

- **Disparador « Potencia alta »**: se dispara una vez cada vez que la potencia supera el umbral configurado (variable: power, en W).
- **Acción « Actualizar datos de EnergyFlip »**: lee la nube ahora; salidas: power_w, electricity_today_kwh, gas_today_m3.
- **Widget « Energía »**: potencia en vivo, luz y gas de hoy, estado de la nube y botón de actualizar.
