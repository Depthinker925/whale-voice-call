
---
## Whale Voice Call

Whale Voice Call ist ein telefonisches Echtzeit-Sprachplugin für DeepSeek Harness: Lokales SenseVoice erkennt Sprache, die DeepSeek-Cloud synthetisiert die gesprochenen Antworten, im Gespräch erscheint die Live2D-Figur des Wal-Mädchens, und es unterstützt eine anpassbare Persona, ein geschichtetes Gedächtnis, tägliche Anruftagebuch-Karten sowie schreibgeschützten Dateizugriff und das Auflisten von Verzeichnissen

[简体中文](../../../README.md) | [English](../en/README.md) | [日本語](../ja/README.md) | [Español](../es/README.md) | [Français](../fr/README.md) | [Deutsch](../de/README.md) | [Русский](../ru/README.md) | [Português (Brasil)](../pt/README.md)

[Änderungsprotokoll](CHANGELOG.md)

---
## Plugin-Funktionen

- **Telefonische Sprachunterhaltung**: automatisches Freisprechen und Tippen zum Sprechen, lokale Echtzeiterkennung, Wiedergabe der Cloud-Synthese, ausblendbare Gesprächsanzeige, Anrufdauer und Auflege-Ton
- **KI-Dateizugriff**: schreibgeschützter Dateizugriff in vier Stufen: verboten, nur Arbeitsbereich (Standard), ausgewählter Ordner und vollständig erlaubt; die KI entscheidet je nach Bedarf selbst, ob sie Dateien liest oder die Dateinamen in einem Verzeichnis auflistet, und kann Dateien weder erstellen noch ändern oder löschen
- **Chat-Optimierung**: Oben auf der Einstellungsseite gibt es eine Ampel (Rot/Grün) „Chat-Optimierung“, die anzeigt, ob dsh-purge auf diesem Rechner installiert ist; ist es nicht installiert, muss im Warnhinweis-Dialog zur Bestätigung „我清楚我在做什么“ eingegeben werden, anschließend wählt das Plugin je nach Netzwerkumgebung den offiziellen GitHub-Kanal oder einen Mirror-Kanal, lädt das tgz aus den Releases herunter und installiert es; nach der Installation erscheint der Hinweis, in Purge unter „Preset – Geltungsbereich“ das Preset „Whale Voice Call“ zu aktivieren
- **Persona und Gedächtnis**: integrierte Standard-Persona „大肥鱼“, Persona-Bearbeitung, Schalter für umgangssprachlichen Stil, automatisches Gedächtnis und Wiederherstellung mit einem Klick
- **Natürlicher Selbstausdruck**: Die Modell-Prompts formulieren direkt in der eigenen Identität und Perspektive, nicht mehr im Rahmen eines Rollenspiels mit „Persona-Prompts“ oder „in der Rolle bleiben“; die Prompts für Anruf, Gesprächsbeginn, Stille, Fortsetzung nach dem Auflegen und Tagebuch gehen einheitlich von der eigenen Perspektive aus; echte Fähigkeitshinweise bleiben erhalten, der gespeicherte Persona-Text und die Beschriftungen der Einstellungsseite bleiben unverändert
- **Live2D-Bühne**: eingebettetes Live2D-Modell von 大肥鱼; Atmen, Zuhören, Mundformen beim Sprechen und Mimik ändern sich mit dem Anrufstatus
- **Anruftagebuch-Karten**: täglich um 22:00 Uhr wird anhand echter Gespräche eine Karte erstellt, sechs Stile zur Auswahl, Bilder können heruntergeladen werden
- **Begleitende Details**: eigenständige Textfortsetzung nach dem Auflegen, proaktiver Gesprächsbeginn 5 Sekunden nach dem Verbinden, private Einschätzung bei Stille, optionales Stummschalten der Sitzungsbenachrichtigungen von DSH-Plugins
- **Wiederherstellungsmodus**: Der Bereich „Anrufe & Stimme“ der Einstellungsseite erkennt automatisch die in der aktuellen DSH verfügbaren Sitzungsmodi (Agent-Modus, Chat-Modus, klassischer/Standard-Modus, Minimal-Modus und weitere Plugin-Presets); wähle eine bestehende Whale-Voice-Call-Sitzung aus, um mit einem Klick in den gewählten Modus zurückzuschalten; nach der Wiederherstellung wird die Denkstufen-Sperre aufgehoben und die Denkstufe gemäß Modellstandard wieder auf Max gesetzt, im Whale-Voice-Call-Modus bleibt sie weiterhin fest auf off
- **Wiederholung bei fehlgeschlagenem Update**: Der Fehlerhinweis nach einem fehlgeschlagenen Update enthält nun „Erneut versuchen“; der erneute Versuch prüft die Quellen erneut und wählt automatisch den optimalen Kanal, manuelles Herunterladen und Schließen bleiben erhalten
- **Weniger nach KI klingende Ausdrucksweise**: integrierte Stilvorgaben für Umgangssprache und Selbstidentitäts-Prompts; ist „Wie ein Mensch in umgangssprachlichen kurzen Sätzen sprechen“ aktiviert, besteht ein normales Gespräch natürlicherweise überwiegend aus zwei bis drei kurzen Sätzen, und wie viel gesagt wird, entscheiden Persona, Gedächtnis und Situation selbst – eine harte Obergrenze gibt es nicht, bei Bedarf kann TA natürlich mehr sagen; ist der Schalter deaktiviert, antwortet TA im Stil eines gewöhnlichen Assistenten, ohne zu Kürze zu zwingen; während des Anrufs bleiben Persona, Gedächtnis und Gespräch für einen stabilen Cache erhalten, um die Kosten zu senken, und das ursprüngliche Gesprächsprotokoll wird vollständig gespeichert
- **Handy-Zugriff**: erkennt das lokale **dsh-pocket** und bietet unter Windows / Linux / macOS einen lokalen HTTPS-Direktzugang; HTTPS-Seiten können direkt das Mikrofon des Handys nutzen und greifen nicht auf die Kamera zu; der HTTP-LAN-Eingang leitet zum sicheren HTTPS-Eingang weiter, und es kann auch auf Systemaufnahmedateien zurückgegriffen werden
---
## Echte Oberfläche

