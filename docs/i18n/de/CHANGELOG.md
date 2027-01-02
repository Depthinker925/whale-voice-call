[简体中文](../../../CHANGELOG.md) | [English](../en/CHANGELOG.md) | [日本語](../ja/CHANGELOG.md) | [Español](../es/CHANGELOG.md) | [Français](../fr/CHANGELOG.md) | [Deutsch](../de/CHANGELOG.md) | [Русский](../ru/CHANGELOG.md) | [Português (Brasil)](../pt/CHANGELOG.md)

# Änderungsprotokoll

## 0.1.11 — 2027-01-02

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Neu und korrigiert

- Wiederherstellungsmodus: Unter Einstellungen → Anrufe & Stimme gibt es nun einen „Wiederherstellungsmodus“, der automatisch die aktuell in DSH verfügbaren Modi (Agent-Modus, Chat-Modus, klassischer/Standard-Modus, Minimal-Modus und weitere Plugin-Presets) erkennt und es erlaubt, eine bestehende Whale-Voice-Call-Sitzung auszuwählen und mit einem Klick in den gewählten Modus zurückzuschalten; er ist mit der Preset-Bindung bereits begonnener Sitzungen kompatibel, entfernt zugleich die Prompts, Tool-Beschränkungen und den Denkstufen-Wächter des Whale-Voice-Call-Modus, hebt die Denkstufen-Sperre auf und setzt die Denkstufe gemäß Modellstandard wieder auf Max (bei DeepSeek Max); im Whale-Voice-Call-Modus bleibt sie weiterhin fest auf off
- Update-Wiederholung: Der Fehlerhinweis bei einem fehlgeschlagenen Update enthält nun die Schaltfläche „Erneut versuchen“; der erneute Versuch prüft die Quellen erneut und wählt automatisch den optimalen Kanal; manuelles Herunterladen und Schließen bleiben erhalten
- Sicherheitshinweise bereinigt: Die in die Prompts injizierten Sicherheits-/Geheimhaltungsbeschränkungen sowie die Sicherheitshinweise bei der Gedächtnisextraktion wurden entfernt; die Prüfung erfolgt durch das Modell selbst und die Tool-Strategie zur Laufzeit
- Verzeichnisauflistung bestätigt: Die schreibgeschützte Verzeichnisanzeige mit `list_dir` ist bereits vorhanden und bleibt erhalten; sie unterstützt das Auflisten von Dateinamen und -typen eines angegebenen Verzeichnisses innerhalb des erlaubten Verzeichnisbereichs (Arbeitsbereich, ausgewählter Ordner oder alles erlaubt)
- Version auf `0.1.11` angehoben.

## 0.1.10 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Korrekturen und Anpassungen

- Meta-Rahmen entfernt: Der Hauptidentitäts-Prompt wird jetzt direkt mit „WHO YOU ARE“ formuliert und der Persona-Text vorangestellt; Rollenspiel-Formulierungen wie `PERSONA — stay in this character`, `人设提示词` und `in the character’s voice` wurden entfernt; auch die Sprachstil-Hinweise verzichten auf `this character`, `persona`, `AI words` und ähnliche Ausdrücke.
- Durchgängig vereinheitlicht: Anruf, Verbinden, Gesprächsbeginn/Stille, Fortsetzung nach dem Auflegen, Tagebuch, Stille- und Fortsetzungsentscheidungen sowie Preset-Präfixe sind nun aus der eigenen Perspektive formuliert; der Stille-Hinweis heißt jetzt „innerer Hinweis“ (内心提示); alte Framework-Formulierungen in alten Sitzungsverläufen werden ignoriert.
- Fähigkeiten ehrlich bleiben: Tool-Aufrufe oder erledigte Aufgaben werden nicht vorgetäuscht; bei direkter Nachfrage antwortet TA aus der eigenen Perspektive, ohne zu verlangen, die KI zu leugnen; der vom Nutzer gespeicherte Persona-Text und die Beschriftungen der Einstellungsseite bleiben unverändert; neue Regressionstests für den Meta-Rahmen in der gesamten Kette.
- Version auf `0.1.10` angehoben.

