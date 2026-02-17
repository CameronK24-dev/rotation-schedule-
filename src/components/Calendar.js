import React, { useState } from 'react';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  isSameMonth,
  isToday,
} from 'date-fns';
import { getCrewStatusForDate } from '../utils/rotation';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const hexToRgba = (hex, alpha) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const getPortForDate = (ports, date) => {
  if (!ports || ports.length === 0) return null;
  const dateStr = format(date, 'yyyy-MM-dd');
  return ports.find(p => p.name && p.startDate && p.endDate && dateStr >= p.startDate && dateStr <= p.endDate) || null;
};

function Calendar({ settings, year }) {
  const ports = settings.ports || [];
  const [tooltip, setTooltip] = useState({ visible: false, x: 0, y: 0, content: null });

  const handleDayHover = (e, date) => {
    const statuses = getCrewStatusForDate(
      settings.crewMembers,
      date,
      settings.daysOn,
      settings.daysOff
    );
    const port = getPortForDate(ports, date);

    const rect = e.currentTarget.getBoundingClientRect();
    setTooltip({
      visible: true,
      x: rect.left + window.scrollX,
      y: rect.bottom + window.scrollY + 5,
      content: {
        date: format(date, 'EEEE, MMMM d, yyyy'),
        statuses,
        port,
      },
    });
  };

  const handleDayLeave = () => {
    setTooltip({ ...tooltip, visible: false });
  };

  const renderMonth = (monthIndex) => {
    const monthStart = startOfMonth(new Date(year, monthIndex));
    const monthEnd = endOfMonth(monthStart);
    const calendarStart = startOfWeek(monthStart);
    const calendarEnd = endOfWeek(monthEnd);

    const weeks = [];
    let currentDay = calendarStart;

    while (currentDay <= calendarEnd) {
      const week = [];
      for (let i = 0; i < 7; i++) {
        const day = new Date(currentDay);
        const isCurrentMonth = isSameMonth(day, monthStart);
        const isTodayDate = isToday(day);

        const statuses = isCurrentMonth
          ? getCrewStatusForDate(settings.crewMembers, day, settings.daysOn, settings.daysOff)
          : [];

        const onDutyMembers = statuses.filter(s => s.isOnDuty);
        const port = isCurrentMonth ? getPortForDate(ports, day) : null;

        const cellStyle = port
          ? { backgroundColor: hexToRgba(port.color, 0.25), borderColor: hexToRgba(port.color, 0.6) }
          : undefined;

        week.push(
          <td
            key={day.toISOString()}
            className={`calendar-day ${!isCurrentMonth ? 'other-month' : ''} ${isTodayDate ? 'today' : ''}`}
            style={cellStyle}
            onMouseEnter={(e) => isCurrentMonth && handleDayHover(e, day)}
            onMouseLeave={handleDayLeave}
          >
            <span className="day-number">{format(day, 'd')}</span>
            {port && (
              <span className="port-label" style={{ color: port.color }}>
                {port.name}
              </span>
            )}
            {isCurrentMonth && (
              <div className="crew-indicators">
                {onDutyMembers.map((member) => (
                  <span
                    key={member.id}
                    className="crew-dot"
                    style={{ backgroundColor: member.color }}
                    title={`${member.name} - On Duty`}
                  />
                ))}
              </div>
            )}
          </td>
        );

        currentDay = addDays(currentDay, 1);
      }
      weeks.push(<tr key={currentDay.toISOString()}>{week}</tr>);
    }

    return (
      <div className="month-card" key={monthIndex}>
        <h3 className="month-title">{MONTH_NAMES[monthIndex]}</h3>
        <table className="month-table">
          <thead>
            <tr>
              {DAY_NAMES.map((day) => (
                <th key={day}>{day}</th>
              ))}
            </tr>
          </thead>
          <tbody>{weeks}</tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="calendar-view">
      <div className="legend">
        <span className="legend-title">Crew On Duty:</span>
        {settings.crewMembers.map((member) => (
          <span key={member.id} className="legend-item">
            <span className="legend-dot" style={{ backgroundColor: member.color }} />
            {member.name}
          </span>
        ))}
        {ports.filter(p => p.name).length > 0 && (
          <>
            <span className="legend-title" style={{ marginLeft: '1rem' }}>In Port:</span>
            {ports.filter(p => p.name).map((port) => (
              <span key={port.id} className="legend-item">
                <span className="legend-dot legend-dot-square" style={{ backgroundColor: port.color }} />
                {port.name}
              </span>
            ))}
          </>
        )}
      </div>

      <div className="months-grid">
        {Array.from({ length: 12 }, (_, i) => renderMonth(i))}
      </div>

      {tooltip.visible && tooltip.content && (
        <div
          className="tooltip"
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          <div className="tooltip-date">{tooltip.content.date}</div>
          {tooltip.content.port && (
            <div className="tooltip-port" style={{ borderColor: tooltip.content.port.color }}>
              <span className="tooltip-port-swatch" style={{ backgroundColor: tooltip.content.port.color }} />
              <span>In port: <strong>{tooltip.content.port.name}</strong></span>
            </div>
          )}
          <div className="tooltip-statuses">
            {tooltip.content.statuses.map((status) => (
              <div key={status.id} className="tooltip-status">
                <span className="tooltip-dot" style={{ backgroundColor: status.color }} />
                <span className="tooltip-name">{status.name}</span>
                <span className={`tooltip-duty ${status.isOnDuty ? 'on' : 'off'}`}>
                  {status.isOnDuty ? 'On Duty' : 'Off Duty'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default Calendar;
