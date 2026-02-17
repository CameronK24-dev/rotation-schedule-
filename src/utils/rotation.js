import { differenceInDays, parseISO, startOfDay } from 'date-fns';

export const isCrewMemberOnDuty = (crewMember, date, daysOn, daysOff) => {
  const firstDay = startOfDay(parseISO(crewMember.firstDayOn));
  const checkDate = startOfDay(date);

  const daysDiff = differenceInDays(checkDate, firstDay);

  if (daysDiff < 0) {
    // Before first day on, calculate backwards
    const cycleLength = daysOn + daysOff;
    const positionInCycle = ((daysDiff % cycleLength) + cycleLength) % cycleLength;
    return positionInCycle < daysOn;
  }

  const cycleLength = daysOn + daysOff;
  const positionInCycle = daysDiff % cycleLength;

  return positionInCycle < daysOn;
};

export const getCrewStatusForDate = (crewMembers, date, daysOn, daysOff) => {
  return crewMembers.map(member => ({
    ...member,
    isOnDuty: isCrewMemberOnDuty(member, date, daysOn, daysOff),
  }));
};

export const getRotationPeriodsForYear = (crewMember, year, daysOn, daysOff) => {
  const periods = [];
  const startOfYear = new Date(year, 0, 1);
  const endOfYear = new Date(year, 11, 31);

  let currentDate = new Date(startOfYear);
  let periodStart = null;
  let wasOnDuty = null;

  while (currentDate <= endOfYear) {
    const isOnDuty = isCrewMemberOnDuty(crewMember, currentDate, daysOn, daysOff);

    if (wasOnDuty === null) {
      periodStart = new Date(currentDate);
      wasOnDuty = isOnDuty;
    } else if (isOnDuty !== wasOnDuty) {
      periods.push({
        start: periodStart,
        end: new Date(currentDate.getTime() - 86400000), // previous day
        isOnDuty: wasOnDuty,
      });
      periodStart = new Date(currentDate);
      wasOnDuty = isOnDuty;
    }

    currentDate.setDate(currentDate.getDate() + 1);
  }

  // Add final period
  if (periodStart) {
    periods.push({
      start: periodStart,
      end: endOfYear,
      isOnDuty: wasOnDuty,
    });
  }

  return periods;
};

export const exportToCSV = (crewMembers, year, daysOn, daysOff) => {
  const headers = ['Date', ...crewMembers.map(m => m.name)];
  const rows = [headers.join(',')];

  const startOfYear = new Date(year, 0, 1);
  const endOfYear = new Date(year, 11, 31);

  let currentDate = new Date(startOfYear);

  while (currentDate <= endOfYear) {
    const dateStr = currentDate.toISOString().split('T')[0];
    const statuses = crewMembers.map(member =>
      isCrewMemberOnDuty(member, currentDate, daysOn, daysOff) ? 'On' : 'Off'
    );
    rows.push([dateStr, ...statuses].join(','));
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return rows.join('\n');
};