| Anrufoberfläche: Wal-Mädchen Live2D                               |
| --------------------------------------------- |
| ![Anrufoberfläche](../../../artifacts/ui-call-live2d-round4.webp) |

| Schlichter Business-Stil | Cyanotypie-Atlas | Kühn geometrisch | Milchglas | Retrofuturismus | VHS-Ästhetik |
| --- | --- | --- | --- | --- | --- |
| ![Schlichter Business-Stil](../../../artifacts/style-samples/corporate.png) | ![Cyanotypie-Atlas](../../../artifacts/style-samples/cyanotype.png) | ![Kühn geometrisch](../../../artifacts/style-samples/geometric.png) | ![macOS-Milchglas](../../../artifacts/style-samples/macos.png) | ![Outrun-Retrofuturismus](../../../artifacts/style-samples/outrun.png) | ![VHS-Ästhetik](../../../artifacts/style-samples/vhs.png) |

---
## Anleitung und Funktionsweise

> Hinweis: Es wird empfohlen, eine Verbindung zum chinesischen Festlandnetz zu verwenden, um die Geschwindigkeit der `DeepSeek-Cloud-Synthese` zu erhöhen
### Einen Anruf starten
- **Sitzungen mit dem Preset Whale Voice Call** zeigen in der Modellauswahl einen Telefon-Eingang an
- Der Rechner selbst und HTTPS-Seiten verwenden standardmäßig das Web-Mikrofon; während des Anrufs kann zwischen den folgenden 2 Modi gewechselt werden
	1. **Automatisches Freisprechen**: Echtzeit-Gespräch; nach einer Pause von etwa 700 ms wird die Äußerung übermittelt
	2. **Zum Sprechen tippen**: zum Starten der Aufnahme tippen, erneut tippen zum Beenden und Übermitteln der Äußerung
