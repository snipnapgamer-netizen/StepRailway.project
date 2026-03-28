

const API_BASE = 'https://railway.stepprojects.ge/api';

const fallbackStations = [
  { id: '35e636e4-067f-46a9-946e-e460e6db732e', name: 'თბილისი', stationNumber: '1' },
  { id: '6b5870e8-b4ac-4c9a-a48d-39284c76bbb9', name: 'ბათუმი', stationNumber: '2' },
  { id: '6cde1ee9-17a1-4378-80ee-ec45c0114361', name: 'ფოთი', stationNumber: '3' }
];

const fallbackTrains = [
  { id: 'train-1', number: 812, from: 'თბილისი', to: 'ბათუმი', departure: '08:00', arrive: '13:20', duration: '5სთ 20წთ', basePrice: 35 },
  { id: 'train-2', number: 804, from: 'თბილისი', to: 'ბათუმი', departure: '17:20', arrive: '22:35', duration: '5სთ 15წთ', basePrice: 35 },
  { id: 'train-3', number: 872, from: 'თბილისი', to: 'ფოთი', departure: '09:10', arrive: '13:30', duration: '4სთ 20წთ', basePrice: 28 },
  { id: 'train-4', number: 873, from: 'ბათუმი', to: 'თბილისი', departure: '10:45', arrive: '16:05', duration: '5სთ 20წთ', basePrice: 35 },
  { id: 'train-5', number: 645, from: 'ფოთი', to: 'თბილისი', departure: '14:15', arrive: '18:35', duration: '4სთ 20წთ', basePrice: 28 },
  { id: 'train-6', number: 901, from: 'ბათუმი', to: 'ფოთი', departure: '12:00', arrive: '14:05', duration: '2სთ 05წთ', basePrice: 18 }
];

async function safeFetch(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Request failed');
    return await response.json();
  } catch (error) {
    return null;
  }
}

async function getStations() {
  const data = await safeFetch(`${API_BASE}/stations`);
  return Array.isArray(data) && data.length ? data : fallbackStations;
}

async function getTrains() {
  const data = await safeFetch(`${API_BASE}/trains`);
  if (Array.isArray(data) && data.length) {
    return data.map((train, index) => ({
      id: train.id || `api-train-${index}`,
      number: train.number || train.trainNumber || 800 + index,
      from: train.from || train.fromName || train.departureStation || 'თბილისი',
      to: train.to || train.toName || train.arriveStation || 'ბათუმი',
      departure: train.departure || train.departureTime || '08:00',
      arrive: train.arrive || train.arrival || train.arriveTime || '13:20',
      duration: train.duration || '5სთ 20წთ',
      basePrice: Number(train.price || train.basePrice || 35)
    }));
  }
  return fallbackTrains;
}

function saveSearch(searchData) {
  localStorage.setItem('railwaySearch', JSON.stringify(searchData));
}

function getSearch() {
  return JSON.parse(localStorage.getItem('railwaySearch') || 'null');
}

function saveSelectedTrain(train) {
  localStorage.setItem('selectedTrain', JSON.stringify(train));
}

function getSelectedTrain() {
  return JSON.parse(localStorage.getItem('selectedTrain') || 'null');
}

function getStoredTickets() {
  return JSON.parse(localStorage.getItem('railwayTickets') || '[]');
}

function saveStoredTickets(tickets) {
  localStorage.setItem('railwayTickets', JSON.stringify(tickets));
}

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `${date.getDate().toString().padStart(2, '0')}.${(date.getMonth() + 1)
    .toString()
    .padStart(2, '0')}.${date.getFullYear()}`;
}

function randomSeatNumber(index) {
  return `${Math.floor(index / 2) + 1}${index % 2 === 0 ? 'A' : 'B'}`;
}

function createTicketId() {
  return `TKT-${Math.floor(100000 + Math.random() * 900000)}`;
}
