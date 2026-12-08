<p align="center"><img src="../src/app/icon.png" width="64" height="64" alt=""></p>

# verygist

[简体中文](README.zh-CN.md) · [English](../README.md) · [日本語](README.ja.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · Español

**Una biblioteca personal para lo que creas con IA.** Repasa tus apuntes en el tren, comparte un diario de senderismo con una amiga o retoma el prototipo del mes pasado con otro asistente.

Arrastra el archivo a tu biblioteca o pide a un asistente conectado que lo guarde por ti. Después puedes leerlo en el móvil. Si alguien sugiere un cambio, lleva su comentario a tu IA y guarda la nueva versión junto a la primera.

**La versión oficial en línea está en desarrollo.** Podrás usar tu biblioteca sin tener que instalar un servidor. Prevemos una cuota gratuita y planes de pago para guardar más trabajos activos y ampliar el almacenamiento. El registro público aún no está abierto. En cualquier instancia en funcionamiento, `/welcome` ofrece un recorrido interactivo y las instrucciones para conectar un asistente. [Hoja de ruta](../ROADMAP.md) · [Descripción del producto](../PRODUCT.md)

## Un diario de senderismo, del borrador a la próxima salida

1. **Léelo de camino a casa.** Pide a tu IA que convierta tus notas de la excursión en un diario. Arrastra el archivo Markdown a verygist o pide a un asistente conectado que lo guarde. En el tren, abre **Unread (Read later)** en tu móvil para leer el borrador.
2. **Compártelo con quien hizo la ruta contigo.** Envía a Lin, tu compañera de excursión, un enlace con permiso para comentar. Con un enlace no listado puede leer el diario sin cuenta. Si inicia sesión, puede seleccionar la frase sobre la cima y preguntar «¿A qué altitud estábamos?».
3. **Revísalo con la IA que prefieras.** Copia la pregunta de Lin en otro asistente o pide a uno conectado que recupere el comentario. Añade la altitud y marca la versión revisada como **Official**. Un enlace fijado a esa versión permite que tu grupo de senderismo siga viendo la misma edición aunque hagas cambios más adelante.
4. **Prepara la siguiente excursión.** Busca el diario por el nombre de la cresta y haz una copia de la versión actual para planear otra ruta. Tus amigos pueden seguir abriendo el diario de la primera salida con el enlace que les enviaste.

## Sube un archivo o conecta tu IA

| Lo que tienes | Lo que verá quien lo abra |
| --- | --- |
| Un informe en Markdown | Una vista de lectura con formato e índice para pasar de una sección a otra en el móvil o el ordenador. |
| Un panel interactivo o un prototipo en HTML | Una página interactiva. Si subes una carpeta o un archivo comprimido, se pueden explorar los archivos y abrir las páginas HTML. Si tienes un proyecto web, genera los archivos estáticos antes de subirlo. |
| Un PDF o un documento de Office | Un lector de PDF en línea. Los documentos de Office se conservan en su formato original y se pueden previsualizar si el servicio tiene Gotenberg activado. |

En una instancia en funcionamiento, arrastra un archivo al navegador. Para conectar tu IA, elige **WorkBuddy** o **Codex** en `/welcome#connect`, copia las instrucciones en tu chat y sigue los pasos para autorizar el acceso a tu cuenta. Después, prueba a decir «Guarda este informe en mi biblioteca». Otros asistentes pueden conectarse mediante MCP remoto en `/mcp` o leer `/for-agents.md`. Los trabajos son privados por defecto. Elige quién puede abrirlos antes de compartirlos. [Guía de conexión](MCP.md) · [Skill para agentes](../skills/verygist/SKILL.md) · [CLI](../cli/README.md)

## El proyecto de código abierto

verygist parte de [artifact-site](https://github.com/lexmount/artifact-site), que facilitó la publicación de archivos terminados, el intercambio de enlaces y la conservación de versiones. Este repositorio contiene la biblioteca, los lectores, las herramientas de revisión y las integraciones que sirven de base a la futura versión en línea. Puedes consultar cómo se guardan y comparten tus trabajos, conectar tus propias herramientas, contribuir con una corrección o alojar el software bajo la licencia Apache-2.0.

**Pruébalo en local.** Con Git, Make, Bash, Docker 24 o posterior y Compose 2.24 o posterior instalados, ejecuta los siguientes comandos. En Windows, usa WSL2 con la integración de Docker.

```bash
git clone https://github.com/eastdogzhou/verygist.git
cd verygist
cp .env.example .env
make build up
```

Abre **http://127.0.0.1:4300** y arrastra un informe a la página. Esta dirección local funciona en el ordenador que ejecuta verygist. Para leer el informe en el móvil, enviarlo a un amigo o conectar un asistente en la nube, sigue la guía de autoalojamiento y configura una dirección accesible y los permisos correspondientes.

- **Alojar una instancia** · [Instalación en un servidor y copias de seguridad](../SELFHOST.md) · [Despliegue con varias réplicas](../DEPLOY.md) · [Configuración](../.env.example)
- **Entender cómo funciona** · [Arquitectura](../ARCHITECTURE.md) · [Aislamiento de la vista previa y seguridad](../SECURITY.md) · [Límites del alojamiento](../src/content/publish-skill.md)
- **Contribuir** · [Desarrollo y firma DCO](../CONTRIBUTING.md) · [Historial de cambios](../CHANGELOG.md) · [Informar de un problema](https://github.com/eastdogzhou/verygist/issues)

## Licencia y créditos

© 2026 Victor Zhou. Distribuido bajo la licencia [Apache-2.0](../LICENSE). Basado en artifact-site, © 2025–2026 LexMount. Los créditos del proyecto original y de los componentes de terceros figuran en [NOTICE](../NOTICE).
