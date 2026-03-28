

const trainsList = document.getElementById('trains-list');
const emptyState = document.getElementById('empty-state');
const searchSummary = document.getElementById('search-summary');

async function initResultsPage() {
  const search = getSearch();

  if (!search) {
    window.location.href = './index.html';
    return;
  }

  searchSummary.textContent = `${search.from} → ${search.to} • ${formatDate(search.date)} • ${search.passengers} მგზავრი`;

  const trains = await getTrains();
  const matching = trains.filter((train) => train.from === search.from && train.to === search.to);

  renderResults(matching.slice(0, 3), search);
}

function renderResults(trains, search) {
  trainsList.innerHTML = '';

  if (!trains.length) {
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');

  trains.forEach((train) => {
    const totalPrice = train.basePrice * search.passengers;
    const article = document.createElement('article');
    article.className = 'train-row train-item';
    article.innerHTML = `
      <div class="train-main">
        <strong>#${train.number}</strong>
        <span>${train.from}-${train.to} Express</span>
      </div>
      <div class="train-point">
        <strong>${train.departure}</strong>
        <span>${train.from}</span>
      </div>
      <div class="train-point">
        <strong>${train.arrive}</strong>
        <span>${train.to}</span>
      </div>
      <div class="train-actions">
        <div class="price-badge">${totalPrice}₾</div>
        <button class="primary-btn reserve-btn">დაჯავშნა</button>
      </div>
    `;

    article.querySelector('.reserve-btn').addEventListener('click', () => {
      saveSelectedTrain({ ...train, date: search.date, passengers: search.passengers, totalPrice });
      window.location.href = './ticket.html?mode=book';
    });

    trainsList.appendChild(article);
  });
}

initResultsPage();