## 0.1.9 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Korrekturen und Anpassungen

- Antwortlänge: Die harte Kürzung aus 0.1.8 sowie die mechanische Obergrenze „nach Kommas in Abschnitte zählen, höchstens 4 Abschnitte“ wurden entfernt; die Unterscheidung zwischen den beiden Modi des Schalters „Wie ein Mensch in umgangssprachlichen kurzen Sätzen sprechen“ wurde wiederhergestellt: ist er aktiviert, besteht ein normales Gespräch natürlicherweise überwiegend aus zwei bis drei kurzen Sätzen, und wie viel gesagt wird, entscheiden Persona, Gedächtnis und Situation selbst; bei Bedarf kann TA natürlich mehr sagen; ist er deaktiviert, antwortet TA im Stil eines gewöhnlichen Assistenten, ohne zu Kürze zu zwingen; die Gesprächsbeispiele wurden auf natürliche Länge umgestellt und um Beispiele für Trostsituationen ergänzt.
- Bühnensteuerung: Antworten enthalten keine versteckten Markierungen wie `[wvc-stage]` mehr; die Selbstregie-Anweisungen des Modells wurden entfernt und durch eine lokale Emotionserkennung ersetzt; neu ist eine Streaming-Filterung für Markierungen im alten Format, damit alte Sitzungsverläufe das Modell nicht dazu verleiten, die Markierungen erneut zu senden und sie in der Antwort erscheinen; der Text zum Vorlesen bereinigt weiterhin kompatibel alte Markierungen.
- Behebt das Problem aus 0.1.8, bei dem das Kürzen der Leerzeile vor der Markierung dazu führte, dass `[wvc-stage]` als Fließtext angezeigt wurde.
- Einstellungskopf: Die Textfarbe des Badges „Chat-Optimierung“ entspricht jetzt „DeepSeek-Synthese bereit“.
- Version auf `0.1.9` angehoben.

## 0.1.8 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Korrekturen und Verbesserungen

- Antwortlänge: Als „Abschnitte“ werden durch Komma oder Satzschlusszeichen abgegrenzte Teile gezählt; standardmäßig 2–3 Abschnitte, harte Obergrenze 4 Abschnitte. Prompt, Beispiele und Ausgabestrom begrenzen dies gleichzeitig auf drei Ebenen, sodass lange Antworten mit 4–6 Abschnitten weder im Textchat noch bei der Sprachausgabe im Anruf mehr vorkommen, während der warme, natürliche Antwortton erhalten bleibt.
- Download des lokalen Spracherkennungsmodells: Die Einstellungsseite aktualisiert den Fortschritt nur alle 900 ms, solange die Seite sichtbar ist; beim Wechsel in den Hintergrund oder beim Verlassen der Einstellungsseite wird das Abfragen beendet, während der DSH-Host den Download im Hintergrund fortsetzt. Es werden keine modalen Dialoge eingeblendet, kein Fokus gestohlen und keine Systemfenster geöffnet.
- Schreibgeschütztes Auflisten von Verzeichnissen: Der Modus Whale Voice Call bietet mit `list_dir` ein neues Tool, mit dem die KI innerhalb des jeweils erlaubten Zugriffsbereichs eigenständig Dateinamen und -typen in einem Verzeichnis auflisten kann (optional mit Tiefe 1–3 sowie wahlweise mit oder ohne versteckte Einträge); es nutzt dieselben schreibgeschützten Grenzen und dieselbe Prüfung anhand des realen Pfads wie `read` und kann keine Dateien ändern.
- Version auf `0.1.8` angehoben.

## 0.1.7 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Neu und verbessert

