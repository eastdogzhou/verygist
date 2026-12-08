<p align="center"><img src="../src/app/icon.png" width="64" height="64" alt=""></p>

# verygist

[简体中文](README.zh-CN.md) · [English](../README.md) · [日本語](README.ja.md) · Deutsch · [Français](README.fr.md) · [Español](README.es.md)

**Eine persönliche Bibliothek für alles, was Sie mit KI erstellen.** Lesen Sie Ihre Lernnotizen im Zug, teilen Sie einen Wanderbericht mit Freunden oder arbeiten Sie mit einem anderen Assistenten am Prototyp vom letzten Monat weiter.

Ziehen Sie eine fertige Datei in die Bibliothek oder bitten Sie einen verbundenen Assistenten, sie zu speichern. Unterwegs lesen Sie auf dem Smartphone weiter. Wenn jemand eine Änderung vorschlägt, geben Sie den Kommentar an Ihre KI weiter und speichern die neue Fassung neben der ersten.

**Die offizielle Onlineversion ist in Entwicklung.** Sie werden Ihre Bibliothek ohne eigenen Server nutzen können. Geplant sind ein kostenloses Kontingent und kostenpflichtige Tarife für mehr aktive Werke und Speicherplatz. Die öffentliche Registrierung ist noch nicht geöffnet. Auf einer laufenden Instanz finden Sie unter `/welcome` eine interaktive Einführung und Anleitungen zum Verbinden eines Assistenten. [Roadmap](../ROADMAP.md) · [Produktkonzept](../PRODUCT.md)

## Ein Wanderbericht, vom ersten Entwurf bis zur nächsten Tour

1. **Auf dem Heimweg lesen.** Lassen Sie Ihre KI aus den Notizen zur Wanderung einen Bericht erstellen. Ziehen Sie die Markdown-Datei in verygist oder bitten Sie einen verbundenen Assistenten, sie zu speichern. Im Zug öffnen Sie den Entwurf auf dem Smartphone unter **Unread (Read later)**.
2. **Eine Freundin mitlesen lassen.** Schicken Sie Ihrer Wanderfreundin Lin einen Link und erlauben Sie Kommentare. Den nicht gelisteten Link kann sie ohne Konto öffnen. Nach der Anmeldung kann sie die Stelle zum Gipfel markieren und fragen, wie hoch er war.
3. **Mit der KI Ihrer Wahl überarbeiten.** Kopieren Sie Lins Frage in einen anderen Assistenten oder lassen Sie den Kommentar von einem verbundenen Assistenten abrufen. Ergänzen Sie die Gipfelhöhe und markieren Sie die überarbeitete Fassung als **Official**. Mit einem auf diese Version festgelegten Link liest Ihre Wandergruppe auch nach weiteren Änderungen genau diese Fassung.
4. **Die nächste Tour planen.** Suchen Sie nach dem Namen des Bergkamms, kopieren Sie die aktuelle Fassung und planen Sie darin eine neue Route. Ihre Freunde erreichen den ersten Bericht weiter über den ursprünglichen Link.

## Eine Datei hochladen oder Ihre KI verbinden

| Was Sie mitbringen | Was sich damit lesen oder ausprobieren lässt |
| --- | --- |
| Einen Markdown-Bericht | Eine formatierte Leseansicht mit Inhaltsverzeichnis, über das Sie auf dem Smartphone oder am Computer zu einzelnen Abschnitten springen können. |
| Ein HTML-Dashboard oder einen Prototyp | Eine interaktive Seite. Bei Ordnern und Archiven können Sie die enthaltenen Dateien durchsehen und HTML-Seiten öffnen. Erzeugen Sie bei Webprojekten vor dem Hochladen die statischen Dateien. |
| Ein PDF- oder Office-Dokument | Einen PDF-Reader im Browser. Office-Dateien bleiben im Original erhalten. Ist Gotenberg aktiviert, gibt es auch für sie eine Online-Vorschau. |

Auf einer laufenden Instanz können Sie eine Datei im Browser ablegen. Um Ihre KI zu verbinden, wählen Sie unter `/welcome#connect` **WorkBuddy** oder **Codex**, kopieren die Anleitung in Ihren Chat und folgen den Schritten zur Autorisierung Ihres Kontos. Bitten Sie anschließend den Assistenten, einen Bericht in Ihrer Bibliothek zu speichern. Andere Assistenten können sich über Remote-MCP mit `/mcp` verbinden oder `/for-agents.md` lesen. Neue Werke sind zunächst privat. Wählen Sie vor dem Teilen, wer sie öffnen darf. [MCP einrichten](MCP.md) · [Agenten-Skill](../skills/verygist/SKILL.md) · [CLI](../cli/README.md)

## Das Open-Source-Projekt

verygist baut auf [artifact-site](https://github.com/lexmount/artifact-site) auf. Damit ließen sich fertige Dateien einfach veröffentlichen, per Link teilen und in mehreren Versionen aufbewahren. In diesem Repository stehen die Bibliothek, die Leseansichten, die Kommentarfunktionen und die Integrationen, die auch der offiziellen Onlineversion zugrunde liegen. Sie können nachvollziehen, wie Ihre Werke gespeichert und geteilt werden, eigene Werkzeuge anbinden, eine Korrektur beitragen oder die Software unter Apache-2.0 selbst betreiben.

**Lokal ausprobieren.** Installieren Sie Git, Make, Bash, Docker ab Version 24 und Compose ab Version 2.24 und führen Sie die folgenden Befehle aus. Unter Windows verwenden Sie WSL2 mit aktivierter Docker-Integration.

```bash
git clone https://github.com/eastdogzhou/verygist.git
cd verygist
cp .env.example .env
make build up
```

Öffnen Sie **http://127.0.0.1:4300** und ziehen Sie einen Bericht auf die Seite. Diese Adresse funktioniert auf dem Rechner, auf dem verygist läuft. Um den Bericht auf dem Smartphone zu lesen, einen Link mit Freunden zu teilen oder einen Cloud-Assistenten anzubinden, richten Sie gemäß der Anleitung für den Eigenbetrieb eine erreichbare Adresse und die passenden Zugriffsrechte ein.

- **Eine Instanz betreiben** · [Einzelserver und Backups](../SELFHOST.md) · [Betrieb mit mehreren Replikaten](../DEPLOY.md) · [Konfiguration](../.env.example)
- **Die Implementierung verstehen** · [Architektur](../ARCHITECTURE.md) · [Isolierung der Vorschau und Sicherheit](../SECURITY.md) · [Laufzeitgrenzen](../src/content/publish-skill.md)
- **Mitwirken** · [Entwicklung und DCO-Sign-off](../CONTRIBUTING.md) · [Änderungsprotokoll](../CHANGELOG.md) · [Problem melden](https://github.com/eastdogzhou/verygist/issues)

## Lizenz und Herkunft

© 2026 Victor Zhou. Lizenziert unter [Apache-2.0](../LICENSE). Basiert auf artifact-site, © 2025–2026 LexMount. Hinweise zum Ursprungsprojekt und zu Komponenten Dritter finden Sie in [NOTICE](../NOTICE).