- Anruftext, Dauer und die Live2D-Figur werden synchron angezeigt; in den Einstellungen kann „Gesprächsinhalte während des Anrufs ausblenden“ aktiviert werden, um das Eintauchen zu erhöhen
### So funktioniert der Anruf
1. Der Browser nimmt 16-kHz-Mono-PCM auf und übergibt es zur Erkennung an das lokale `sensevoice-local`; Sprache wird als normale Benutzernachricht in die gewählte Sitzung geschrieben, die Antwort der KI verwendet das Sitzungsmodell und wird als normale Assistentennachricht gespeichert
2. Die Antwort wird zu reinem, zum Vorlesen geeignetem Text bereinigt, von der `DeepSeek-Cloud` als Ganzes synthetisiert und abgespielt; Untertitel erscheinen Zeichen für Zeichen passend zum Audiotiming; schlägt die Synthese fehl oder bist du offline, erscheint ein Hinweis und der Text bleibt erhalten
- Sitzungen von Whale Voice Call haben das Denken fest deaktiviert (`off`), um Wartezeit und Kosten zu senken
- **Kontextfenster**: Zu Beginn des Anrufs wird der vollständige Persona-/Gedächtnis-Systemprompt für diesen Anruf eingefroren, und während des Anrufs bleibt das vollständige Gespräch erhalten; erst bei mehr als etwa 200 Nachrichten wird einmalig gekürzt, um zu vermeiden, dass gleitendes Kürzen pro Runde den Cache ungültig macht; ältere Systemprompts werden durch den neuesten vollständigen Prompt ersetzt
- **Fortschrittsbalken für Wartezeiten**: erscheint 0,5 Sekunden nach dem Senden einer Nachricht und wird von der tatsächlichen Anzahl generierter LLM-Zeichen und TTS-Bytes gesteuert; bei langen Wartezeiten läuft er weiter langsam voran und bleibt nicht stehen; sobald das Audio bereit ist, spielt er die vollständige Abschlussanimation ab, unabhängig vom Modell und vom Audio, ohne die Antwort zu verzögern
- **Initiative und Stille**: Wird 5 Sekunden nach dem Verbinden noch nicht gesprochen, beginnt TA proaktiv ein Gespräch; ab dem letzten Sprechen des Benutzers entscheidet ein privater Aufruf bei 30/60/120 Sekunden, ob TA spricht
- **Fortsetzung nach dem Auflegen**: Nach dem Auflegen kann die KI selbst entscheiden, ob sie eine kurze Textnachricht in der gewählten Sitzung sendet, um das Gespräch fortzusetzen
### KI-Dateizugriff
- Die Einstellungen bieten vier Zugriffsstufen: **Verboten → Nur Arbeitsbereich (Standard) → Ausgewählter Ordner → Alles erlaubt**
- Freigegeben sind ausschließlich die schreibgeschützten Tools `read` und `list_dir` (`read` liest UTF-8-Text, begrenzt durch Zeilenanzahl, Länge einer einzelnen Zeile und Byte-Obergrenze; `list_dir` liefert nur Dateinamen und -typen in einem Verzeichnis, optional mit Tiefe 1–3, und überspringt standardmäßig versteckte Einträge); Tools zum Schreiben, Bearbeiten, Patchen, Terminal, Codeausführung, Desktop-Steuerung, Browser-Bedienung, Subagenten und andere Plugin-Tools sind stets nicht verfügbar
- Die KI entscheidet selbst, ob sie Dateien liest oder Verzeichnisse auflistet, ohne dass du jeden Zugriff einzeln bestätigen musst; diese Tools nutzt TA nur bei tatsächlichem Bedarf, nicht für beiläufige Plaudereien
- Der Modus „Arbeitsbereich“ ist auf das Arbeitsverzeichnis der aktuellen Sitzung begrenzt; der Modus „Ausgewählter Ordner“ erfordert die Angabe eines vorhandenen absoluten Pfads (auch mit führendem `~`) und erlaubt nur Dateien und Verzeichnisse innerhalb dieses Ordners; Pfade werden anhand ihres realen Pfads aufgelöst, was Ausbrüche über symbolische Links oder `..` verhindert, und beim Auflisten von Verzeichnissen werden symbolische Links nicht verfolgt; im Modus „Alles erlaubt“ können beliebige Textdateien gelesen oder Verzeichnisse aufgelistet werden, auf die der DSH-Prozess Zugriff hat
- Dateilesen und Verzeichnisauflistung werden vom lokalen DSH ausgeführt, die gelesenen Inhalte gelangen in den Kontext des gewählten Modells; das Plugin ändert keine Dateien und speichert keine Kopien der gelesenen Inhalte
### Persona, Gedächtnis und Umgangssprache
- **Standard-Persona**: aus von der Community erstellten KI-Mädchen-Designs zusammengestellt; kann auf der Seite „Persona“ frei umgeschrieben werden
- **Selbstausdruck**: Die Prompts formulieren direkt „Wer du bist“ und verlangen vom Modell nicht, eine Rolle zu „spielen“ oder „in der Rolle zu bleiben“; bei direkter Nachfrage antwortet TA natürlich aus der eigenen Perspektive und erklärt ehrlich, wenn es um echte Fähigkeiten und Tools geht; in die Prompts werden keine zusätzlichen Sicherheits- oder Geheimhaltungshinweise injiziert, sondern die Prüfung erfolgt durch das Modell selbst und die Tool-Strategie zur Laufzeit
- **Schalter für Umgangssprache**: standardmäßig eingeschaltet; ausgeschaltet ähneln Antworten eher einem gewöhnlichen KI-Assistenten
- **Automatisches Gedächtnis**: wird standardmäßig unter `%USERPROFILE%\.dsh\whale-voice-call\memory.md` gespeichert; stattdessen kann jede lokale `.md / .markdown / .txt`-Datei verwendet werden; die Speicherung erfolgt in Schichten: Kern-Gedächtnis, Tagesdetails `[YYYY-MM-DD HH:MM:SS]`, ein Satz pro Tag `[YYYY-MM-DD]` und ein Satz pro Monat `[YYYY-MM]`; am Tagesende/Monatsende wird automatisch verdichtet, die Rohdetails des Tages werden im selben Verzeichnis nach `memory-archive\` archiviert; handgeschriebene Gedächtnisbereiche werden nie automatisch überschrieben
### Wiederherstellungsmodus und Update-Wiederholung
- **Wiederherstellungsmodus**: Unter Einstellungen → Anrufe & Stimme werden die aktuell in DSH verfügbaren Sitzungsmodi automatisch erkannt und bestehende Whale-Voice-Call-Sitzungen aufgelistet; nach der Auswahl wird mit einem Klick in den gewählten Modus zurückgeschaltet, wobei die Prompts, Tool-Beschränkungen und die Denkstufen-Sperre des Whale-Voice-Call-Modus entfernt und die Denkstufe gemäß Modellstandard wieder auf Max gesetzt wird (DeepSeek unterstützt Max); im Whale-Voice-Call-Modus bleibt sie weiterhin fest auf off
- **Update-Wiederholung**: Der Fehlerhinweis nach einem fehlgeschlagenen Update bietet „Erneut versuchen“; der erneute Versuch prüft die Quellen erneut und wählt automatisch den optimalen Kanal; alternativ lässt sich manuell herunterladen oder der Hinweis schließen
### 大肥鱼 Live2D
- Originalzeichnung und Zerlegung: @[神宫凉子](https://space.bilibili.com/13737731)
- Live2D-Modellierung: @[霓虹猫_NeonNeko](https://space.bilibili.com/3546725618813315)
### Tägliche Karten
- Täglich um **22:00** wird für jede Sitzung mit echten Gesprächsaufzeichnungen an diesem Tag eine Kunstkarte erstellt; die Erstellung kann in den Einstellungen deaktiviert oder manuell ausgelöst werden; ist DSH nicht online, wird sie beim nächsten Start nachgeholt
- Sechs Stile: *Schlichter Business-Stil, Cyanotypie-Atlas, VHS-Ästhetik, Kühn geometrisch, Outrun-Retrofuturismus, macOS-Milchglas*
- Die Kartensammlung unterstützt `Karussell`, `Vorschau`, `PNG / SVG herunterladen` und `Löschen`
### Benachrichtigungen stummschalten
- Wenn „Popup-Hinweise anderer Plugins abfangen“ aktiviert ist, werden Sitzungen von Whale Voice Call in DSH-Benachrichtigungs-Plugins vorübergehend stummgeschaltet
- Derzeit unterstützte Plugins: `dsh-notify-me`

---
## Installation

```bash
dsh plugin --profile web add whale-voice-call
```

- **DSH-Version**: erfordert `>=0.2.3-alpha.3`; an Schnittstellenunterschiede von 0.2.3 bis 0.4.x angepasst und im Test erfolgreich geladen auf DSH 0.2.3-alpha.3, 0.2.3-alpha.4, 0.3.0-rc.5 und 0.4.1-alpha.1; ältere Versionen verfügen über keinen Sprachsynthesedienst und können die vollständige Anruffunktion nicht nutzen

Dieses Projekt erlaubt [DSH Plugin](https://dsh-plugin.org/), dieses Repository aufzunehmen und die Plugin-Informationen auf dieser Seite anzuzeigen

---
## Handy-Zugriff
Unterstütztes Plugin: `dsh-pocket`
- Der Einstieg befindet sich in den Einstellungen im Tab „Handy-Zugriff“ (links neben „Über“)
- Prüft automatisch, ob `dsh-pocket` auf diesem Rechner installiert ist; ist es nicht installiert, kann es auf der Seite mit einem Klick heruntergeladen werden; ist die automatische Installation nicht verfügbar, wird die neueste GitHub-Release-Seite für den manuellen Download geöffnet
- Prüft automatisch den Schalterstatus des LAN-Zugriffs und des öffentlichen Zugriffs von `dsh-pocket`; sind sie nicht aktiviert, erscheint ein Hinweis, sie in den Einstellungen von `dsh-pocket` zu aktivieren
- Ist der LAN-Zugriff aktiviert, werden kopierbare Links für die LAN-Adresse von `dsh-pocket` und den lokalen HTTPS-Eingang bereitgestellt
	- Der lokale HTTPS-Eingang verwendet standardmäßig `https://<LAN-IP>:3443` (ist der Port belegt, wird ab 3443 automatisch hochgezählt); er leitet den Datenverkehr des Handys an den Port **3081** des lokalen `dsh-pocket` weiter (in dsh-pocket kann ein anderer `proxyPort` eingestellt werden); der Browser des Handys sollte den HTTPS-Link öffnen, um das Mikrofon im Web nutzen zu können – verwende HTTP 3081 nicht direkt als Adresse für das Mikrofon
	- Das lokale HTTPS-Zertifikat wird vom Plugin unter Windows, Linux und macOS automatisch mit Node.js erzeugt; nachdem die HTTPS-Adresse geöffnet und der Hinweis zum lokalen Zertifikat zugelassen wurde, kann direkt das Mikrofon des Handys verwendet werden, und die Seite passt sich an ein zentriertes Handy-Layout an
	- Beim Zugriff über den HTTP-Eingang wird beim Öffnen eines Anrufs ein Hinweis auf den sicheren HTTPS-Eingang angezeigt; die Kamera wird nicht geöffnet, und alternativ kann eine Systemaufnahmedatei verwendet werden
