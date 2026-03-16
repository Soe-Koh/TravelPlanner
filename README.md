# 🧳 Travel Planner - Wetter-fokussierte Reiseplanungs-App

Eine webbasierte Applikation zur Reiseplanung mit intelligenter Wetterintegration. Planen Sie Ihre Reisen, visualisieren Sie Etappen auf einer interaktiven Karte, und erhalten Sie automatische Wetterprognosen mit Fallback auf historische Mittelwerte.

## Features

✨ **Interaktive Kartenverwaltung**
- Leaflet-basierte OpenStreetMap Visualisierung
- Klicken Sie auf die Karte, um Etappen hinzuzufügen
- Drag & Drop zur Anpassung von Marker-Positionen
- Polyline verbindet alle Etappen

📍 **Etappenverwaltung**
- Mehrere Routen erstellen und speichern
- Etappen hinzufügen, bearbeiten, löschen
- Reordering mit einfachen Up/Down-Buttons
- Zeitraum pro Etappe definieren

🌤️ **Intelligente Wetterintegration**
- **Prognose**: Für Daten bis 16 Tage in der Zukunft (Open-Meteo Forecast API)
- **Historische Mittelwerte**: Für längerfristige Planungen aus den letzten 5 Jahren
- Automatische Fallback-Logik zwischen Prognose und historischen Daten
- Tägliche Wetterdaten: Temperatur (Max/Min), Niederschlag, Windgeschwindigkeit

💾 **Persistierung**
- Alle Routes und Etappen werden im Browser (localStorage) gespeichert
- Automatisches Speichern bei jeder Änderung
- Keine Registrierung oder Cloud-Synchronisierung nötig

## Tech Stack

- **Frontend**: React 18 + Vite
- **Karten**: Leaflet.js + React-Leaflet
- **Wetter-API**: Open-Meteo (kostenlos, keine API-Keys)
- **Geocoding**: OSM Nominatim (optional)
- **Persistierung**: Browser LocalStorage

## Installation

### Voraussetzungen
- Node.js 18+ installiert

### Setup

```bash
# 1. Repository klonen
cd TravelPlanner

# 2. Frontend-Dependencies installieren
cd frontend
npm install

# 3. Dev-Server starten
npm run dev
```

Die App sollte sich unter `http://localhost:5173` öffnen.

## Verwendung

### Neue Route erstellen
1. Klicken Sie auf "+ Neue Route erstellen"
2. Geben Sie einen Namen ein (z.B. "Urlaub 2026")

### Etappen hinzufügen

**Option 1: Über Karte**
- Füllen Sie das Formular aus (Name, Datum)
- Klicken Sie auf die Karte um Koordinaten zu erfassen
- Button "Auf Karte klicken & hinzufügen"

**Option 2: Über Adresse**
- Füllen Sie das Formular aus (Name, Datum)
- Adresse eingeben (z.B. "Berlin, Germany")
- Button "Von Adresse hinzufügen"

### Marker bearbeiten
- Marker auf der Karte **draggen** um Position anzupassen
- Etappe in der Liste **löschen** mit 🗑️ Button
- Etappen **reordern** mit ⬆️ / ⬇️ Buttons

### Wetter anzeigen
- Wetterdaten werden automatisch geladen
- Grüne Badges zeigen ob Daten Prognose (📈) oder historisch (📊) sind
- Hover über Etappe für Details

### Routen verwalten
- Dropdown am Top zum Wechseln zwischen Routes
- "+ Button" für neue Route
- "🗑️ Button" um aktuelle Route zu löschen

## API-Referenzen

### Open-Meteo API
- **Forecast**: https://api.open-meteo.com/v1/forecast
- **Archive**: https://archive-api.open-meteo.com/v1/archive
- **Kostenlos**, keine API-Keys nötig, keine Rate-Limits

### OSM Nominatim
- **Geocoding**: https://nominatim.openstreetmap.org/search
- **Kostenlos**, 1 Request pro Sekunde Rate-Limit

## Projektstruktur

```
frontend/
├── src/
│   ├── components/
│   │   ├── Map.jsx           # Leaflet Karte
│   │   ├── StageForm.jsx     # Eingabe-Formular
│   │   ├── StageList.jsx     # Etappenliste
│   ├── services/
│   │   ├── weatherService.js # Open-Meteo Integration
│   │   ├── storageService.js # localStorage
│   │   ├── geocodingService.js # OSM Nominatim
│   ├── styles/
│   │   ├── App.css
│   │   ├── Map.css
│   │   ├── components.css
│   ├── App.jsx              # Main App
│   └── main.jsx
├── index.html
└── package.json
```

## Browser-Kompatibilität

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers

## Häufige Probleme

### Wetterdaten laden nicht
- Überprüfen Sie die Internetverbindung
- Prüfen Sie die Browser-Konsole (F12) auf Fehler
- Open-Meteo API könnte überlastet sein - Later nochmal versuchen

### Marker-Koordinaten sind falsch
- Stellen Sie sicher, dass Sie exakt auf der Karte klicken
- Zoom nah heran für bessere Genauigkeit
- Alternative: Adresse eingeben für Geocoding

### Daten werden nicht gespeichert
- Überprüfen Sie, dass localStorage aktiviert ist
- Private/Incognito-Mode erlauben LocalStorage nicht - normalen Browser verwenden
- Überprüfen Sie den verfügbaren Speicherplatz

## Zukunfts-Features

- ✓ PDF Export von Routen
- ✓ Benutzer-Authentifizierung und Cloud-Sync
- ✓ Mobile App (React Native)
- ✓ Wetter-Grafiken und Analysen
- ✓ Offline-Modus

## Lizenz

MIT - Frei verwendbar für private und kommerzielle Projekte

## Kontakt & Support

Für Fragen oder Feature-Requests:
- GitHub Issues: [Link]
- Email: [Kontakt]

---

Viel Spaß mit dem Travel Planner! 🌍✈️