- Anrufantworten: Der Umgangssprachmodus antwortet jetzt standardmäßig mit 1–3 Sätzen, meist 2–3, in einem wärmeren, natürlicheren Ton und mit weniger kühlen oder mechanisch wirkenden Kurzantworten.
- Wartefortschrittsbalken: Sobald Spracherkennung und Sprachsynthese beendet sind, läuft der Balken mit 4× Schrittgeschwindigkeit schnell zu Ende, damit er nach dem Sprechen nicht langsam weiterläuft oder sich mit dem Balken der nächsten Runde überschneidet.
- Handy-Zugriff: Das alte Badge und der Dialog rechts neben „DeepSeek-Cloud-Synthese“ wurden entfernt; in den Einstellungen wurde links neben „Über“ der Tab „Handy-Zugriff“ hinzugefügt. Er erkennt, ob dsh-pocket installiert ist, bietet einen Ein-Klick-Download, erkennt die Schalter für LAN- und öffentlichen Zugriff von dsh-pocket, zeigt kopierbare Links, wenn sie aktiv sind, und erinnert daran, sie in den dsh-pocket-Einstellungen zu aktivieren, wenn sie aus sind.
- Chat-Optimierung: Rechts neben „DeepSeek-Cloud-Synthese“ wurde die Rot/Grün-Anzeige „Chat-Optimierung“ hinzugefügt, die prüft, ob dsh-purge lokal installiert ist. Bei Rot muss der Nutzer im Warndialog „我清楚我在做什么“ eingeben, bevor heruntergeladen wird; das Plugin wählt je nach Netzwerk die schnellere Quelle zwischen offiziellem GitHub-Download und Spiegeln, lädt das tgz aus den Releases herunter, prüft SHA-256 und installiert es. Bei Grün wird erklärt, wie man das Preset „Whale Voice Call“ in Purges „Presets – Gültigkeitsbereich“ aktiviert (alle Presets oder Whitelist).
- README: Abschnitt „大肥鱼的话“ entfernt; mehrsprachige README-, NOTICE- und CHANGELOG-Dateien sind unter `docs/i18n/<Sprache>/` organisiert, `locale/` bleibt für das Laden der DSH-Sprachen erhalten und `vendor/` enthält nur noch das NOTICE auf vereinfachtem Chinesisch.
- Version auf `0.1.7` angehoben.

## 0.1.6 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Korrekturen und Verbesserungen

- Hintergrund-Updates: Updates laufen jetzt als Hintergrundaufgabe des Hosts; der Fortschrittshinweis wird zu einer kleinen, ausblendbaren Ecke-Benachrichtigung, die DSH weder blockiert noch verdeckt, und wird nach einem Seitenneuladen aus dem gespeicherten Status fortgesetzt.
- Angepasster Update-Kanal: Vor dem Aktualisieren werden die offizielle npm-Registry, der npmmirror-Spiegel und konfigurierte Registries parallel geprüft; gewählt wird die schnellste Registry mit der Zielversion, damit eine langsame Quelle das Update nicht mehr blockiert.
- Update-Status: `update.apply` liefert sofort einen Auftrag; das neue `update.status` ermöglicht Abfragen und Phasenanzeigen (Kanalauswahl, Prüfung, Deinstallation, Installation, Wiederherstellung, Bestätigung). Der Fortschritt übersteht einen Hot-Reload des Plugins, und die Versionsanzeige aktualisiert sich nach Abschluss des Updates.
- Version auf `0.1.6` angehoben.

## 0.1.5 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Neu und verbessert

- KI-Dateizugriff: Neue schreibgeschützte Dateizugriffe in vier Stufen (Verboten / Nur Arbeitsbereich (Standard) / Ausgewählter Ordner / Alles erlaubt); die KI kann selbst entscheiden, ob sie liest, freigegeben ist ausschließlich das schreibgeschützte Tool `read`; Tools zum Schreiben, Bearbeiten, Patchen, Terminal und Codeausführung usw. sind stets deaktiviert.
- Zugriffsgrenzen: Der Arbeitsbereich-Modus ist auf das Arbeitsverzeichnis der aktuellen Sitzung begrenzt, der Modus „Ausgewählter Ordner“ erlaubt nur einen vorhandenen Ordner mit absolutem Pfad; Dateipfade werden anhand des realen Pfads geprüft, was Ausbrüche über symbolische Links und `..` verhindern kann; die Einstellungsseite enthält nun Stufenauswahl, Pfadeingabe und -prüfung.
- Prompts und Tool-Strategie: Text- und Anrufmodus legen die Regeln für schreibgeschützten Dateizugriff übereinstimmend fest, Dateizugriff und Websuche beeinflussen sich nicht gegenseitig; eine Änderung der Dateizugriffsstufe aktualisiert sofort die sichtbaren Tools und die aktuelle Strategie.
- README: Formulierungen gestrafft und auf einen präzisen enzyklopädischen Stil umgestellt, Erläuterungen zu KI-Dateizugriff, Datenschutz und Zugriffsgrenzen ergänzt; mehrsprachige READMEs, Änderungsprotokoll und Plugin-Metadatenbeschreibung synchron aktualisiert.

