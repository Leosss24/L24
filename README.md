# Leos · Fase 1

Aplicación personal para iPhone con Inicio, Notas, Listas y Buscar. El contenido se guarda en el dispositivo donde se escribe.

## Compilación nativa para el iPhone

El flujo [Leos para iPhone](https://github.com/Leosss24/L24/actions/workflows/compilar.yml) usa un equipo estándar de macOS. Se ejecuta al subir cambios de la aplicación a `main` y de forma manual en GitHub Actions. Solo se habilita cuando el repositorio de origen es público.

En cada ejecución correcta, el apartado **Artifacts** ofrece **Leos.ipa** durante un día. Es una compilación Release para un iPhone físico pendiente de firma. La cuenta de Apple y las credenciales de firma se usan en el equipo local y quedan fuera de GitHub. La app incluye los recursos y puede abrirse sin el servidor de desarrollo mientras la firma siga vigente.

La app nativa y la vista previa de Safari guardan las notas por separado. Antes de cambiar de entorno puedes guardar una copia legible con **Ajustes → Exportar a texto**. Esta versión no importa esa copia automáticamente.

## Probar gratis en el iPhone

1. Conecta el iPhone a la wifi del mismo router que el PC. El PC puede estar conectado por cable.
2. En la carpeta del proyecto, haz doble clic en **Probar Leos.cmd**. Se abrirá en Windows una página con un código QR. También puedes abrir **Abrir-Leos.html** o **QR-iPhone.png** si la prueba ya está activa.
3. Enfoca el QR con la cámara del iPhone y abre el enlace en Safari. Usa una pestaña normal para conservar las notas.
4. Mantén el PC encendido y el servidor en marcha para poder volver a cargar la página. Para cerrar el servidor, ejecuta **Parar Leos.cmd**.

La vista previa se sirve por HTTP desde el PC en el puerto 8765. Úsala en una red privada de confianza y con datos de prueba. Otros dispositivos de la red pueden abrir la app. Cada navegador mantiene sus propias notas. La aplicación no publica las notas en el PC ni las sube a un servicio en la nube.

Si el QR deja de funcionar, vuelve a ejecutar **Probar Leos.cmd** y usa el QR nuevo. Comprueba que ambos dispositivos están en la misma red, fuera de la wifi de invitados. Si Windows pide acceso para Node.js en tu red doméstica, limítalo al perfil privado. Con varias redes, puedes indicar una dirección IPv4 local del PC en la variable de entorno `LEOS_IP` antes de iniciar la prueba.

## Qué probar

- Pulsa el lápiz para escribir o el icono de lista para crear una lista con casillas. También puedes usar el botón **+**. Los cambios se guardan mientras escribes.
- Pulsa la chincheta para fijar una entrada en Inicio. Cambia su color y pulsa **Listo**.
- Prueba a buscar una palabra sin tildes. Busca en los títulos, el contenido y las filas de las listas.
- En **Ajustes** puedes cambiar el nombre del saludo, quitar los ejemplos originales, recuperar entradas desde la papelera y exportar el contenido activo a texto. Al quitar los ejemplos se mantienen los que hayas editado.

**Conserva una copia de lo importante.** Safari guarda datos para cada dirección, incluido el puerto. Si cambia la IP del PC, las notas de la dirección anterior no aparecerán en la nueva. Borrar los datos del sitio o eliminar Expo Go puede borrar las notas del entorno correspondiente. La exportación es un texto para consulta. No hay importación ni sincronización en esta fase.

## Prueba opcional con Expo Go

1. Instala [Expo Go para iPhone](https://apps.apple.com/es/app/expo-go/id982107779) y usa una cuenta gratuita de Expo.
2. Abre **Expo Go.cmd** en Windows. Inicia sesión con la misma cuenta en la terminal y en la aplicación del iPhone.
3. Usa la cámara para escanear el QR de la terminal de Expo. Permite el acceso a la red local si lo solicita el iPhone. Finaliza ese servidor con Ctrl+C.

Este modo utiliza el SDK 58. Safari y Expo Go tienen almacenes de datos independientes. Ninguno requiere publicar la app ni pagar una suscripción de Apple. [Guía de Expo para dispositivos físicos](https://docs.expo.dev/get-started/start-developing/).

## Desarrollo

Se ha usado Node.js 24 y npm en Windows. Para instalar desde una copia limpia, ejecuta `npm.cmd ci`.

| Comando | Resultado |
| --- | --- |
| `npm.cmd run web` | Desarrollo web con recarga |
| `npm.cmd start` | Servidor de Expo Go |
| `npm.cmd run build:web` | Actualiza la versión de Safari en dist |
| `npm.cmd run preview` | Sirve la versión compilada y genera el QR |
| `npm.cmd run typecheck` | Comprueba TypeScript |
| `npm.cmd test` | Prueba guardado, búsqueda, progreso, fechas y papelera |
| `npx.cmd expo export --platform ios --output-dir .checks/ios` | Comprueba el empaquetado JavaScript de iOS |

Después de cambiar el código, para el servidor con **Parar Leos.cmd**, ejecuta `npm.cmd run build:web` y vuelve a abrir **Probar Leos.cmd**.

Las pruebas de interacción en `tests/mobile.py` usan Python y Playwright con WebKit y Chromium. Con la vista previa activa y ambos navegadores de Playwright instalados, ejecuta `python tests/mobile.py`. Cada prueba utiliza su propio contexto de navegador.

Correo, calendario profesional y reloj se reservan para fases posteriores.
