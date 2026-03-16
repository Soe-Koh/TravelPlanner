import React, { useState } from 'react';
import '../styles/components.css';

/**
 * StageForm - Formular zum Hinzufügen neuer Etappen
 * Der Name wird automatisch aus der Adresse/Koordinaten ermittelt
 */
export default function StageForm({
  onAddStage,
  onAddStageFromAddress,
  disableFormulars = false,
}) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [addressInput, setAddressInput] = useState('');
  const [isLoadingGeocode, setIsLoadingGeocode] = useState(false);

  const handleAddViaCoordinates = () => {
    console.log('📝 handleAddViaCoordinates called');
    if (!startDate || !endDate) {
      alert('Bitte füllen Sie Start- und Enddatum aus');
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      alert('Startdatum muss vor Enddatum liegen');
      return;
    }

    console.log('✅ Calling onAddStage with:', startDate, endDate);
    onAddStage(startDate, endDate);
    resetForm();
  };

  const handleAddViaAddress = async () => {
    if (!addressInput || !startDate || !endDate) {
      alert('Bitte füllen Sie alle Felder aus');
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      alert('Startdatum muss vor Enddatum liegen');
      return;
    }

    setIsLoadingGeocode(true);
    await onAddStageFromAddress(addressInput, startDate, endDate);
    setIsLoadingGeocode(false);
    resetForm();
  };

  const resetForm = () => {
    setStartDate('');
    setEndDate('');
    setAddressInput('');
  };

  return (
    <div className="stage-form">
      <h3>Neue Etappe</h3>

      <div className="form-group">
        <label>Zeitraum *</label>
        <div className="date-range">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            disabled={disableFormulars}
          />
          <span>bis</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            disabled={disableFormulars}
          />
        </div>
      </div>

      <div className="form-divider">oder</div>

      <div className="form-group">
        <label>Adresse eingeben (optional)</label>
        <input
          type="text"
          placeholder="z.B. Berlin, Germany"
          value={addressInput}
          onChange={(e) => setAddressInput(e.target.value)}
          disabled={disableFormulars || isLoadingGeocode}
          onKeyPress={(e) => {
            if (e.key === 'Enter') handleAddViaAddress();
          }}
        />
        <button
          onClick={handleAddViaAddress}
          className="btn-secondary"
          disabled={disableFormulars || isLoadingGeocode}
        >
          {isLoadingGeocode ? 'Wird geladen...' : 'Von Adresse hinzufügen'}
        </button>
      </div>

      <div className="form-divider">oder</div>

      <button
        onClick={handleAddViaCoordinates}
        className="btn-primary"
        disabled={!startDate || !endDate || disableFormulars}
      >
        Auf Karte klicken & hinzufügen
      </button>

      <p className="form-hint">
        💡 Der Name wird automatisch aus der Adresse oder dem Ort ermittelt
      </p>
    </div>
  );
}
