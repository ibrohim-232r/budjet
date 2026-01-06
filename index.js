let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

const form = document.getElementById('transaction-form');
const incomeList = document.getElementById('income-list');
const expenseList = document.getElementById('expense-list');
const balanceEl = document.getElementById('balance');
const incomeTotalEl = document.getElementById('income-total');
const expenseTotalEl = document.getElementById('expense-total');
const categoryCtx = document.getElementById('category-chart').getContext('2d');
const monthCtx = document.getElementById('month-chart').getContext('2d');
let categoryChart, monthChart;

const icons = { food:"🍔", transport:"🚗", entertainment:"🎮", other:"📦" };

// Повторяющиеся операции (подготовка)
function processRecurring(){
  const today = new Date().toISOString().slice(0,10);
  transactions.forEach(t=>{
    if(!t.repeat) return;
    const exists = transactions.find(x=>x.repeat===t.repeat && x.date===today && x.note===t.note);
    if(!exists){
      transactions.push({...t,id:Date.now(),date:today});
    }
  });
}
processRecurring();

// Добавление транзакции
form.addEventListener('submit', e => {
  e.preventDefault();
  const type = document.getElementById('type').value;
  const amount = parseFloat(document.getElementById('amount').value);
  const category = document.getElementById('category').value;
  const date = document.getElementById('date').value;
  const note = document.getElementById('note').value;
  const repeat = document.getElementById('repeat').value;

  if(!type || amount<=0 || !category || !date){
    document.getElementById('form-error').textContent = "Заполните все поля";
    return;
  }
  document.getElementById('form-error').textContent = "";

  const transaction = {id:Date.now(), type, amount, category, date, note, repeat};
  transactions.push(transaction);
  localStorage.setItem('transactions', JSON.stringify(transactions));
  renderTransactions();
  form.reset();
});

// Фильтры
document.getElementById('apply-filters').addEventListener('click',()=>{
  const search = document.getElementById('search').value;
  const category = document.getElementById('filter-category').value;
  renderTransactions({search, category});
});

// Тёмная/светлая тема
document.getElementById('toggle-theme').addEventListener('click',()=>{
  document.body.classList.toggle('dark-theme');
});

// Рендер транзакций и графиков
function renderTransactions(filter={}){
  incomeList.innerHTML=''; expenseList.innerHTML='';
  let incomeTotal=0, expenseTotal=0;
  let filtered = transactions;

  if(filter.category) filtered = filtered.filter(t=>t.category===filter.category);
  if(filter.search) filtered = filtered.filter(t=>t.note.toLowerCase().includes(filter.search.toLowerCase()));

  const catTotals={}, monthTotals={};

  filtered.forEach(t=>{
    const li = createLi(t);
    if(t.type==='income'){ incomeTotal+=t.amount; incomeList.appendChild(li);}
    else{ expenseTotal+=t.amount; expenseList.appendChild(li);}

    if(t.type==='expense') catTotals[t.category]=(catTotals[t.category]||0)+t.amount;
    const m = t.date.slice(0,7);
    monthTotals[m]=(monthTotals[m]||0)+(t.type==='income'?t.amount:-t.amount);
  });

  balanceEl.textContent = incomeTotal-expenseTotal;
  balanceEl.className = (incomeTotal-expenseTotal)>=0 ? "positive" : "negative";
  incomeTotalEl.textContent = incomeTotal;
  expenseTotalEl.textContent = expenseTotal;

  if(categoryChart) categoryChart.destroy();
  categoryChart = new Chart(categoryCtx,{
    type:'doughnut',
    data:{labels:Object.keys(catTotals), datasets:[{data:Object.values(catTotals)}]}
  });
  if(monthChart) monthChart.destroy();
  monthChart = new Chart(monthCtx,{
    type:'line',
    data:{labels:Object.keys(monthTotals), datasets:[{label:'Баланс', data:Object.values(monthTotals)}]}
  });
}

// Создание li с иконкой и цветом
function createLi(t){
  const li = document.createElement('li');
  li.classList.add(t.type==='income'?'income':'expense');
  const icon = icons[t.category]||"📌";
  li.innerHTML = `${icon} ${t.date} - ${t.note||t.category}: ${t.amount} ₽`;

  const btn = document.createElement('button');
  btn.textContent='Удалить';
  btn.onclick=()=>{
    transactions=transactions.filter(x=>x.id!==t.id);
    localStorage.setItem('transactions', JSON.stringify(transactions));
    renderTransactions();
  };
  li.appendChild(btn);
  return li;
}

// Инициализация
renderTransactions();


if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("service-worker.js");
}
