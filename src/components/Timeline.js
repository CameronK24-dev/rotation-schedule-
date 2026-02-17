import React from 'react';
import { format, differenceInDays } from 'date-fns';
import { getRotationPeriodsForYear } from '../utils/rotation';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function Timeline({ settings, year }) {
  const startOfYear = new Date(year, 0, 1);
  const endOfYear = new Date(year, 11, 31);
  const totalDays = differenceInDays(endOfYear, startOfYear) + 1;

  const getPositionPercent = (date) => {
    const days = differenceInDays(date, startOfYear);
    return (days / totalDays) * 100;
  };

  const getWidthPercent = (start, end) => {
    const days = differenceInDays(end, start) + 1;
    return (days / totalDays) * 100;
  };

  const monthMarkers = MONTH_NAMES.map((name, index) => {
    const monthStart = new Date(year, index, 1);
    return {
      name,
      position: getPositionPercent(monthStart),
    };
  });

  return (
    <div className="timeline-view">
      <div className="timeline-header">
        <div className="timeline-labels" />
        <div className="timeline-months">
          {monthMarkers.map((marker, index) => (
            <div
              key={index}
              className="month-marker"
              style={{ left: `${marker.position}%` }}
            >
              {marker.name}
            </div>
          ))}
        </div>
      </div>

      <div className="timeline-rows">
        {settings.crewMembers.map((member) => {
          const periods = getRotationPeriodsForYear(
            member,
            year,
            settings.daysOn,
            settings.daysOff,
            settings.crewMembers
          );

          return (
            <div key={member.id} className="timeline-row">
              <div className="timeline-label">
                <span className="label-dot" style={{ backgroundColor: member.color }} />
                <span className="label-name">{member.name}</span>
              </div>
              <div className="timeline-track">
                {periods.map((period, index) => (
                  <div
                    key={index}
                    className={`timeline-period ${period.isOnDuty ? 'on-duty' : 'off-duty'}`}
                    style={{
                      left: `${getPositionPercent(period.start)}%`,
                      width: `${getWidthPercent(period.start, period.end)}%`,
                      backgroundColor: period.isOnDuty ? member.color : 'transparent',
                      borderColor: member.color,
                    }}
                    title={`${format(period.start, 'MMM d')} - ${format(period.end, 'MMM d')}: ${period.isOnDuty ? 'On Duty' : 'Off Duty'}`}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="timeline-legend">
        <div className="legend-item">
          <span className="legend-box on-duty" />
          <span>On Duty (colored)</span>
        </div>
        <div className="legend-item">
          <span className="legend-box off-duty" />
          <span>Off Duty (outline only)</span>
        </div>
      </div>
    </div>
  );
}

export default Timeline;
