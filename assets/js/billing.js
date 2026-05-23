const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

// Add a click event listener to toggle the menu's visibility
mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
});
    // Business Profile Configurations
    const SHOP_DETAILS = {
        name: "METRO MEGA MART",
        address: "12, Commercial Ring Road, Phase-2",
        city: "Madurai, Tamil Nadu - 625001",
        phone: "+91 98765 43210",
        gstin: "33AAAAA1111A1Z1"
    };

    let originalInventory = [];
    let invoiceCart = [];
    let html5QrcodeScanner = null;

    // Quartzy Physical Scanner Cache Buffers
    let quartzyBuffer = "";
    let lastKeyStrokeTime = Date.now();

    // 1. Asynchronously load inventory database objects from products.json file
    async function loadProductCatalog() {
        try {
            const response = await fetch('./assets/js/products.json');
            if (!response.ok) throw new Error("Catalog fetch status fault matching");
            originalInventory = await response.json();
            console.log("Master catalog successfully parsed:", originalInventory);
        } catch (error) {
            console.error("Framework Error pulling product master schemas:", error);
            alert("Fatal Error: Could not fetch products.json database file. Make sure you are running via Live Server.");
        }
    }

    // 2. Fetch Customer CRM Records from central database backend
    async function getStorageDataset(key) {
        // Fallback to local storage for profiles mapping if only tracking sales on node server
        const registry = localStorage.getItem(key);
        return registry ? JSON.parse(registry) : [];
    }

    function saveStorageDataset(key, dataArray) {
        localStorage.setItem(key, JSON.stringify(dataArray));
    }

    async function lookupCustomerProfile() {
        const phoneField = document.getElementById('customerPhone').value.trim();
        const nameField = document.getElementById('customerName');
        const statusBadge = document.getElementById('customerStatusBadge');

        if (phoneField.length < 10) {
            statusBadge.classList.add('hidden');
            return;
        }

        const customersList = await getStorageDataset('pos_customers');
        const matchCustomer = customersList.find(c => c.phone === phoneField);

        if (matchCustomer) {
            nameField.value = matchCustomer.name;
            statusBadge.innerHTML = `✅ <strong>Profile Found:</strong> Active customer <strong>\({matchCustomer.name}</strong> has a loyalty balance of <strong>\){matchCustomer.points} Points</strong>.`;
            statusBadge.classList.remove('hidden');
        } else {
            nameField.value = ""; 
            statusBadge.innerHTML = `ℹ️ <strong>New Registration:</strong> This phone number is not registered yet. Enter a name to create their profile upon bill checkout.`;
            statusBadge.classList.remove('hidden');
        }
    }

    // 3. Quartzy Fast-Keystroke Hardware Scanner Listener Hook
    window.addEventListener("keydown", (e) => {
        if (document.activeElement === document.getElementById('manualScanInput') || 
            document.activeElement === document.getElementById('customerPhone') ||
            document.activeElement === document.getElementById('customerName')) {
            return; 
        }

        const timeNow = Date.now();
        const timeDiff = timeNow - lastKeyStrokeTime;
        lastKeyStrokeTime = timeNow;

        if (timeDiff > 50) { quartzyBuffer = ""; }

        if (e.key === "Enter") {
            if (quartzyBuffer.trim().length > 0) {
                playScanBeep();
                addItemToInvoice(quartzyBuffer.trim());
                quartzyBuffer = ""; 
                e.preventDefault();
            }
        } else if (e.key.length === 1) {
            quartzyBuffer += e.key;
        }
    });

    // 4. Autocomplete Live Query Dropdown Search Bar Engine
    document.addEventListener("DOMContentLoaded", () => {
        const searchInput = document.getElementById('manualScanInput');
        const dropdown = document.getElementById('searchResultsDropdown');

        searchInput.addEventListener('input', () => {
            const query = searchInput.value.trim().toLowerCase();
            if (query.length === 0) { dropdown.classList.add('hidden'); return; }

            const filteredMatches = originalInventory.filter(p => {
                return (p.name && p.name.toLowerCase().includes(query)) || (p.sku && p.sku.toString().toLowerCase().includes(query));
            });

            if (filteredMatches.length === 0) {
                dropdown.innerHTML = `<div class="p-3 text-sm text-gray-400 italic bg-white">No items found matching keyword...</div>`;
                dropdown.classList.remove('hidden');
                return;
            }

            dropdown.innerHTML = "";
            filteredMatches.forEach(product => {
                const optionRow = document.createElement('div');
                optionRow.className = "p-3 text-sm flex justify-between items-center bg-white hover:bg-blue-50 cursor-pointer transition-colors";
                optionRow.innerHTML = `
                    <div>
                        <span class="font-semibold text-gray-900">${product.name}</span>
                        <span class="text-xs font-mono text-gray-400 ml-2">[SKU: ${product.sku}]</span>
                    </div>
                    <div class="text-xs bg-gray-100 text-gray-600 font-bold px-2 py-1 rounded">₹${parseFloat(product.price).toFixed(2)}</div>
                `;
                optionRow.addEventListener('click', () => {
                    addItemToInvoice(product.sku);
                    searchInput.value = "";
                    dropdown.classList.add('hidden');
                    searchInput.blur();
                });
                dropdown.appendChild(optionRow);
            });
            dropdown.classList.remove('hidden');
        });

        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                e.stopPropagation();
                const query = searchInput.value.trim().toLowerCase();
                const perfectMatch = originalInventory.find(p => p.sku && p.sku.toString().toLowerCase() === query);
                if (perfectMatch) {
                    addItemToInvoice(perfectMatch.sku);
                    searchInput.value = "";
                    dropdown.classList.add('hidden');
                }
            }
        });

        document.addEventListener('click', (e) => {
            if (!searchInput.contains(e.target) && !dropdown.contains(e.target)) { dropdown.classList.add('hidden'); }
        });
    });

    // 5. Camera Webcam Decoded Barcode Event Drivers
    function openCameraModal() {
        document.getElementById('cameraModal').classList.remove('hidden');
        html5QrcodeScanner = new Html5Qrcode("cameraScannerView");
        html5QrcodeScanner.start(
            { facingMode: "environment" }, 
            { fps: 15, qrbox: { width: 300, height: 150 }, aspectRatio: 1.333333 },
            (decodedText) => {
                playScanBeep();
                addItemToInvoice(decodedText);
                if (html5QrcodeScanner) {
                    html5QrcodeScanner.pause(true);
                    setTimeout(() => { if(html5QrcodeScanner) html5QrcodeScanner.resume(); }, 1200);
                }
            },
            () => {}
        ).catch(() => { alert("Failed to obtain web camera tokens."); closeCameraModal(); });
    }

    function closeCameraModal() {
        document.getElementById('cameraModal').classList.add('hidden');
        if (html5QrcodeScanner) {
            html5QrcodeScanner.stop().then(() => { html5QrcodeScanner.clear(); html5QrcodeScanner = null; });
        }
    }

    function playScanBeep() {
        const beep = document.getElementById('beepSound');
        if (beep) { beep.currentTime = 0; beep.play().catch(() => {}); }
    }

    // 6. Core Invoice Cart Actions & Totals Accumulators
    function addItemToInvoice(targetSku) {
        if (!targetSku) return;
        const cleanSku = targetSku.trim().toLowerCase();

        const productMatch = originalInventory.find(p => p.sku && p.sku.toString().trim().toLowerCase() === cleanSku);
        if (!productMatch) { alert(`Search Failure: Barcode code "${targetSku}" matches no items.`); return; }

        const existingIndex = invoiceCart.findIndex(item => item.sku.toString().trim().toLowerCase() === cleanSku);
        if (existingIndex > -1) {
            invoiceCart[existingIndex].qty += 1;
        } else {
            invoiceCart.push({
                sku: productMatch.sku.toString().trim(),
                name: productMatch.name,
                price: parseFloat(productMatch.price) || 0,
                gstRate: parseFloat(productMatch.gst_rate) || 0,
                qty: 1
            });
        }
        renderInvoiceCart();
    }

    function renderInvoiceCart() {
        const container = document.getElementById('cartTableBody');
        if (invoiceCart.length === 0) {
            container.innerHTML = `<tr id="emptyCartMessage"><td colspan="6" class="px-4 py-16 text-center text-gray-400 italic">Your billing cart is empty. Scan barcodes, search items, or use the camera to begin.</td></tr>`;
            recalculateInvoiceTotals();
            return;
        }

        container.innerHTML = "";
        invoiceCart.forEach((item, index) => {
            const subValue = item.price * item.qty;
            const taxValue = subValue * (item.gstRate / 100);
            const totalRowAmount = subValue + taxValue;

            const tr = document.createElement('tr');
            tr.className = "hover:bg-gray-50/70 transition-colors";
           tr.innerHTML = `
    <td class="px-4 py-3.5">
        <div class="font-semibold text-gray-900">${item.name}</div>
        <div class="text-xs font-mono text-gray-400 mt-0.5">${item.sku}</div>
    </td>
    <td class="px-4 py-3.5 text-center">
        <div class="flex items-center justify-center gap-2">
            <button class="px-2 py-1 bg-gray-100 rounded hover:bg-gray-200" onclick="modifyQty('${item.sku}', -1)">-</button>
            <span class="font-medium">${item.qty}</span>
            <button class="px-2 py-1 bg-gray-100 rounded hover:bg-gray-200" onclick="modifyQty('${item.sku}', 1)">+</button>
        </div>
    </td>
    <td class="px-4 py-3.5 text-right font-mono">₹${item.price.toFixed(2)}</td>
    <td class="px-4 py-3.5 text-center text-gray-500">${item.gstRate}%</td>
    <td class="px-4 py-3.5 text-right font-semibold font-mono">₹${totalRowAmount.toFixed(2)}</td>
    <td class="px-4 py-3.5 text-center">
        <button class="text-red-600 hover:text-red-900 font-medium" onclick="removeRow('${item.sku}')">Drop</button>
    </td>
`;
container.appendChild(tr);
});
recalculateInvoiceTotals();
}
function modifyQty(idx, val) {
const itemIndex = invoiceCart.findIndex(item => item.sku === idx);
if (itemIndex > -1) {
    invoiceCart[itemIndex].qty += val;
    if (invoiceCart[itemIndex].qty <= 0) {
        invoiceCart.splice(itemIndex, 1);
    }
    renderInvoiceCart();
}
}
function removeRow(idx) {
const itemIndex = invoiceCart.findIndex(item => item.sku === idx);
if (itemIndex > -1) {
    invoiceCart.splice(itemIndex, 1);
    renderInvoiceCart();
}   
}
function recalculateInvoiceTotals() {
let totalQty = 0, sumSub = 0, sumTax = 0;
invoiceCart.forEach(item => {
totalQty += item.qty;
const cost = item.price * item.qty;
sumSub += cost;
sumTax += cost * (item.gstRate / 100);
});
const sumGrand = sumSub + sumTax;
const calculatedPoints = Math.floor(sumGrand / 100);
document.getElementById('billTotalItems').innerText = totalQty;
document.getElementById('billSubtotal').innerText = `₹${sumSub.toFixed(2)}`;
document.getElementById('billTax').innerText = `₹${sumTax.toFixed(2)}`;
document.getElementById('billGrandTotal').innerText = `₹${sumGrand.toFixed(2)}`;
document.getElementById('billEarnedPoints').innerText = `${calculatedPoints} Pts`;
return { sub: sumSub, tax: sumTax, grand: sumGrand, points: calculatedPoints };
}
// 7. Core Node-Server Pipeline: Post new transactions right down into invoices.json
async function processAndGenerateBill() {
if (invoiceCart.length === 0) return alert("Operation Blocked: Shopping bill cart is empty.");
const phone = document.getElementById('customerPhone').value.trim();
const name = document.getElementById('customerName').value.trim();
if (phone.length > 0 && phone.length !== 10) {
return alert("Validation Mismatch: Customer phone entry must be a valid 10-digit number sequence.");
}
const checkoutTotals = recalculateInvoiceTotals();
const generatedInvoiceNumber = "INV-" + Date.now().toString().slice(-8);
const formattedTimestamp = new Date().toLocaleString();
// Object mapping configuration containing complete transactional logs
const invoicePayload = {
invoiceNo: generatedInvoiceNumber,
timestamp: formattedTimestamp,
customerPhone: phone || "N/A",
customerName: name || "Walk-in Guest",
items: invoiceCart,
subtotal: checkoutTotals.sub,
tax: checkoutTotals.tax,
grandTotal: checkoutTotals.grand,
loyaltyPointsAwarded: checkoutTotals.points
};
// Write profiles updates down to Customer loyalty datasets
if (phone.length === 10) {
const customersDB = await getStorageDataset('pos_customers');
const targetIdx = customersDB.findIndex(c => c.phone === phone);
if (targetIdx > -1) {
customersDB[targetIdx].points += checkoutTotals.points;
if (name) customersDB[targetIdx].name = name;
} else {
customersDB.push({ phone, name: name || "Walk-in Guest", points: checkoutTotals.points });
}
saveStorageDataset('pos_customers', customersDB);
}
try {
// Push active data directly to backend Node server API endpoint
const serverResponse = await fetch('http://localhost:3000/api/invoices', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify(invoicePayload)
});
if (!serverResponse.ok) throw new Error("Server rejected data saving processes.");
const successResult = await serverResponse.json();
console.log(successResult.message);
// Trigger visual receipt rendering window functions
triggerReceiptPrintWindow(generatedInvoiceNumber, formattedTimestamp, name, phone, checkoutTotals);
} catch (serverError) {
console.error("Could not write transaction log stream down to server file:", serverError);
alert("Database Error: Failed to push records down to central invoices.json server file.");
}
}
function triggerReceiptPrintWindow(invNo, timeStr, custName, custPhone, totals) {
const printNode = document.getElementById('receiptPrintArea');
let itemLinesMarkup = "";
invoiceCart.forEach(item => {
const rowTotalWithTax = (item.price * item.qty) * (1 + item.gstRate / 100);
itemLinesMarkup += `<div style="display: flex; justify-content: space-between; margin-bottom: 3px;"> <span>${item.name.slice(0, 18)} (x${item.qty})</span> <span>₹${rowTotalWithTax.toFixed(2)}</span> </div>`;
});
printNode.innerHTML = `
<div style="text-align: center; margin-bottom: 12px; border-bottom: 1px dashed #000; padding-bottom: 8px;">
    <h2 style="font-size: 16px; font-weight: bold; margin: 0 0 4px 0;">${SHOP_DETAILS.name}</h2>
    <p style="margin: 0; font-size: 11px;">${SHOP_DETAILS.address}</p>
    <p style="margin: 0; font-size: 11px;">${SHOP_DETAILS.city}</p>
    <p style="margin: 0; font-size: 11px;">Phone: ${SHOP_DETAILS.phone}</p>
    <p style="margin: 4px 0 0 0; font-size: 11px; font-weight: bold;">GSTIN: ${SHOP_DETAILS.gstin}</p>
</div>

<div style="margin-bottom: 10px; font-size: 11px; border-bottom: 1px dashed #000; padding-bottom: 6px; line-height: 1.4;">
    <div><strong>Invoice ID:</strong> ${invNo}</div>
    <div><strong>Date/Time :</strong> ${timeStr}</div>
    <div><strong>Customer :</strong> ${custName || 'Walk-in Guest'}</div>
    ${custPhone ? `<div><strong>Phone:</strong> ${custPhone}</div>` : ''}
</div>

<div style="margin-bottom: 10px; border-bottom: 1px dashed #000; padding-bottom: 6px; font-size: 11px;">
    <div style="display: flex; justify-content: space-between; font-weight: bold; margin-bottom: 4px; border-bottom: 1px dashed #000; padding-bottom: 2px;">
        <span>Item Segment Desc</span>
        <span>Price</span>
    </div>
    ${itemLinesMarkup}
</div>

<div style="margin-bottom: 12px; font-size: 11px; text-align: right; border-bottom: 1px dashed #000; padding-bottom: 6px; line-height: 1.4;">
    <div>Taxable Subtotal: ₹${totals.sub.toFixed(2)}</div>
    <div>GST Tax Total: ₹${totals.tax.toFixed(2)}</div>
    <div style="font-size: 14px; font-weight: bold; margin-top: 3px;">Grand Total: ₹${totals.grand.toFixed(2)}</div>
</div>

<div style="text-align: center; font-size: 11px;">
    <p style="margin: 0; font-weight: bold;">Loyalty Balance Earned: ${totals.points} Points</p>
    <p style="margin: 10px 0 0 0; font-style: italic;">Thank you! Visit Us Again.</p>
</div>
`;

window.print();
printNode.classList.add('hidden');
// Clean values out to reset cashier's terminal console view frames
invoiceCart = [];
document.getElementById('customerPhone').value = "";
document.getElementById('customerName').value = "";
document.getElementById('customerStatusBadge').classList.add('hidden');
renderInvoiceCart();
}
// Load active records
loadProductCatalog();