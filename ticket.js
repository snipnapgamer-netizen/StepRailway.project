

const bookingView = document.getElementById('booking-view');
const checkView = document.getElementById('check-view');
const confirmationView = document.getElementById('confirmation-view');
const chosenTrainBox = document.getElementById('chosen-train-box');
const passengersContainer = document.getElementById('passengers-container');
const invoiceSeats = document.getElementById('invoice-seats');
const invoiceTotal = document.getElementById('invoice-total');
const bookingForm = document.getElementById('booking-form');
const checkForm = document.getElementById('check-form');
const ticketIdInput = document.getElementById('ticket-id-input');

const pageMode = new URLSearchParams(window.location.search).get('mode') || 'book';
let selectedTrain = null;

function initTicketPage() {
  if (pageMode === 'check') {
    checkView.classList.remove('hidden');
    return;
  }

  selectedTrain = getSelectedTrain();
  if (!selectedTrain) {
    window.location.href = './index.html';
    return;
  }

  bookingView.classList.remove('hidden');
  renderSelectedTrain();
  renderPassengers();
  renderInvoice();
}

function renderSelectedTrain() {
  chosenTrainBox.innerHTML = `
    <div class="chosen-train-card">
      <div class="summary-number">#${selectedTrain.number} ${selectedTrain.from}-${selectedTrain.to} Express</div>
      <div class="summary-points">
        <div>
          <strong>${selectedTrain.departure}</strong>
          <span>${selectedTrain.from}</span>
        </div>
        <div>
          <strong>${selectedTrain.arrive}</strong>
          <span>${selectedTrain.to}</span>
        </div>
      </div>
      <div class="summary-date">გასვლის თარიღი: ${formatDate(selectedTrain.date)}</div>
    </div>
  `;
}

function renderPassengers() {
  passengersContainer.innerHTML = '';
  for (let i = 0; i < selectedTrain.passengers; i += 1) {
    const seat = randomSeatNumber(i);
    const block = document.createElement('div');
    block.className = 'passenger-card';
    block.innerHTML = `
      <h4>მგზავრი ${i + 1}</h4>
      <div class="seat-label">ადგილი: ${seat}</div>
      <div class="form-grid three-col">
        <label class="field text-field">
          <span>სახელი*</span>
          <input name="name-${i}" type="text" required />
        </label>
        <label class="field text-field">
          <span>გვარი*</span>
          <input name="surname-${i}" type="text" required />
        </label>
        <label class="field text-field">
          <span>პირადი ნომერი*</span>
          <input name="id-${i}" type="text" required />
        </label>
      </div>
    `;
    passengersContainer.appendChild(block);
  }
}

function renderInvoice() {
  invoiceSeats.innerHTML = '';
  const seatPrice = Math.round(selectedTrain.totalPrice / selectedTrain.passengers);
  for (let i = 0; i < selectedTrain.passengers; i += 1) {
    const row = document.createElement('div');
    row.className = 'invoice-row';
    row.innerHTML = `<span>${randomSeatNumber(i)}</span><span>${seatPrice}₾</span>`;
    invoiceSeats.appendChild(row);
  }
  invoiceTotal.textContent = `${selectedTrain.totalPrice}.00₾`;
}

