import React from 'react';
import { generateId } from '../utils/storage';

const MAX_PORTS = 6;

const PORT_PRESET_COLORS = [
  '#f39c12', '#e67e22', '#9b59b6', '#1abc9c', '#e74c3c', '#3498db',
];

function Ports({ settings, onSettingsChange }) {
  const ports = settings.ports || [];

  const handleAddPort = () => {
    if (ports.length >= MAX_PORTS) return;
    const newPort = {
      id: generateId(),
      name: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
      color: PORT_PRESET_COLORS[ports.length % PORT_PRESET_COLORS.length],
    };
    onSettingsChange({ ...settings, ports: [...ports, newPort] });
  };

  const handleRemovePort = (id) => {
    onSettingsChange({ ...settings, ports: ports.filter(p => p.id !== id) });
  };

  const handleUpdatePort = (id, field, value) => {
    onSettingsChange({
      ...settings,
      ports: ports.map(p => p.id === id ? { ...p, [field]: value } : p),
    });
  };

  return (
    <div className="settings">
      <section className="settings-section">
        <h2>Port Calls</h2>
        <p className="rotation-summary">
          Add up to {MAX_PORTS} port calls. Each will shade the calendar with the chosen color.
        </p>

        <div className="port-list">
          {ports.map((port, index) => (
            <div key={port.id} className="port-item">
              <div className="port-item-header">
                <input
                  type="color"
                  value={port.color}
                  onChange={(e) => handleUpdatePort(port.id, 'color', e.target.value)}
                  className="color-picker"
                  title="Change color"
                />
                <input
                  type="text"
                  value={port.name}
                  onChange={(e) => handleUpdatePort(port.id, 'name', e.target.value)}
                  className="name-input"
                  placeholder={`Port name (e.g. Rotterdam)`}
                />
                <button
                  className="btn-remove"
                  onClick={() => handleRemovePort(port.id)}
                  title="Remove port"
                >
                  ×
                </button>
              </div>
              <div className="port-item-dates">
                <div className="port-date-field">
                  <label>From:</label>
                  <input
                    type="date"
                    value={port.startDate}
                    onChange={(e) => handleUpdatePort(port.id, 'startDate', e.target.value)}
                  />
                </div>
                <div className="port-date-field">
                  <label>To:</label>
                  <input
                    type="date"
                    value={port.endDate}
                    min={port.startDate}
                    onChange={(e) => handleUpdatePort(port.id, 'endDate', e.target.value)}
                  />
                </div>
                <div
                  className="port-color-preview"
                  style={{ backgroundColor: port.color }}
                  title={port.name || `Port ${index + 1}`}
                />
              </div>
            </div>
          ))}
        </div>

        {ports.length < MAX_PORTS ? (
          <button className="btn-add port-add-btn" onClick={handleAddPort}>
            + Add Port ({ports.length}/{MAX_PORTS})
          </button>
        ) : (
          <p className="rotation-summary" style={{ marginTop: '1rem' }}>
            Maximum of {MAX_PORTS} port calls reached.
          </p>
        )}
      </section>

      {ports.length > 0 && (
        <section className="settings-section">
          <h2>Port Legend</h2>
          <div className="port-legend-list">
            {ports.map((port) => (
              <div key={port.id} className="port-legend-item">
                <span
                  className="port-legend-swatch"
                  style={{ backgroundColor: port.color }}
                />
                <span className="port-legend-name">
                  {port.name || '(unnamed)'}
                </span>
                <span className="port-legend-dates">
                  {port.startDate} → {port.endDate}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default Ports;
