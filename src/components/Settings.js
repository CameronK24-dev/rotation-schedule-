import React, { useState } from 'react';
import { generateId } from '../utils/storage';

const PRESET_COLORS = [
  '#3498db', '#e74c3c', '#2ecc71', '#f39c12', '#9b59b6',
  '#1abc9c', '#e67e22', '#34495e', '#16a085', '#c0392b',
  '#27ae60', '#8e44ad', '#2980b9', '#d35400', '#7f8c8d',
];

function Settings({ settings, onSettingsChange }) {
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(PRESET_COLORS[0]);
  const [newFirstDay, setNewFirstDay] = useState(new Date().toISOString().split('T')[0]);

  const handleAddCrew = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const newMember = {
      id: generateId(),
      name: newName.trim(),
      color: newColor,
      firstDayOn: newFirstDay,
    };

    onSettingsChange({
      ...settings,
      crewMembers: [...settings.crewMembers, newMember],
    });

    setNewName('');
    setNewColor(PRESET_COLORS[(settings.crewMembers.length + 1) % PRESET_COLORS.length]);
  };

  const handleRemoveCrew = (id) => {
    onSettingsChange({
      ...settings,
      crewMembers: settings.crewMembers.filter(m => m.id !== id),
    });
  };

  const handleUpdateCrew = (id, field, value) => {
    onSettingsChange({
      ...settings,
      crewMembers: settings.crewMembers.map(m =>
        m.id === id ? { ...m, [field]: value } : m
      ),
    });
  };

  const handleRotationChange = (field, value) => {
    const numValue = parseInt(value, 10);
    if (numValue > 0 && numValue <= 365) {
      onSettingsChange({
        ...settings,
        [field]: numValue,
      });
    }
  };

  return (
    <div className="settings">
      <section className="settings-section">
        <h2>Rotation Pattern</h2>
        <div className="rotation-inputs">
          <div className="input-group">
            <label htmlFor="daysOn">Days On</label>
            <input
              type="number"
              id="daysOn"
              min="1"
              max="365"
              value={settings.daysOn}
              onChange={(e) => handleRotationChange('daysOn', e.target.value)}
            />
          </div>
          <div className="input-group">
            <label htmlFor="daysOff">Days Off</label>
            <input
              type="number"
              id="daysOff"
              min="1"
              max="365"
              value={settings.daysOff}
              onChange={(e) => handleRotationChange('daysOff', e.target.value)}
            />
          </div>
        </div>
        <p className="rotation-summary">
          Current pattern: {settings.daysOn} days on / {settings.daysOff} days off
          ({settings.daysOn + settings.daysOff} day cycle)
        </p>
      </section>

      <section className="settings-section">
        <h2>Crew Members</h2>

        <div className="crew-list">
          {settings.crewMembers.map((member) => (
            <div key={member.id} className="crew-item">
              <input
                type="color"
                value={member.color}
                onChange={(e) => handleUpdateCrew(member.id, 'color', e.target.value)}
                className="color-picker"
                title="Change color"
              />
              <input
                type="text"
                value={member.name}
                onChange={(e) => handleUpdateCrew(member.id, 'name', e.target.value)}
                className="name-input"
                placeholder="Crew member name"
              />
              <div className="first-day-input">
                <label>First Day On:</label>
                <input
                  type="date"
                  value={member.firstDayOn}
                  onChange={(e) => handleUpdateCrew(member.id, 'firstDayOn', e.target.value)}
                />
              </div>
              <div className="pair-input">
                <label>Paired rotation with:</label>
                <select
                  value={member.pairedWith || ''}
                  onChange={(e) => handleUpdateCrew(member.id, 'pairedWith', e.target.value || null)}
                >
                  <option value="">None</option>
                  {settings.crewMembers
                    .filter(m => m.id !== member.id)
                    .map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                </select>
              </div>
              <button
                className="btn-remove"
                onClick={() => handleRemoveCrew(member.id)}
                title="Remove crew member"
              >
                ×
              </button>
            </div>
          ))}
        </div>

        <form className="add-crew-form" onSubmit={handleAddCrew}>
          <h3>Add New Crew Member</h3>
          <div className="form-row">
            <input
              type="color"
              value={newColor}
              onChange={(e) => setNewColor(e.target.value)}
              className="color-picker"
            />
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Enter name"
              className="name-input"
            />
          </div>
          <div className="form-row">
            <label>First Day On:</label>
            <input
              type="date"
              value={newFirstDay}
              onChange={(e) => setNewFirstDay(e.target.value)}
            />
          </div>
          <button type="submit" className="btn-add" disabled={!newName.trim()}>
            Add Crew Member
          </button>
        </form>
      </section>

      <section className="settings-section">
        <h2>Color Presets</h2>
        <div className="color-presets">
          {PRESET_COLORS.map((color) => (
            <button
              key={color}
              className="color-preset"
              style={{ backgroundColor: color }}
              onClick={() => setNewColor(color)}
              title={color}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

export default Settings;
