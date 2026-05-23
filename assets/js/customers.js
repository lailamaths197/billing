const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

// Add a click event listener to toggle the menu's visibility
mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
});

// Raw invoice array source provided directly from your dashboard system data
        const invoicesRawData = [
            { "invoiceNo": "INV-22584102", "customerPhone": "9876543210", "customerName": "Rohan Sharma", "items": [{ "qty": 1 }, { "qty": 3 }], "grandTotal": 83.73 },
            { "invoiceNo": "INV-33948122", "customerPhone": "9123456789", "customerName": "Priya Patel", "items": [{ "qty": 2 }, { "qty": 1 }], "grandTotal": 32.76 },
            { "invoiceNo": "INV-44102938", "customerPhone": "N/A", "customerName": "Walk-in Guest", "items": [{ "qty": 1 }, { "qty": 2 }], "grandTotal": 77.84 },
            { "invoiceNo": "INV-55829104", "customerPhone": "8877665544", "customerName": "Anand Verma", "items": [{ "qty": 1 }, { "qty": 4 }], "grandTotal": 30.67 },
            { "invoiceNo": "INV-66192840", "customerPhone": "7766554433", "customerName": "Meera Nair", "items": [{ "qty": 2 }, { "qty": 5 }], "grandTotal": 40.95 },
            { "invoiceNo": "INV-77049281", "customerPhone": "N/A", "customerName": "Walk-in Guest", "items": [{ "qty": 2 }, { "qty": 3 }], "grandTotal": 22.18 },
            { "invoiceNo": "INV-88940391", "customerPhone": "9988776655", "customerName": "Vikram Singh", "items": [{ "qty": 2 }, { "qty": 2 }, { "qty": 1 }], "grandTotal": 28.14 }
        ];

        let customersDataset = [];

        // Dynamic multi-parameter calculation function to aggregate raw customer metrics
        function processInvoicesIntoCustomers() {
            const customerMap = {};

            invoicesRawData.forEach(invoice => {
if (invoice.customerName === "Walk-in Guest" || invoice.customerPhone === "N/A") return;
const phoneKey = invoice.customerPhone;
const totalItemQty = invoice.items.reduce((total, item) => total + item.qty, 0);
if (!customerMap[phoneKey]) {
customerMap[phoneKey] = {
name: invoice.customerName,
phone: phoneKey,
items: 0,
revenue: 0,
points: 0,
type: "Regular"
};
}
customerMap[phoneKey].items += totalItemQty;
customerMap[phoneKey].revenue += invoice.grandTotal;
});
customersDataset = Object.values(customerMap);
// Re-apply classification flags & loyalty points calculation rules
customersDataset.forEach(cust => {
// Award rule: 1 Point for every ₹10 accumulated revenue
cust.points = Math.floor(cust.revenue / 10);
if (cust.items >= 6) {
cust.type = "VIP";
}
});
}
// DOM Elements
const tableBody = document.getElementById('customerTableBody');
const searchInput = document.getElementById('customerSearch');
const totalCountEl = document.getElementById('totalCustomersCount');
const totalValueEl = document.getElementById('totalValueTracked');
const modalOverlay = document.getElementById('addCustomerModal');
const openModalBtn = document.getElementById('openAddCustomerBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelModalBtn = document.getElementById('cancelModalBtn');
const addCustomerForm = document.getElementById('addCustomerForm');
// Render customer dataset views
function renderTable(dataArray) {
tableBody.innerHTML = '';
if(dataArray.length === 0) {
tableBody.innerHTML = `<tr><td colspan="6" class="text-center text-[#94a3b8] py-8 text-xs">No matching customer profiles found.</td></tr>`;
return;
}
dataArray.forEach(cust => {
const row = document.createElement('tr');
row.className = "hover:bg-[#f8fafc] transition-colors";
const badgeColorClass = cust.type === 'VIP' ? 'bg-amber-50 text-amber-700 border-amber-200' :
cust.type === 'Walk-in' ? 'bg-slate-50 text-slate-600 border-slate-200' : 'bg-sky-50 text-sky-700 border-sky-200';
row.innerHTML = `<td class="p-4 align-middle"> <div class="font-bold text-sm text-slate-700">${cust.name}</div> <div class="text-[#94a3b8] text-xs mt-0.5">${cust.phone}</div> </td> <td class="p-4 align-middle"> <span class="px-2 py-0.5 border rounded text-[10px] font-bold uppercase tracking-wide ${badgeColorClass}">${cust.type}</span> </td> <td class="p-4 align-middle font-semibold text-xs text-slate-700">${cust.items}</td> <td class="p-4 align-middle font-bold text-xs text-amber-600"> <i class="fa-solid fa-star text-[10px] mr-1"></i>${cust.points} pts </td> <td class="p-4 align-middle font-bold text-sm text-[#2563eb]">₹${cust.revenue.toFixed(2)}</td> <td class="p-4 align-middle"> <button class="text-xs font-semibold text-[#2563eb] hover:text-blue-800 inline-flex items-center gap-1 transition-colors bg-[#f4f7fe] px-2.5 py-1 rounded" onclick="viewCustomerSummary('${cust.name}')"> <i class="fa-solid fa-print text-[10px]"></i> Reprint </button> </td>`;
tableBody.appendChild(row);
});
updateMetricsSummary();
}
// Live Reactive Summary Calculations
function updateMetricsSummary() {
totalCountEl.textContent = `${customersDataset.length} Records`;
const totalSum = customersDataset.reduce((sum, item) => sum + item.revenue, 0);
totalValueEl.textContent = `₹${totalSum.toFixed(2)}`;
}
// Real-Time Core Search Logic
searchInput.addEventListener('input', (e) => {
const query = e.target.value.toLowerCase().trim();
const filtered = customersDataset.filter(cust =>
cust.name.toLowerCase().includes(query) ||
cust.phone.includes(query)
);
renderTable(filtered);
});
// Dialog Windows Control Wrapper
function toggleModal(state) {
const modalBox = modalOverlay.querySelector('.transform');
if (state) {
modalOverlay.classList.remove('opacity-0', 'pointer-events-none');
modalBox.classList.remove('scale-95');
modalBox.classList.add('scale-100');
} else {
modalOverlay.classList.add('opacity-0', 'pointer-events-none');
modalBox.classList.remove('scale-100');
modalBox.classList.add('scale-95');
addCustomerForm.reset();
}
}
openModalBtn.addEventListener('click', () => toggleModal(true));
closeModalBtn.addEventListener('click', () => toggleModal(false));
cancelModalBtn.addEventListener('click', () => toggleModal(false));
modalOverlay.addEventListener('click', (e) => {
if(e.target === modalOverlay) toggleModal(false);
});
// Submit Data Actions
addCustomerForm.addEventListener('submit', (e) => {
e.preventDefault();
const newCust = {
name: document.getElementById('custName').value.trim(),
phone: document.getElementById('custPhone').value.trim() || 'No Phone Number',
type: document.getElementById('custType').value,
items: 0,
points: 0,
revenue: 0.00
};
customersDataset.unshift(newCust);
renderTable(customersDataset);
searchInput.value = '';
toggleModal(false);
});
function viewCustomerSummary(name) {
alert(`Opening total purchase history matrix logs for customer profile: ${name}`);
}
// Bootstrap Pipeline Execution
processInvoicesIntoCustomers();
renderTable(customersDataset);