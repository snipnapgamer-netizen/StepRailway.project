

const fromSelect = document.getElementById('from-station');
const toSelect = document.getElementById('to-station');
const travelDateInput = document.getElementById('travel-date');
const passengerCountInput = document.getElementById('passenger-count');
const searchForm = document.getElementById('search-form');

async function initHomePage() {
  const stations = await getStations();
  fillStationSelect(fromSelect, stations);
  fillStationSelect(toSelect, stations);

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  travelDateInput.value = tomorrow.toISOString().split('T')[0];
  passengerCountInput.value = 1;
}

function fillStationSelect(selectElement, stations) {
  stations.forEach((station) => {
    const option = document.createElement('option');
    option.value = station.name;
    option.textContent = station.name;
    selectElement.appendChild(option);
  });
}

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const searchData = {
    from: fromSelect.value,
    to: toSelect.value,
    date: travelDateInput.value,
    passengers: Number(passengerCountInput.value) || 1
  };

  if (!searchData.from || !searchData.to || searchData.from === searchData.to) {
    alert('გთხოვთ მიუთითოთ სხვადასხვა გამგზავრების და ჩასვლის სადგურები.');
    return;
  }

  saveSearch(searchData);
  window.location.href = './results.html';
});

initHomePage();