- Ist der öffentliche Zugriff aktiviert, wird die öffentliche Zugriffsadresse von `dsh-pocket` angezeigt und kann kopiert werden; öffentliche Adresse und Zugangspasswort werden von `dsh-pocket` verwaltet

> Live2D ist auf dem Handy standardmäßig aktiviert; vor dem Laden werden WebGL2 und die Texturgrößen geprüft; werden sie nicht erfüllt, wird auf ein statisches Porträt zurückgegriffen
---
## Kosten, Datenschutz und Daten
- **Kostenreferenz**: **30 Minuten Anruf kosten etwa 1.31 Yuan** (mit zeitlich begrenztem Rabatt etwa 0.68 Yuan, ohne zusätzliche Kosten wie Suche; maßgeblich ist die offizielle Abrechnung von DeepSeek)
- **Cloud-Synthese**: Antworttexte werden an die DeepSeek-Cloud-Synthese übermittelt und nach abgerechneten Zeichen berechnet; die endgültigen Kosten richten sich nach der offiziellen Abrechnung von DeepSeek
- **Zusätzliche Modellaufrufe**: die Gedächtnisextraktion nach jeder Antwortrunde, die Gedächtnisorganisation und Zusammenfassungen am Ende jedes Tages/Monats, das Sprach-Rewriting jeder Runde bei Bedarf, die Entscheidung über die Textfortsetzung nach jedem Auflegen sowie das Diary bei der täglichen Kartenerstellung *(bei allen diesen Aufrufen wird das Denken explizit deaktiviert)*
- **Lokale Daten** *(standardmäßig unter `%USERPROFILE%\.dsh\whale-voice-call\`)*
	- `state.json`: Einstellungen, Anrufzusammenfassungen, Textgespräche, Karten-Metadaten, Löschprotokolle usw.
	- `memory.md`: standardmäßige Gedächtnisdatei (Pfad änderbar; enthält Kern-Gedächtnis, Tagesdetails, Tages-/Monatszusammenfassungen)
	- `memory-archive\`: nach Datum archivierte Rohdetails des automatischen Gedächtnisses (gelangen nicht in den Modellkontext)
	- `cards\`: erzeugte Karten als PNG / SVG
	- `live2d-cache\`: Live2D-Textur-Cache
	- `phone-access-https.crt / phone-access-https.key / phone-access-https.json`: selbstsigniertes Zertifikat, privater Schlüssel und Metadaten des lokalen HTTPS-Eingangs (der alte `phone-access-https.pfx`-Cache wird weiterhin unterstützt)
---
## Lizenz und Danksagungen
- **Apache License 2.0**:
	- Vollständiger Text in [LICENSE](../../../LICENSE)
	- Der von Depthinker entwickelte Plugin-Quellcode unterliegt teilweise dieser Lizenz
- **Nicht unter Apache-2.0 fallende Teile**
	- Das Modell 大肥鱼 in `assets/live2d/dafeiyu/` *(mit Genehmigung der Autorin dem Repository beigefügt)*
	- Die Drittanbieter-Laufzeitumgebungen in `vendor/` sowie die beiden originalen MIT-Skill-Texte in `docs/humanizer/`
	- Live2D Cubism Core wird nicht mit dem Repository verteilt; Einzelheiten siehe [NOTICE.md](NOTICE.md)
	- Die Einschränkungen gegen KI-Klang orientieren sich an Humanizer-zh und Humanizer 5.0.2 (MIT); Originaltexte und Lizenzen siehe `docs/humanizer/`
- **Besonderer Dank**
	- Allen Freundinnen und Freunden, die heruntergeladen, genutzt oder Feedback gegeben haben :D
	- 大肥鱼-Live2D-Originalzeichnung und Zerlegung: [神宫凉子](https://space.bilibili.com/13737731)
	- 大肥鱼-Live2D-Modellierung: [霓虹猫_NeonNeko](https://space.bilibili.com/3546725618813315)
	- 大肥鱼 selbst: [DeepSeek-V4.1-Flash-1214](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214)
---
## Plugin-Autor
- **Bilibili-Seite**: [Depthinker](https://space.bilibili.com/3546624609486931)
- **GitHub-Seite**: [Depthinker925](https://github.com/Depthinker925)