## 0.1.4 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Neu und verbessert

- Kostenreferenz: anhand tatsächlicher Messungen in einer Sitzung „生活-AI搭档“ (Leben-KI-Partner) aktualisiert; ein 30-minütiger Anruf kostet etwa 1.31 Yuan (mit zeitlich begrenztem Rabatt etwa 0.68 Yuan, ohne zusätzliche Kosten wie Suche; maßgeblich ist die offizielle Abrechnung von DeepSeek).
- Versionsanzeige: Die Versionsnummern auf der Einstellungsseite und in der Navigation lesen direkt die tatsächliche Version des Plugins und sind daher sofort beim ersten Anzeigen korrekt, ohne Neuladen; nach einem Plugin-Update aktualisieren sie sich automatisch.
- Update-Dialog: Beim Update wird ein Fortschrittsdialog angezeigt, mit klaren Hinweisen bei Erfolg und Fehler; bei Fehlern erscheint der Hinweis „Bitte manuell herunterladen“ mit einem Download-Einstieg; Fehler- und Rollback-Ergebnisse, die DSH zurückgibt, werden korrekt erkannt.
- Mehrsprachigkeit: Plugin-Oberfläche sowie README, NOTICE und CHANGELOG unterstützen alle Sprachen von DSH (简体中文, English, 日本語, Español, Français, Deutsch, Русский, Português (Brasil)); die README bietet eine Sprachauswahl und einen Link zum Änderungsprotokoll, andere Sprachversionen lassen den Schluss und die Danksagung am Ende weg, die nur im vereinfachten Chinesischen behalten werden.
- README: Kostenformulierung aktualisiert; die Stilüberschriften der echten Oberfläche wurden zu „Milchglas“ und „Retrofuturismus“.

## 0.1.3 — 2026-12-30

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Neu und verbessert

- Handy-Zugriff: Das grüne Badge zeigt nun „Handy-Zugriff – zum Kopieren des Links klicken“; ein Klick kopiert den lokalen HTTPS-Eingang, ist der Eingang nicht bereit, wird stattdessen der LAN-Link von dsh-pocket kopiert; der Einstieg zum Anleitungsdialog bleibt erhalten.
- Handy-Zugriff: Die README weist darauf hin, dass der LAN-Dienst von dsh-pocket standardmäßig Port 3081 und der lokale HTTPS-Eingang des Plugins standardmäßig Port 3443 verwendet (bei Belegung automatisch hochgezählt) und an das lokale dsh-pocket weiterleitet.
- Plattformübergreifend: Das lokale HTTPS-Zertifikat wird nun automatisch in reinem Node.js erzeugt (RSA 2048, SHA-256, IP SAN); Windows, Linux und macOS teilen sich dieselbe Implementierung und sind mit dem alten PFX-Cache kompatibel; die Auswahl der Netzwerkschnittstellen unter Linux/macOS wurde optimiert, um virtuelle Schnittstellen zu vermeiden.
- DSH-Kompatibilität: `engines.dsh` wurde auf `>=0.2.3-alpha.3` gelockert und ist mit dem alten Workspace-Pfadfeld kompatibel; auf DSH 0.2.3-alpha.3, 0.2.3-alpha.4, 0.3.0-rc.5 und 0.4.1-alpha.1 wurde das Laden getestet.
- README synchron auf Handy-Zugriffsport, Plattformübergreifendheit und DSH-Kompatibilität aktualisiert und „Worte von 大肥鱼“ aktualisiert.

