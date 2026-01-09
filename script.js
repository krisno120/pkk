/* =======================
   GLOBAL STATE
======================= */
let selectedType = '';
let transactions = [];

/* =======================
   LOAD & SAVE
======================= */
function loadTransactions() {
  const saved = localStorage.getItem('transactions');
  transactions = saved ? JSON.parse(saved) : [];
}

function saveTransactions() {
  localStorage.setItem('transactions', JSON.stringify(transactions));
}

/* =======================
   PAGE NAVIGATION
======================= */
function showPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

  if (page === 'home') {
    homePage.classList.add('active');
    headerTitle.innerHTML =
      'SELAMAT DATANG DI WEBSITE PENCATATAN<br>PENGELUARAN DAN PEMASUKAN';
  } else {
    historyPage.classList.add('active');
    headerTitle.textContent = 'RIWAYAT TRANSAKSI';
    renderHistory();
  }
}

/* =======================
   DROPDOWN
======================= */
function toggleDropdown() {
  dropdownContent.classList.toggle('show');
  arrow.classList.toggle('up');
}

function selectType(type) {
  selectedType = type;
  selectedText.textContent = type;

  dropdownBtn.classList.add('active');
  dropdownContent.classList.remove('show');
  arrow.classList.remove('up');

  dateGroup.classList.add('show');
  dateLabel.textContent = type + ' Tanggal';

  checkSubmitButton();
}

/* =======================
   INPUT HANDLING
======================= */
nominalInput.addEventListener('input', e => {
  let raw = e.target.value.replace(/\D/g, '');
  if (!raw) {
    e.target.value = '';
  } else {
    e.target.value = raw.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }
  checkSubmitButton();
});

dateInput.addEventListener('change', checkSubmitButton);

function checkSubmitButton() {
  submitBtn.disabled = !(selectedType && dateInput.value && nominalInput.value);
}

/* =======================
   SUBMIT DATA
======================= */
function submitData() {
  transactions.push({
    id: Date.now(),
    type: selectedType,
    date: dateInput.value,
    nominal: nominalInput.value.replace(/\./g, '')
  });

  saveTransactions();

  nominalInput.value = '';
  dateInput.value = '';
  submitBtn.disabled = true;

  alert('Data berhasil dimasukkan!');
}

/* =======================
   HISTORY RENDER
======================= */
function renderHistory() {
  if (!transactions.length) {
    historyList.innerHTML =
      '<div class="empty-history"><p>Belum ada riwayat transaksi</p></div>';
    return;
  }

  const grouped = {};

  transactions.forEach(t => {
    const d = new Date(t.date);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(t);
  });

  historyList.innerHTML = Object.keys(grouped)
    .sort((a, b) => b.localeCompare(a))
    .map(key => renderMonth(key, grouped[key]))
    .join('');
}

function renderMonth(key, items) {
  let totalOut = 0;
  let totalIn = 0;

  items.forEach(t => {
    const val = Number(t.nominal);
    if (t.type === 'Pengeluaran') totalOut += val;
    else totalIn += val;
  });

  const [y, m] = key.split('-');
  const monthName = new Date(y, m).toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric'
  });

  return `
  <div class="history-month">
    <h3>${monthName}</h3>
    <div class="month-recap">
      <div class="out">Pengeluaran - Rp ${format(totalOut)}</div>
      <div class="in">Pemasukan + Rp ${format(totalIn)}</div>
    </div>
    ${items
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .map(renderItem)
      .join('')}
  </div>`;
}

function renderItem(t) {
  return `
  <div class="history-item ${t.type.toLowerCase()}" data-id="${t.id}">
    <div class="history-item-header">
      <span class="history-type ${t.type.toLowerCase()}">${t.type}</span>
      <span class="history-date">${new Date(t.date).toLocaleDateString('id-ID')}</span>
    </div>
    <div class="history-nominal">Rp ${format(t.nominal)}</div>
    <div class="history-actions">
      <button class="btn-edit " onclick="editItem(${t.id})">Edit</button>
      <button class="btn-delete" onclick="deleteItem(${t.id})">Hapus</button>
    </div>
  </div>`;
}

/* =======================
   EDIT & DELETE
======================= */
function editItem(id) {
  const t = transactions.find(x => x.id === id);
  if (!t) return;

  const newNominal = prompt('Ubah nominal:', format(t.nominal));
  if (newNominal === null) return;

  const raw = newNominal.replace(/\D/g, '');
  if (!raw) return alert('Nominal tidak valid');

  const newDate = prompt('Ubah tanggal (YYYY-MM-DD):', t.date);
  if (!newDate) return;

  t.nominal = raw;
  t.date = newDate;

  saveTransactions();
  renderHistory();
}

function deleteItem(id) {
  if (!confirm('Hapus data ini?')) return;
  transactions = transactions.filter(t => t.id !== id);
  saveTransactions();
  renderHistory();
}

/* =======================
   UTIL
======================= */
function format(n) {
  return Number(n).toLocaleString('id-ID');
}

/* =======================
   INIT
======================= */
window.onload = () => {
  loadTransactions();
  dateGroup.classList.remove('show');
};

window.onclick = e => {
  if (!e.target.closest('.dropdown')) {
    dropdownContent.classList.remove('show');
    arrow.classList.remove('up');
  }
};
