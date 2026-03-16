import React, { useState } from 'react';
import '../styles/components.css';

export default function ImportCruise({ onImport, onCancel }) {
  const [importText, setImportText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const predefinedCruises = {
    norway: {
      name: 'Kurzreise Norwegen (AIDAnova)',
      ports: [
        { name: 'Hamburg', date: '2027-12-18' },
        { name: 'Auf See', date: '2027-12-19' },
        { name: 'Bergen', date: '2027-12-20' },
        { name: 'Geirangerfjord', date: '2027-12-21' },
        { name: 'Hamburg', date: '2027-12-23' },
      ],
    },
  };

  // Parse structured port + date input
  const parseReiseText = (text) => {
    const lines = text.split('\n').map(l => l.trim()).filter(l => l);
    const metadata = {};
    const ports = [];

    // Extract metadata - look for dates and ship names
    lines.forEach(line => {
      const nameMatch = line.match(/(?:Reisename|Schiff Name)[:\s]+(.+)/i);
      const shipMatch = line.match(/(?:Schiff)[:\s]+(.+)/i);
      const startDateMatch = line.match(/(?:Startdatum|Termin|ab)[:\s]+(\d{1,2})\.(\d{1,2})\.(\d{4})/i);
      // Try to match date without label: "Fr, 10.04.2026" or "10.04.2026"
      const termMatch = line.match(/(?:Fr|Mo|Di|Mi|Do|Sa|So),?\s*(\d{1,2})\.(\d{1,2})\.(\d{4})/i);
      const simpleDate = line.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);

      if (nameMatch && !shipMatch) metadata.name = nameMatch[1].trim();
      if (shipMatch) metadata.ship = shipMatch[1].trim();
      if (startDateMatch) {
        metadata.startDate = startDateMatch[3] + '-' + startDateMatch[2] + '-' + startDateMatch[1];
      }
      if (!metadata.startDate && termMatch) {
        metadata.startDate = termMatch[3] + '-' + termMatch[2] + '-' + termMatch[1];
      }
      if (!metadata.startDate && simpleDate) {
        metadata.startDate = simpleDate[3] + '-' + simpleDate[2] + '-' + simpleDate[1];
      }
    });

    // Try to parse as table format
    let tableLines = lines.filter(line => line.includes('|'));

    if (tableLines.length === 0) {
      tableLines = lines.filter(line => line.match(/^[D\d]+\s+.+\s+.+/));
    }

    if (tableLines.length > 0) {
      // Table format detected
      if (!metadata.startDate) {
        throw new Error('Bitte geben Sie auch das Startdatum an!\nBeispiel: Termin: 10.04.2026\noder: Fr, 10.04.2026');
      }

      tableLines.forEach(line => {
        if (line.match(/Tag.*Hafen|Tag.*Land|Tag\s+Land|Reisedauer/i)) return;

        let parts = [];

        if (line.includes('|')) {
          parts = line.split('|').map(p => p.trim());
        } else {
          const tokens = line.split(/\s{2,}|\s+/).filter(t => t);

          if (tokens.length >= 3) {
            const tagOrNum = tokens[0];
            let hafen = '–';
            let timeStart = null;

            for (let i = 1; i < tokens.length; i++) {
              if (tokens[i].match(/^\d{2}:\d{2}$|^–$|^—$/)) {
                timeStart = i;
                break;
              }
            }

            if (timeStart !== null) {
              hafen = tokens.slice(1, timeStart).join(' ');
            } else {
              hafen = tokens.slice(1).join(' ');
            }

            parts = [tagOrNum, hafen];
          } else {
            parts = tokens;
          }
        }

        if (parts.length >= 2) {
          const tagOrNum = parts[0];
          let hafen = parts[1] || '–';

          if (parts.length >= 3 && !hafen.match(/Auf|See|–|—/i)) {
            hafen = parts[2];
          }

          hafen = hafen.trim();

          let dayNum = null;
          let actualHafen = null;

          const dayMatch = tagOrNum.match(/(\d+)/);
          if (dayMatch) {
            dayNum = parseInt(dayMatch[1]);
          }

          if (hafen.match(/^(–|—)$/) || hafen.match(/Erholung auf See|auf\s+see/i)) {
            actualHafen = 'Auf See';
          } else if (hafen && hafen.length > 0) {
            actualHafen = hafen;
          }

          if (actualHafen && metadata.startDate) {
            const startDate = new Date(metadata.startDate);
            const currentDate = new Date(startDate);

            if (dayNum !== null && dayNum > 0) {
              currentDate.setDate(currentDate.getDate() + (dayNum - 1));
            } else if (tagOrNum === 'D') {
              // Don't add days
            } else {
              currentDate.setDate(currentDate.getDate() + ports.length);
            }

            const dateStr = currentDate.toISOString().split('T')[0];
            ports.push({ date: dateStr, name: actualHafen });
          }
        }
      });
    }

    // If no ports found in table format, try simple format (DD.MM.YYYY - Hafen)
    if (ports.length === 0) {
      lines.forEach(line => {
        if (line.match(/Reisename|Schiff|Termin|Startdatum|Tag.*Land/i)) return;

        const match = line.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})\s*-\s*(.+)/);
        if (match) {
          const date = `${match[3]}-${match[2]}-${match[1]}`;
          const portName = match[4].trim();
          if (portName && portName.length > 0) {
            ports.push({ date, name: portName });
          }
        }
      });
    }

    if (ports.length === 0) {
      throw new Error('Keine Häfen gefunden. Verwenden Sie eines dieser Formate:\n\n1. Mit Datum:\nTermin: 10.04.2026\nD Deutschland Hamburg – 18:00\n1 Erholung auf See – –\n\n2. Oder manuell:\n10.04.2026 - Hamburg\n11.04.2026 - Auf See');
    }

    return {
      name: metadata.name || `Reise (${metadata.ship || 'Kreuzfahrtschiff'})`,
      ports,
    };
  };

  const handleImportPredefined = async () => {
    try {
      setIsLoading(true);
      setError('');
      await onImport(predefinedCruises.norway);
    } catch (error) {
      setError(`Fehler: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImportCustom = async () => {
    try {
      if (!importText.trim()) {
        setError('Bitte geben Sie die Reisedaten ein');
        return;
      }

      setIsLoading(true);
      setError('');
      const cruiseData = parseReiseText(importText);
      await onImport(cruiseData);
    } catch (error) {
      setError(`Fehler beim Parsen: ${error.message}`);
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="import-cruise-modal">
      <div className="import-cruise-content">
        <h3>🚢 Reise importieren</h3>

        <div className="import-section">
          <h4>Vordefinierte Reise</h4>
          <button
            onClick={handleImportPredefined}
            disabled={isLoading}
            className="btn-primary"
          >
            {isLoading ? 'Wird importiert...' : '✓ Kurzreise Norwegen (AIDAnova)'}
          </button>
          <p className="form-hint">
            10.04.2026 - 18.04.2026 | Hamburg, Bergen, Olden
          </p>
        </div>

        <div className="import-divider">oder</div>

        <div className="import-section">
          <label>Häfen aus Katalog einfügen (Strg+V)</label>
          <textarea
            value={importText}
            onChange={(e) => {
              setImportText(e.target.value);
              setError('');
            }}
            placeholder={`Format 1 - Einfach (DD.MM.YYYY - Hafen):
Reisename: AIDAstella Südafrika & Europa
Schiff: AIDAstella
Startdatum: 22.05.2027

22.05.2027 - Kapstadt
23.05.2027 - Auf See
24.05.2027 - Walvis Bay
25.05.2027 - Auf See
10.06.2027 - Mallorca

Format 2 - Aus Katalog-Tabelle direkt kopieren:
Tag | Land | Hafen | An | Ab
D | Deutschland | Hamburg | – | 18:00
1 | Erholung | – | – | –
2 | Norwegen | Haugesund | 08:00 | 18:00
...`}
            className="import-textarea"
          />
          {error && <p className="form-error">{error}</p>}
        </div>

        <div className="import-actions">
          <button onClick={onCancel} className="btn-secondary">
            Abbrechen
          </button>
          <button
            onClick={handleImportCustom}
            disabled={isLoading}
            className="btn-primary"
          >
            {isLoading ? 'Wird importiert...' : 'Importieren'}
          </button>
        </div>
      </div>
    </div>
  );
}

