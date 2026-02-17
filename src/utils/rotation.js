import { differenceInDays, parseISO, startOfDay } from 'date-fns';

const getBaseOnDutyStatus = (crewMember, date, daysOn, daysOff) => {
  const firstDay = startOfDay(parseISO(crewMember.firstDayOn));
  const checkDate = startOfDay(date);
  const daysDiff = differenceInDays(checkDate, firstDay);

  if (daysDiff < 0) {
    const cycleLength = daysOn + daysOff;
    const positionInCycle = ((daysDiff % cycleLength) + cycleLength) % cycleLength;
    return positionInCycle < daysOn;
  }

  const cycleLength = daysOn + daysOff;
  const positionInCycle = daysDiff % cycleLength;
  return positionInCycle < daysOn;
};

// Joint schedule for two paired members:
// - The earlier-starting person covers continuously until the later person's firstDayOn
// - From the later person's firstDayOn they alternate in daysOn-day blocks with no gaps
const getPairedOnDutyStatus = (crewMember, pairedMember, date, daysOn) => {
  const checkDate = startOfDay(date);
  const memberFirstDay = startOfDay(parseISO(crewMember.firstDayOn));
  const pairedFirstDay = startOfDay(parseISO(pairedMember.firstDayOn));

  // Determine who starts first; use ID as tiebreaker when dates are equal
  const memberStartsFirst =
    memberFirstDay < pairedFirstDay ||
    (memberFirstDay.getTime() === pairedFirstDay.getTime() && crewMember.id < pairedMember.id);

  const laterStart = memberStartsFirst ? pairedFirstDay : memberFirstDay;

  // Before the second person's start date, only the first person is on duty
  if (checkDate < laterStart) {
    return memberStartsFirst;
  }

  // From the second person's start date they alternate: later person goes first,
  // then earlier person, each for daysOn days, with no gaps between them.
  const daysSinceLaterStart = differenceInDays(checkDate, laterStart);
  const jointCycle = 2 * daysOn;
  const position = daysSinceLaterStart % jointCycle;

  const laterPersonIsOnDuty = position < daysOn;
  return memberStartsFirst ? !laterPersonIsOnDuty : laterPersonIsOnDuty;
};

export const isCrewMemberOnDuty = (crewMember, date, daysOn, daysOff, allCrewMembers = null) => {
  if (allCrewMembers) {
    // Find paired partner — works whether this member set pairedWith or is the target of one
    const pairedMember =
      (crewMember.pairedWith && allCrewMembers.find(m => m.id === crewMember.pairedWith)) ||
      allCrewMembers.find(m => m.pairedWith === crewMember.id);

    if (pairedMember) {
      return getPairedOnDutyStatus(crewMember, pairedMember, date, daysOn);
    }
  }

  return getBaseOnDutyStatus(crewMember, date, daysOn, daysOff);
};

export const getCrewStatusForDate = (crewMembers, date, daysOn, daysOff) => {
  return crewMembers.map(member => ({
    ...member,
    isOnDuty: isCrewMemberOnDuty(member, date, daysOn, daysOff, crewMembers),
  }));
};

export const getRotationPeriodsForYear = (crewMember, year, daysOn, daysOff, allCrewMembers = null) => {
  const periods = [];
  const startOfYear = new Date(year, 0, 1);
  const endOfYear = new Date(year, 11, 31);

  let currentDate = new Date(startOfYear);
  let periodStart = null;
  let wasOnDuty = null;

  while (currentDate <= endOfYear) {
    const isOnDuty = isCrewMemberOnDuty(crewMember, currentDate, daysOn, daysOff, allCrewMembers);

    if (wasOnDuty === null) {
      periodStart = new Date(currentDate);
      wasOnDuty = isOnDuty;
    } else if (isOnDuty !== wasOnDuty) {
      periods.push({
        start: periodStart,
        end: new Date(currentDate.getTime() - 86400000),
        isOnDuty: wasOnDuty,
      });
      periodStart = new Date(currentDate);
      wasOnDuty = isOnDuty;
    }

    currentDate.setDate(currentDate.getDate() + 1);
  }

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
      isCrewMemberOnDuty(member, currentDate, daysOn, daysOff, crewMembers) ? 'On' : 'Off'
    );
    rows.push([dateStr, ...statuses].join(','));
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return rows.join('\n');
};
