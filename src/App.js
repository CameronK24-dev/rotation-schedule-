import React, { useState, useEffect, useCallback } from 'react';
import './App.css';
import Calendar from './components/Calendar';
import Timeline from './components/Timeline';
import Settings from './components/Settings';
import Ports from './components/Ports';
import { loadData, saveData } from './utils/storage';
import { exportToCSV } from './utils/rotation';

const TABS = {
  CALENDAR: 'calendar',
  TIMELINE: 'timeline',
  PORTS: 'ports',
  SETTINGS: 'settings',
};

function App() {
  const [activeTab, setActiveTab] = useState(TABS.CALENDAR);
  const [year, setYear] = useState(new Date().getFullYear());
  const [settings, setSettings] = useState(loadData);

  useEffect(() => {
    saveData(settings);
  }, [settings]);

  const handleExportCSV = useCallback(() => {
    const csv = exportToCSV(settings.crewMembers, year, settings.daysOn, settings.daysOff);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `crew-rotation-${year}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [settings, year]);

  const handleYearChange = (delta) => {
    setYear(prev => prev + delta);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>MV Endurance Rotation Calculator</h1>
        <div className="header-controls">
          <div className="year-selector">
            <button onClick={() => handleYearChange(-1)} className="year-btn">
              ‹
            </button>
            <span className="current-year">{year}</span>
            <button onClick={() => handleYearChange(1)} className="year-btn">
              ›
            </button>
          </div>
          <button onClick={handleExportCSV} className="export-btn">
            Export CSV
          </button>
        </div>
      </header>

      <nav className="tab-navigation">
        <button
          className={`tab-btn ${activeTab === TABS.CALENDAR ? 'active' : ''}`}
          onClick={() => setActiveTab(TABS.CALENDAR)}
        >
          Calendar
        </button>
        <button
          className={`tab-btn ${activeTab === TABS.TIMELINE ? 'active' : ''}`}
          onClick={() => setActiveTab(TABS.TIMELINE)}
        >
          Timeline
        </button>
        <button
          className={`tab-btn ${activeTab === TABS.PORTS ? 'active' : ''}`}
          onClick={() => setActiveTab(TABS.PORTS)}
        >
          Ports
        </button>
        <button
          className={`tab-btn ${activeTab === TABS.SETTINGS ? 'active' : ''}`}
          onClick={() => setActiveTab(TABS.SETTINGS)}
        >
          Settings
        </button>
      </nav>

      <main className="main-content">
        {activeTab === TABS.CALENDAR && (
          <Calendar settings={settings} year={year} />
        )}
        {activeTab === TABS.TIMELINE && (
          <Timeline settings={settings} year={year} />
        )}
        {activeTab === TABS.PORTS && (
          <Ports settings={settings} onSettingsChange={setSettings} />
        )}
        {activeTab === TABS.SETTINGS && (
          <Settings settings={settings} onSettingsChange={setSettings} />
        )}
      </main>

      <footer className="app-footer">
        <p>
          {settings.crewMembers.length} crew member{settings.crewMembers.length !== 1 ? 's' : ''} •
          {settings.daysOn}/{settings.daysOff} rotation pattern
        </p>
      </footer>
    </div>
  );
}

export default App;