## 0.1.2 — 2026-12-30

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Behoben und verbessert

- Gedächtnisschichtung: Kern-Gedächtnis, Tagesdetails (sekundengenau), eine Zusammenfassung in einem Satz pro Tag, eine Zusammenfassung in einem Satz pro Monat und die Archivierung der Rohdetails; am Tagesende/Monatsende automatische Organisation mit Unterstützung für Offline-Nachholung.
- Anrufkosten: Während des Anrufs wird der Systemprompt eingefroren, überholte vollständige System-Prompts werden dedupliziert, und das gleitende Kürzen bei 50 Nachrichten wurde durch ein einmaliges Kürzen bei Überschreiten von 200 Nachrichten ersetzt, wodurch die durch Gedächtnisupdates verursachte Cache-Ungültigkeit behoben wird; bei normalem Cache-Treffer kostet ein 30-minütiger Anruf etwa 1–2 Yuan (inklusive Sprachsynthese).
- Weniger KI-Klang: Standardmäßig auf 1–2 umgangssprachliche kurze Sätze verdichtet, um unnötige dritte Sätze, Zusammenfassungen und automatische Rückfragen zu vermeiden, wobei die Persona Vorrang hat.
- Fortschrittsbalken für Wartezeiten: behält die konstante Geschwindigkeit und die Anfangskurve der ersten Sekunde bei, läuft am Ende langsam weiter und bleibt bei langen Wartezeiten nicht mehr stehen.
- Handy-Zugriff: Das `capture`-Attribut der Kamera wurde entfernt, der HTTP-LAN-Eingang leitet zum sicheren HTTPS-Eingang weiter, und die HTTPS-Seite nutzt das Mikrofon des Handys direkt; auf einem echten HarmonyOS-Gerät verifiziert.
- Sprech-Schaltfläche: Leerlauf, Aufnahme, Zuhören, Erkennen/Denken, KI spricht und stummgeschaltet haben klar unterschiedliche Symbole, Farben, Animationen und Beschriftungen.
- Antwortwiederherstellung: Die Audiowiedergabe erhält eine Dauer-Absicherung und einen erzwungenen Abschluss, das Mikrofon prüft die Spur-Verfügbarkeit und stellt den Kontext wieder her; behebt das Problem, dass nach dem Ende der KI-Sprache längere Zeit nicht gesprochen werden konnte.

## 0.1.1 — 2026-12-30

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Behoben

- Behebt das Problem, dass die sechs Stilkarten im Kartenbereich „Echte Oberfläche“ der README nicht angezeigt werden konnten: Backslashes `\` in den Bildpfaden wurden durch Schrägstriche `/` ersetzt.

### Geändert

- Versionsnummer auf `0.1.1` erhöht; die Versionsmarkierung am Ende der README wurde entsprechend aktualisiert.
- Diese Änderungsprotokolldatei neu hinzugefügt.

## 0.1.0 — 2026-12-30

> 以下内容由DeepSeek-V4.1-Flash-1214代写

Erste öffentliche Version.

- Telefonische Echtzeit-Sprachunterhaltung: lokale SenseVoice-Erkennung, DeepSeek-Cloud-Synthese, Untertitel erscheinen Zeichen für Zeichen mit dem Audio, Unterstützung für automatisches Freisprechen und Tippen zum Sprechen.
- Live2D-Bühne des Wal-Mädchens, anpassbare Persona und Gedächtnis, tägliche Anruftagebuch-Karten (sechs Stile, Download als PNG / SVG).
- Der Anrufkontext behält die letzten 50 Nachrichten ohne Systemnachrichten; der Fortschrittsbalken für Wartezeiten verwendet eine 384-Frame-Animation mit Bewegungsinterpolation.
- Handy-Zugriff: erkennt das lokale dsh-pocket und bietet einen lokalen HTTPS-Eingang; Unterstützung für den Rückfall auf den Systemrekorder.
- Benachrichtigungen stummschalten: Unterstützung für dsh-notify-me.

---

- **Der obige Inhalt wurde von DeepSeek-V4.1-Flash-1214 geschrieben**
