const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

// Add a click event listener to toggle the menu's visibility
mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
});





// System Ledger Transactional Invoices Dataset
        const invoicesDataset = [
            { "invoiceNo": "INV-22584102", "timestamp": "10/05/2026, 10:15:32 AM", "customerPhone": "9876543210", "customerName": "Rohan Sharma", "subtotal": 70.96, "tax": 12.77, "grandTotal": 83.73, "items": [{ "sku": "ELEC-HD-001", "name": "External Hard Drive 2TB", "price": 64.99, "qty": 1 }, { "sku": "OFF-NB-013", "name": "A4 Ruled Notebook", "price": 1.99, "qty": 3 }] },
            { "invoiceNo": "INV-33948122", "timestamp": "17/05/2026, 11:42:05 AM", "customerPhone": "9123456789", "customerName": "Priya Patel", "subtotal": 31.20, "tax": 1.56, "grandTotal": 32.76, "items": [{ "sku": "GROC-CC-003", "name": "Cold Press Coconut Oil", "price": 12.50, "qty": 2 }, { "sku": "GROC-OA-004", "name": "Organic Rolled Oats", "price": 6.20, "qty": 1 }] },
            { "invoiceNo": "INV-44102938", "timestamp": "18/05/2026, 01:15:44 PM", "customerPhone": "N/A", "customerName": "Walk-in Guest", "subtotal": 65.97, "tax": 11.87, "grandTotal": 77.84, "items": [{ "sku": "ELEC-EB-002", "name": "Wireless Earbuds", "price": 49.99, "qty": 1 }, { "sku": "BEV-GT-007", "name": "Green Tea Bags", "price": 7.99, "qty": 2 }] },
            { "invoiceNo": "INV-55829104", "timestamp": "19/05/2026, 02:30:19 PM", "customerPhone": "8877665544", "customerName": "Anand Verma", "subtotal": 25.99, "tax": 4.68, "grandTotal": 30.67, "items": [{ "sku": "HOME-EC-010", "name": "Extension Cord 10m", "price": 15.99, "qty": 1 }, { "sku": "HOME-LB-009", "name": "LED Light Bulb 9W", "price": 2.50, "qty": 4 }] },
{ "invoiceNo": "INV-66192840", "timestamp": "20/05/2026, 04:10:11 PM", "customerPhone": "7766554433", "customerName": "Meera Nair", "subtotal": 39.00, "tax": 1.95, "grandTotal": 40.95, "items": [{ "sku": "PHAR-VC-012", "name": "Vitamin C Chewables", "price": 11.50, "qty": 2 }, { "sku": "PHAR-PM-011", "name": "Paracetamol 500mg", "price": 3.20, "qty": 5 }] },
{ "invoiceNo": "INV-77049281", "timestamp": "21/05/2026, 06:05:52 PM", "customerPhone": "N/A", "customerName": "Walk-in Guest", "subtotal": 19.80, "tax": 2.38, "grandTotal": 22.18, "items": [{ "sku": "DAIR-BT-006", "name": "Unsalted Butter", "price": 3.75, "qty": 2 }, { "sku": "DAIR-YG-005", "name": "Greek Yogurt Plain", "price": 4.10, "qty": 3 }] },
{ "invoiceNo": "INV-88940391", "timestamp": "22/05/2026, 08:22:15 PM", "customerPhone": "9988776655", "customerName": "Vikram Singh", "subtotal": 24.48, "tax": 3.66, "grandTotal": 28.14, "items": [{ "sku": "BEV-OJ-008", "name": "Pure Orange Juice", "price": 5.50, "qty": 2 }, { "sku": "PROD-BN-015", "name": "Organic Bananas", "price": 2.49, "qty": 2 }, { "sku": "OFF-GP-014", "name": "Black Gel Pens", "price": 8.50, "qty": 1 }] }
];
// Computational State Dictionaries
let reportsMetrics = { grossRevenue: 0, totalTax: 0, netSales: 0, itemsQty: 0 };
let productsMap = {};
let functionalCategoriesMap = {};
let weeklyRevenueMap = {};
// Customer Classification Revenue Map
let customerTypeRevenue = { "VIP Client": 0, "Regular Customer": 0, "Walk-in Guest": 0 };
// Helper function to extract individual week sequences
function getWeekIdentifier(dateString) {
const parts = dateString.split(',')[0].split('/');
const dateObj = new Date(parts[2], parts[1] - 1, parts[0]);
const firstDayOfYear = new Date(dateObj.getFullYear(), 0, 1);
const pastDaysOfYear = (dateObj - firstDayOfYear) / 86400000;
return `Week ${Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7)}`;
}
// Primary Analytics Parser Engine
function compileLedgerAnalytics() {
invoicesDataset.forEach(invoice => {
reportsMetrics.grossRevenue += invoice.grandTotal;
reportsMetrics.totalTax += invoice.tax;
reportsMetrics.netSales += invoice.subtotal;
// Group Chronological Week Trends
const weekKey = getWeekIdentifier(invoice.timestamp);
if (!weeklyRevenueMap[weekKey]) weeklyRevenueMap[weekKey] = 0;
weeklyRevenueMap[weekKey] += invoice.grandTotal;
// Determine Total Item Quantities per Invoice
const invoiceItemQty = invoice.items.reduce((tot, item) => tot + item.qty, 0);
// Segment Revenue via Customer Profile Rules
if (invoice.customerName === "Walk-in Guest" || invoice.customerPhone === "N/A") {
customerTypeRevenue["Walk-in Guest"] += invoice.grandTotal;
} else if (invoiceItemQty >= 6) {
customerTypeRevenue["VIP Client"] += invoice.grandTotal;
} else {
customerTypeRevenue["Regular Customer"] += invoice.grandTotal;
}
invoice.items.forEach(item => {
reportsMetrics.itemsQty += item.qty;
if (!productsMap[item.sku]) {
productsMap[item.sku] = { name: item.name, qty: 0, yield: 0 };
}
productsMap[item.sku].qty += item.qty;
productsMap[item.sku].yield += (item.price * item.qty);
const catPrefix = item.sku.split('-')[0] || "MISC";
if (!functionalCategoriesMap[catPrefix]) {
functionalCategoriesMap[catPrefix] = 0;
}
functionalCategoriesMap[catPrefix] += (item.price * item.qty);
});
});
bindFinancialMetricValues();
renderCategoryProgressBars();
renderProductPerformanceGrid();
initiateWeeklyChartEngine();
initiateCustomerTypeChartEngine();
}
function bindFinancialMetricValues() {
document.getElementById('repGrossRevenue').textContent = `₹${reportsMetrics.grossRevenue.toFixed(2)}`;
document.getElementById('repTaxCollected').textContent = `₹${reportsMetrics.totalTax.toFixed(2)}`;
document.getElementById('repNetSales').textContent = `₹${reportsMetrics.netSales.toFixed(2)}`;
document.getElementById('repTotalQty').textContent = `${reportsMetrics.itemsQty} Units`;
}
// Line Chart Engine Initialization
function initiateWeeklyChartEngine() {
    const sortedWeeks = Object.keys(weeklyRevenueMap).sort();
    const revenueValues = sortedWeeks.map(week => weeklyRevenueMap[week]);
    new Chart(document.getElementById('weeklyRevenueChart').getContext('2d'), {
        type: 'line',
        data: {
            labels: sortedWeeks,
            datasets: [{
                data: revenueValues,
                borderColor: '#2563eb',
                backgroundColor: 'rgba(37, 99, 235, 0.04)',
                borderWidth: 2.5,
                tension: 0.35,
                fill: true,
                pointBackgroundColor: '#2563eb'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { color: '#94a3b8', font: { size: 10 } } },
                x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { size: 10 } } }
            }
        }
    });
}

