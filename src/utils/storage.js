const STORAGE_KEY = 'crew-rotation-scheduler';

export const getDefaultSettings = () => ({
  crewMembers: [
    { id: '1', name: 'John Smith', color: '#3498db', firstDayOn: new Date().toISOString().split('T')[0] },
    { id: '2', name: 'Jane Doe', color: '#e74c3c', firstDayOn: new Date().toISOString().split('T')[0] },
  ],
  daysOn: 28,
  daysOff: 28,
  ports: [],
});

export const loadData = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading data from localStorage:', error);
  }
  return getDefaultSettings();
};

export const saveData = (data) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving data to localStorage:', error);
  }
};

export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};
