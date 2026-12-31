[简体中文](CHANGELOG.md) | [English](CHANGELOG.en.md) | [日本語](CHANGELOG.ja.md) | [Español](CHANGELOG.es.md) | [Français](CHANGELOG.fr.md) | [Deutsch](CHANGELOG.de.md) | [Русский](CHANGELOG.ru.md) | [Português (Brasil)](CHANGELOG.pt.md)

# Änderungsprotokoll

## 0.1.6 — 2026-12-31

### Korrekturen und Verbesserungen

- Hintergrund-Updates: Updates laufen jetzt als Hintergrundaufgabe des Hosts; der Fortschrittshinweis wird zu einer kleinen, ausblendbaren Ecke-Benachrichtigung, die DSH weder blockiert noch verdeckt, und wird nach einem Seitenneuladen aus dem gespeicherten Status fortgesetzt.
- Angepasster Update-Kanal: Vor dem Aktualisieren werden die offizielle npm-Registry, der npmmirror-Spiegel und konfigurierte Registries parallel geprüft; gewählt wird die schnellste Registry mit der Zielversion, damit eine langsame Quelle das Update nicht mehr blockiert.
- Update-Status: `update.apply` liefert sofort einen Auftrag; das neue `update.status` ermöglicht Abfragen und Phasenanzeigen (Kanalauswahl, Prüfung, Deinstallation, Installation, Wiederherstellung, Bestätigung). Der Fortschritt übersteht einen Hot-Reload des Plugins, und die Versionsanzeige aktualisiert sich nach Abschluss des Updates.
- Version auf `0.1.6` angehoben.

## 0.1.5 — 2026-12-31

### Neu und verbessert

- KI-Dateizugriff: Neue schreibgeschützte Dateizugriffe in vier Stufen (Verboten / Nur Arbeitsbereich (Standard) / Ausgewählter Ordner / Alles erlaubt); die KI kann selbst entscheiden, ob sie liest, freigegeben ist ausschließlich das schreibgeschützte Tool `read`; Tools zum Schreiben, Bearbeiten, Patchen, Terminal und Codeausführung usw. sind stets deaktiviert.
- Zugriffsgrenzen: Der Arbeitsbereich-Modus ist auf das Arbeitsverzeichnis der aktuellen Sitzung begrenzt, der Modus „Ausgewählter Ordner“ erlaubt nur einen vorhandenen Ordner mit absolutem Pfad; Dateipfade werden anhand des realen Pfads geprüft, was Ausbrüche über symbolische Links und `..` verhindern kann; die Einstellungsseite enthält nun Stufenauswahl, Pfadeingabe und -prüfung.
- Prompts und Tool-Strategie: Text- und Anrufmodus legen die Regeln für schreibgeschützten Dateizugriff übereinstimmend fest, Dateizugriff und Websuche beeinflussen sich nicht gegenseitig; eine Änderung der Dateizugriffsstufe aktualisiert sofort die sichtbaren Tools und die aktuelle Strategie.
- README: Formulierungen gestrafft und auf einen präzisen enzyklopädischen Stil umgestellt, Erläuterungen zu KI-Dateizugriff, Datenschutz und Zugriffsgrenzen ergänzt; mehrsprachige READMEs, Änderungsprotokoll und Plugin-Metadatenbeschreibung synchron aktualisiert.

## 0.1.4 — 2026-12-31

### Neu und verbessert

- Kostenreferenz: anhand tatsächlicher Messungen in einer Sitzung „生活-AI搭档“ (Leben-KI-Partner) aktualisiert; ein 30-minütiger Anruf kostet etwa 1.31 Yuan (mit zeitlich begrenztem Rabatt etwa 0.68 Yuan, ohne zusätzliche Kosten wie Suche; maßgeblich ist die offizielle Abrechnung von DeepSeek).
- Versionsanzeige: Die Versionsnummern auf der Einstellungsseite und in der Navigation lesen direkt die tatsächliche Version des Plugins und sind daher sofort beim ersten Anzeigen korrekt, ohne Neuladen; nach einem Plugin-Update aktualisieren sie sich automatisch.
- Update-Dialog: Beim Update wird ein Fortschrittsdialog angezeigt, mit klaren Hinweisen bei Erfolg und Fehler; bei Fehlern erscheint der Hinweis „Bitte manuell herunterladen“ mit einem Download-Einstieg; Fehler- und Rollback-Ergebnisse, die DSH zurückgibt, werden korrekt erkannt.
- Mehrsprachigkeit: Plugin-Oberfläche sowie README, NOTICE und CHANGELOG unterstützen alle Sprachen von DSH (简体中文, English, 日本語, Español, Français, Deutsch, Русский, Português (Brasil)); die README bietet eine Sprachauswahl und einen Link zum Änderungsprotokoll, andere Sprachversionen lassen den Schluss und die Danksagung am Ende weg, die nur im vereinfachten Chinesischen behalten werden.
- README: Kostenformulierung aktualisiert; die Stilüberschriften der echten Oberfläche wurden zu „Milchglas“ und „Retrofuturismus“.

## 0.1.3 — 2026-12-30

### Neu und verbessert

