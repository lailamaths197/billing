const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

// Add a click event listener to toggle the menu's visibility
mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
});

const SHOP_DETAILS = {
            name: "METRO MEGA MART",
            address: "12, Commercial Ring Road, Phase-2",
            city: "Madurai, Tamil Nadu - 625001",
            phone: "+91 98765 43210",
            gstin: "33AAAAA1111A1Z1"
        };

        let masterInvoicesArray = [];

        // 1. Core API Integration: Natively query previous bills array loaded straight out of server's invoices.json file
        async function loadInvoicesFromStorage() {
            try {
                const serverResponse = await fetch('./assets/js/invoices.json');
                if (!serverResponse.ok) throw new Error("HTTP response communication failure tracking profiles code");
                
                masterInvoicesArray = await serverResponse.json();
                
                // Sort database index array elements to view the newest processed invoices at the top
                masterInvoicesArray.reverse(); 
                filterInvoicesLedger();
            } catch (error) {
                console.error("Critical fault syncing records from invoices.json server:", error);
                document.getElementById('invoiceLedgerBody').innerHTML = `
                    <tr>
                        <td colspan="6" class="px-6 py-16 text-center text-red-500 font-medium bg-red-50">
                            ⚠️ Network Connection Error: Could not connect to the POS API server on port 3000. Check if server.js is running.
                        </td>
                    </tr>`;
            }
        }

        // 2. Multi-Filter Dynamic Table Parsing Factory
        function filterInvoicesLedger() {
            const query = document.getElementById('searchQuery').value.trim().toLowerCase();
            const ledgerBody = document.getElementById('invoiceLedgerBody');
            
            let filteredArray = masterInvoicesArray.filter(invoice => {
                const idMatch = invoice.invoiceNo ? invoice.invoiceNo.toLowerCase().includes(query) : false;
                const nameMatch = invoice.customerName ? invoice.customerName.toLowerCase().includes(query) : false;
                const phoneMatch = invoice.customerPhone ? invoice.customerPhone.includes(query) : false;
                return idMatch || nameMatch || phoneMatch;
            });

            let grossRevenueSum = 0;
            filteredArray.forEach(inv => grossRevenueSum += parseFloat(inv.grandTotal) || 0);
            
            document.getElementById('statTotalInvoices').innerText = `${filteredArray.length} Records`;
            document.getElementById('statTotalRevenue').innerText = `₹${grossRevenueSum.toFixed(2)}`;

            if (filteredArray.length === 0) {
                ledgerBody.innerHTML = `
                    <tr>
                        <td colspan="6" class="px-6 py-16 text-center text-gray-400 italic">
                            No billing invoice transaction records match your parameters...
                        </td>
                    </tr>`;
                return;
            }

            ledgerBody.innerHTML = "";
            filteredArray.forEach(invoice => {
                let itemsCount = 0;
                if (invoice.items && Array.isArray(invoice.items)) {
                    invoice.items.forEach(item => itemsCount += item.qty || 1);
                }

                const tr = document.createElement('tr');
                tr.className = "hover:bg-gray-50/70 transition-colors";
                tr.innerHTML = `
                    <td class="px-6 py-4 font-mono font-bold text-gray-900">${invoice.invoiceNo}</td>
                    <td class="px-6 py-4 text-xs whitespace-nowrap">${invoice.timestamp}</td>
                    <td class="px-6 py-4">
                        <div class="font-semibold text-gray-900">${invoice.customerName || 'Walk-in Guest'}</div>
                        <div class="text-xs text-gray-400 font-mono">${invoice.customerPhone !== 'N/A' && invoice.customerPhone ? invoice.customerPhone : 'No Phone Number'}</div>
                    </td>
                    <td class="px-6 py-4 text-center font-medium">${itemsCount}</td>
                    <td class="px-6 py-4 text-right font-bold text-blue-600">₹${parseFloat(invoice.grandTotal).toFixed(2)}</td>
                    <td class="px-6 py-4 text-center">
                        <button onclick="reprintInvoice('${invoice.invoiceNo}')" 
                                class="text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 font-semibold py-1.5 px-3 rounded-md transition cursor-pointer">
                            🖨️ Reprint
                        </button>
                    </td>
                `;
                ledgerBody.appendChild(tr);
            });
        }

        // 3. Dynamic Thermal Ticket Recompiler Print Engine
        function reprintInvoice(targetInvoiceId) {
            const targetInvoice = masterInvoicesArray.find(inv => inv.invoiceNo === targetInvoiceId);
            if (!targetInvoice) return alert("System Reference Fault: Selected Invoice log is corrupted or broken.");


const printArea = document.getElementById('receiptPrintArea');
let rowsMarkup = "";
targetInvoice.items.forEach(item => {
const lineTotal = (item.price * item.qty) * (1 + (item.gstRate || 0) / 100);
rowsMarkup += `<div style="display: flex; justify-content: space-between; margin-bottom: 3px;"> <span>${item.name.slice(0, 18)} (x${item.qty})</span> <span>₹${lineTotal.toFixed(2)}</span> </div>`;
});
printArea.innerHTML = `<div style="text-align: center; margin-bottom: 12px; border-bottom: 1px dashed #000; padding-bottom: 8px;"> <h2 style="font-size: 16px; font-weight: bold; margin: 0 0 4px 0;">${SHOP_DETAILS.name}</h2> <p style="margin: 0; font-size: 11px;">${SHOP_DETAILS.address}, ${SHOP_DETAILS.city}</p> <p style="margin: 0; font-size: 11px;">Phone: ${SHOP_DETAILS.phone}</p> <p style="margin: 4px 0 0 0; font-size: 11px; font-weight: bold;">GSTIN: ${SHOP_DETAILS.gstin}</p> </div> <div style="margin-bottom: 10px; font-size: 11px; border-bottom: 1px dashed #000; padding-bottom: 6px; line-height: 1.4;"> <div><strong>Invoice ID:</strong> ${targetInvoice.invoiceNo}</div> <div><strong>Date/Time :</strong> ${targetInvoice.timestamp}</div> <div><strong>Customer :</strong> ${targetInvoice.customerName || 'Walk-in Guest'}</div> ${targetInvoice.customerPhone && targetInvoice.customerPhone !== 'N/A' ? `<div><strong>Phone:</strong> ${targetInvoice.customerPhone}</div>` : ''} </div> <div style="margin-bottom: 10px; border-bottom: 1px dashed #000; padding-bottom: 6px; font-size: 11px;"> <div style="display: flex; justify-content: space-between; font-weight: bold; margin-bottom: 4px; border-bottom: 1px dashed #000; padding-bottom: 2px;"> <span>Item Segment Desc</span> <span>Price</span> </div> ${rowsMarkup} </div> <div style="margin-bottom: 12px; font-size: 11px; text-align: right; border-bottom: 1px dashed #000; padding-bottom：6px; line-height：1.4;"> <div>Taxable Subtotal: ₹${parseFloat(targetInvoice.subtotal).toFixed(2)}</div> <div>GST Tax Total: ₹${parseFloat(targetInvoice.tax).toFixed(2)}</div> <div style="font-size: 14px; font-weight: bold; margin-top：3px;">Grand Total: ₹${parseFloat(targetInvoice.grandTotal).toFixed(2)}</div> </div> <div style="text-align：center; font-size：11px;"> <p style="margin：0; font-weight：bold;">Loyalty Points Added： +${targetInvoice.loyaltyPointsAwarded || targetInvoice.pointsEarned || 0} Pts</p> <p style="margin：10px 0 0 0; font-style：italic;">Duplicate Reprint Copy</p> </div>`;
printArea.classList.remove('hidden');
window.print();
printArea.classList.add('hidden');
}
// Run loader operations on initial layout setup mount
window.onload = loadInvoicesFromStorage;
