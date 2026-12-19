# NVC – Story Mode

Ein englischsprachiger Lernprototyp zur Gewaltfreien Kommunikation. Kapitel 1, Level 1 („The Dirty Dishes“) ist vollständig spielbar. Die anderen Level und Kapitel dienen als Vorschau.

## Lokal starten

Öffne `index.html` in einem aktuellen Browser. Alle drei Programmdateien müssen im selben Ordner liegen. Es gibt keine Installation und keinen Build-Schritt.

Wähle „Continue with the story“ und dann die 1 auf der Karte. Mit Tab erreichst du die Bedienelemente, mit Enter oder der Leertaste aktivierst du die Schaltflächen. Ein erneuter Klick auf Level 1 startet die Übung von vorn.

## Dateien und Anpassungen

- **index.html** enthält die einzelnen Bildschirme als `section`. Ändere hier Überschriften, Fragen und Anweisungen. Die Küchenszene steht im Abschnitt `id="scene"`.
- **style.css** legt das Design fest. Die Farben findest du oben in `:root`, den Rahmen unter `#phone` und die Positionen der Blasen unter `.cloud button:nth-child(...)`. Die Klasse `.show-guides` blendet die vier Hilfsspalten ein. Im Menü oben rechts kannst du Hilfslinien und Animationen umschalten.
- **script.js** steuert die Navigation mit `showScreen()`. Für ein anderes Szenario bearbeitest du die Antworten und Erklärungen in `questions`, die Wortlisten `feelings` und `needs` sowie den Beispielsatz in `showSummary()`. Passe auch den Levelnamen in `drawMap()` an. Die Zusammenfassung zeigt die eigene Auswahl. Der Beispielsatz verwendet eine wertfreie Beobachtung, die ausgewählten Gefühle und Bedürfnisse und eine offene Bitte.
- **README.md** enthält diese Anleitung. Die Datei `wireframe.webp` dient nur als Vorlage und wird von der App nicht geladen.

Fortschritt, Einstellungen und Journal bleiben über `localStorage` im jeweiligen Browser. Lokal geöffnete Dateien und die veröffentlichte Website haben getrennte Speicherbereiche. Manche Browser beschränken den Speicher für lokale Dateien. „Reset progress“ löscht nach Bestätigung Fortschritt und Journal.

## Mit GitHub Pages veröffentlichen

1. Lade `index.html`, `style.css` und `script.js` gemeinsam ins Hauptverzeichnis deines GitHub-Repositorys hoch.
2. Öffne im Repository **Settings → Pages**.
3. Wähle **Deploy from a branch**, deinen Branch (z. B. `main`) und den Ordner **/(root)**. Speichere mit **Save**.
4. Öffne nach der Bereitstellung die auf der Pages-Seite angezeigte Adresse.

Die relativen Dateipfade funktionieren auch in einem Projekt-Unterverzeichnis.