bookingForm?.addEventListener('submit', async (event) => {
  event.preventDefault();

  const formData = new FormData(bookingForm);
  const persons = [];
  for (let i = 0; i < selectedTrain.passengers; i += 1) {
    persons.push({
      name: formData.get(`name-${i}`),
      surname: formData.get(`surname-${i}`),
      idNumber: formData.get(`id-${i}`),
      seatNumber: randomSeatNumber(i)
    });
  }

  const ticket = {
    id: createTicketId(),
    email: formData.get('email'),
    phone: formData.get('phone'),
    date: selectedTrain.date,
    ticketPrice: selectedTrain.totalPrice,
    train: selectedTrain,
    persons,
    createdAt: new Date().toISOString(),
    status: 'confirmed',
    payment: {
      nameOnCard: formData.get('cardName'),
      number: String(formData.get('cardNumber')).replace(/\s+/g, '')
    }
  };

  const apiPayload = {
    email: ticket.email,
    phoneNumber: ticket.phone,
    date: ticket.date,
    trainId: selectedTrain.id,
    persons: persons.map((person) => ({
      name: person.name,
      surname: person.surname,
      idNumber: person.idNumber
    }))
  };

  try {
    await fetch(`${API_BASE}/tickets/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(apiPayload)
    });
  } catch (error) {
    // fallback stays local
  }

  const tickets = getStoredTickets();
  tickets.push(ticket);
  saveStoredTickets(tickets);
  showConfirmation(ticket, true);
});

checkForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const ticketId = ticketIdInput.value.trim();
  if (!ticketId) return;

  let remoteTicket = null;
  try {
    remoteTicket = await safeFetch(`${API_BASE}/tickets/checkstatus/${encodeURIComponent(ticketId)}`);
  } catch (error) {
    remoteTicket = null;
  }

  const localTicket = getStoredTickets().find((ticket) => ticket.id === ticketId);

  if (localTicket) {
    showConfirmation(localTicket, false);
    return;
  }

  if (remoteTicket && typeof remoteTicket === 'object') {
    const adaptedTicket = {
      id: remoteTicket.id || ticketId,
      email: remoteTicket.email || '-',
      phone: remoteTicket.phone || remoteTicket.phoneNumber || '-',
      date: remoteTicket.date || '-',
      ticketPrice: remoteTicket.ticketPrice || 0,
      train: remoteTicket.train || { from: '-', to: '-', departure: '-', arrive: '-', number: '-' },
      persons: Array.isArray(remoteTicket.persons) ? remoteTicket.persons : [],
      createdAt: new Date().toISOString(),
      status: 'confirmed',
      payment: { nameOnCard: '-', number: '0000' }
    };
    showConfirmation(adaptedTicket, false);
    return;
  }

  confirmationView.classList.remove('hidden');
  checkView.classList.add('hidden');
  confirmationView.innerHTML = `
    <div class="card-shell status-card missing-card">
      <h2>ასეთი ბილეთი არ მოიძებნა, შეამოწმეთ ბილეთის ნომერი</h2>
    </div>
  `;
});

function showConfirmation(ticket, isNewBooking) {
  bookingView.classList.add('hidden');
  checkView.classList.add('hidden');
  confirmationView.classList.remove('hidden');

  const maskedCard = ticket.payment?.number
    ? `${ticket.payment.number.slice(0, 4)}***********${ticket.payment.number.slice(-4)}`
    : '----';

  confirmationView.innerHTML = `
    <div class="card-shell status-card">
      <div class="status-badge ${isNewBooking ? 'success' : 'info'}">${isNewBooking ? 'Payment Successful' : 'ბილეთის საფასური გადახდილია, იხილეთ ბილეთი:'}</div>
      <div class="ticket-brand">Step Railway</div>
      <div class="ticket-meta-grid">
        <div><span>ბილეთის ნომერი:</span><strong>${ticket.id}</strong></div>
        <div><span>გაცემის თარიღი:</span><strong>${formatDate(ticket.createdAt)}</strong></div>
        <div><span>გამგზავრება:</span><strong>${ticket.train.from} ${ticket.train.departure}-ზე</strong></div>
        <div><span>ჩასვლა:</span><strong>${ticket.train.to} ${ticket.train.arrive}-ზე</strong></div>
        <div><span>გასვლის თარიღი:</span><strong>${formatDate(ticket.date)}</strong></div>
        <div><span>საკონტაქტო ინფორმაცია:</span><strong>${ticket.email} • ${ticket.phone}</strong></div>
      </div>

      <div class="ticket-passengers">
        <h3>მგზავრები</h3>
        ${ticket.persons.map((person) => `
          <div class="ticket-passenger-row">
            <span>სახელი: ${person.name}</span>
            <span>გვარი: ${person.surname}</span>
            <span>პირადი ნომერი: ${person.idNumber}</span>
            <span>ადგილი: ${person.seatNumber || '-'}</span>
          </div>
        `).join('')}
      </div>

      <div class="payment-info">
        <h3>Payment info:</h3>
        <p>${ticket.payment?.nameOnCard || '-'}</p>
        <p>Credit Card - ${maskedCard}</p>
        <p>სულ გადახდილი ${ticket.ticketPrice}₾</p>
      </div>

      <div class="ticket-controls">
        <button class="ghost-btn" onclick="window.print()">Print</button>
        <button class="ghost-btn" id="download-ticket-btn">Download</button>
        <button class="danger-btn" id="cancel-ticket-btn">ბილეთის გაუქმება</button>
      </div>
    </div>
  `;

  document.getElementById('download-ticket-btn')?.addEventListener('click', () => {
    const blob = new Blob([confirmationView.innerText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${ticket.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById('cancel-ticket-btn')?.addEventListener('click', async () => {
    try {
      await fetch(`${API_BASE}/tickets/cancel/${encodeURIComponent(ticket.id)}`, { method: 'DELETE' });
    } catch (error) {
      // local fallback below
    }
    const remaining = getStoredTickets().filter((item) => item.id !== ticket.id);
    saveStoredTickets(remaining);
    confirmationView.innerHTML = `
      <div class="card-shell status-card missing-card">
        <h2>ბილეთი წარმატებით გაუქმდა</h2>
        <a class="primary-btn empty-btn" href="./index.html">მთავარ გვერდზე დაბრუნება</a>
      </div>
    `;
  });
}

initTicketPage();