- Handy-Zugriff: Das grüne Badge zeigt nun „Handy-Zugriff – zum Kopieren des Links klicken“; ein Klick kopiert den lokalen HTTPS-Eingang, ist der Eingang nicht bereit, wird stattdessen der LAN-Link von dsh-pocket kopiert; der Einstieg zum Anleitungsdialog bleibt erhalten.
- Handy-Zugriff: Die README weist darauf hin, dass der LAN-Dienst von dsh-pocket standardmäßig Port 3081 und der lokale HTTPS-Eingang des Plugins standardmäßig Port 3443 verwendet (bei Belegung automatisch hochgezählt) und an das lokale dsh-pocket weiterleitet.
- Plattformübergreifend: Das lokale HTTPS-Zertifikat wird nun automatisch in reinem Node.js erzeugt (RSA 2048, SHA-256, IP SAN); Windows, Linux und macOS teilen sich dieselbe Implementierung und sind mit dem alten PFX-Cache kompatibel; die Auswahl der Netzwerkschnittstellen unter Linux/macOS wurde optimiert, um virtuelle Schnittstellen zu vermeiden.
- DSH-Kompatibilität: `engines.dsh` wurde auf `>=0.2.3-alpha.3` gelockert und ist mit dem alten Workspace-Pfadfeld kompatibel; auf DSH 0.2.3-alpha.3, 0.2.3-alpha.4, 0.3.0-rc.5 und 0.4.1-alpha.1 wurde das Laden getestet.
- README synchron auf Handy-Zugriffsport, Plattformübergreifendheit und DSH-Kompatibilität aktualisiert und „Worte von 大肥鱼“ aktualisiert.

## 0.1.2 — 2026-12-30

### Behoben und verbessert

- Gedächtnisschichtung: Kern-Gedächtnis, Tagesdetails (sekundengenau), eine Zusammenfassung in einem Satz pro Tag, eine Zusammenfassung in einem Satz pro Monat und die Archivierung der Rohdetails; am Tagesende/Monatsende automatische Organisation mit Unterstützung für Offline-Nachholung.
- Anrufkosten: Während des Anrufs wird der Systemprompt eingefroren, überholte vollständige System-Prompts werden dedupliziert, und das gleitende Kürzen bei 50 Nachrichten wurde durch ein einmaliges Kürzen bei Überschreiten von 200 Nachrichten ersetzt, wodurch die durch Gedächtnisupdates verursachte Cache-Ungültigkeit behoben wird; bei normalem Cache-Treffer kostet ein 30-minütiger Anruf etwa 1–2 Yuan (inklusive Sprachsynthese).
- Weniger KI-Klang: Standardmäßig auf 1–2 umgangssprachliche kurze Sätze verdichtet, um unnötige dritte Sätze, Zusammenfassungen und automatische Rückfragen zu vermeiden, wobei die Persona Vorrang hat.
- Fortschrittsbalken für Wartezeiten: behält die konstante Geschwindigkeit und die Anfangskurve der ersten Sekunde bei, läuft am Ende langsam weiter und bleibt bei langen Wartezeiten nicht mehr stehen.
- Handy-Zugriff: Das `capture`-Attribut der Kamera wurde entfernt, der HTTP-LAN-Eingang leitet zum sicheren HTTPS-Eingang weiter, und die HTTPS-Seite nutzt das Mikrofon des Handys direkt; auf einem echten HarmonyOS-Gerät verifiziert.
- Sprech-Schaltfläche: Leerlauf, Aufnahme, Zuhören, Erkennen/Denken, KI spricht und stummgeschaltet haben klar unterschiedliche Symbole, Farben, Animationen und Beschriftungen.
- Antwortwiederherstellung: Die Audiowiedergabe erhält eine Dauer-Absicherung und einen erzwungenen Abschluss, das Mikrofon prüft die Spur-Verfügbarkeit und stellt den Kontext wieder her; behebt das Problem, dass nach dem Ende der KI-Sprache längere Zeit nicht gesprochen werden konnte.

## 0.1.1 — 2026-12-30

### Behoben

- Behebt das Problem, dass die sechs Stilkarten im Kartenbereich „Echte Oberfläche“ der README nicht angezeigt werden konnten: Backslashes `\` in den Bildpfaden wurden durch Schrägstriche `/` ersetzt.

### Geändert

- Versionsnummer auf `0.1.1` erhöht; die Versionsmarkierung am Ende der README wurde entsprechend aktualisiert.
- Diese Änderungsprotokolldatei neu hinzugefügt.

## 0.1.0 — 2026-12-30

Erste öffentliche Version.

- Telefonische Echtzeit-Sprachunterhaltung: lokale SenseVoice-Erkennung, DeepSeek-Cloud-Synthese, Untertitel erscheinen Zeichen für Zeichen mit dem Audio, Unterstützung für automatisches Freisprechen und Tippen zum Sprechen.
- Live2D-Bühne des Wal-Mädchens, anpassbare Persona und Gedächtnis, tägliche Anruftagebuch-Karten (sechs Stile, Download als PNG / SVG).
- Der Anrufkontext behält die letzten 50 Nachrichten ohne Systemnachrichten; der Fortschrittsbalken für Wartezeiten verwendet eine 384-Frame-Animation mit Bewegungsinterpolation.
- Handy-Zugriff: erkennt das lokale dsh-pocket und bietet einen lokalen HTTPS-Eingang; Unterstützung für den Rückfall auf den Systemrekorder.
- Benachrichtigungen stummschalten: Unterstützung für dsh-notify-me.

---

- **Der obige Inhalt wurde von DeepSeek-V4.1-Flash-1214 geschrieben**