// Doughnut Chart Engine Initialization (Customer Classification Breakdowns)
function initiateCustomerTypeChartEngine() {
new Chart(document.getElementById('customerTypeChart').getContext('2d'), {
type: 'doughnut',
data: {
labels: Object.keys(customerTypeRevenue),
datasets: [{
data: Object.values(customerTypeRevenue),
backgroundColor: ['#f59e0b', '#3b82f6', '#64748b'], // Amber, Blue, Slate color palette
borderWidth: 2,
borderColor: '#ffffff'
}]
},
options: {
responsive: true,
maintainAspectRatio: false,
plugins: {
legend: {
position: 'bottom',
labels: { boxWidth: 12, padding: 15, font: { size: 11, weight: '500' }, color: '#475569' }
}
},
cutout: '65%' // Donut configuration thickness
}
});
}
function renderCategoryProgressBars() {
const wrapper = document.getElementById('categoryMetricsWrapper');
wrapper.innerHTML = '';
const categoriesSorted = Object.entries(functionalCategoriesMap).sort((a,b) => b[1] - a[1]);
const maxVal = categoriesSorted.length > 0 ? categoriesSorted[0][1] : 1;
categoriesSorted.forEach(([categoryName, revenueAmount]) => {
const percentageWidth = Math.min(100, Math.max(8, (revenueAmount / maxVal) * 100));
const cardRow = document.createElement('div');
cardRow.className = "space-y-1.5";
cardRow.innerHTML = `<div class="flex justify-between text-xs font-semibold"> <span class="text-slate-700 tracking-wide font-bold">${categoryName}</span> <span class="text-slate-500">₹${revenueAmount.toFixed(2)}</span> </div> <div class="w-full bg-slate-100 h-2 rounded-full overflow-hidden"> <div class="bg-gradient-to-r from-blue-500 to-[#2563eb] h-full rounded-full transition-all duration-500" style="width: ${percentageWidth}%"></div> </div>`;
wrapper.appendChild(cardRow);
});
}
function renderProductPerformanceGrid() {
const tableBody = document.getElementById('topItemsTableBody');
tableBody.innerHTML = '';
const itemsSorted = Object.entries(productsMap).sort((a, b) => b[1].qty - a[1].qty).slice(0, 5);
itemsSorted.forEach(([skuCode, infoObj]) => {
const tr = document.createElement('tr');
tr.className = "hover:bg-slate-50/70 transition-colors";
tr.innerHTML = `<td class="py-3 px-2 text-xs font-bold text-[#2563eb]">${skuCode}</td> <td class="py-3 px-2 text-xs text-slate-700 font-medium">${infoObj.name}</td> <td class="py-3 px-2 text-xs font-semibold text-slate-800 text-center">${infoObj.qty}</td> <td class="py-3 px-2 text-xs font-bold text-slate-900 text-right">₹${infoObj.yield.toFixed(2)}</td>`;
tableBody.appendChild(tr);
});
}
function exportToCSV() {
let csvLines = ["SKU Code,Product Name,Volume Sold,Revenue Yield\n"];
Object.entries(productsMap).forEach(([sku, info]) => {
csvLines.push(`"${sku}","${info.name}",${info.qty},${info.yield.toFixed(2)}\n`);
});
const blobObject = new Blob(csvLines, { type: 'text/csv;charset=utf-8;' });
const linkElement = document.createElement("a");
linkElement.href = URL.createObjectURL(blobObject);
linkElement.setAttribute("download", "Invoice_Ledger_Report.csv");
document.body.appendChild(linkElement);
linkElement.click();
document.body.removeChild(linkElement);
}
// Run compiler pipeline
window.addEventListener('load', function() {
    compileLedgerAnalytics(); 
});