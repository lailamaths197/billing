const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

// Add a click event listener to toggle the menu's visibility
mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
});

// Sample JSON structure
        const productsData =fetch('assets/js/products.json')
            .then(response => response.json())
            .then(data => {
                renderTable(data);
            })
            .catch(error => console.error('Error loading products:', error));


        // Function to render products into the table
        function renderTable(products) {
            const tableBody = document.getElementById('productTableBody');
            tableBody.innerHTML = ''; 

            products.forEach((product, index) => {
                const row = document.createElement('tr');
                row.className = "hover:bg-gray-50 transition-colors";
                const barcodeId = `barcode-${index}`;

                row.innerHTML = `
                    <td class="px-4 py-3 font-mono font-medium text-gray-900">${product.sku}</td>
                    <td class="px-4 py-3">
                        <div class="flex flex-col items-center gap-2">
                            <!-- Direct On-Screen Preview SVG -->
                            <svg id="${barcodeId}" class="max-w-[130px] h-auto"></svg>
                            <button onclick="downloadBarcodePDF('${product.sku}', '${product.name.replace(/'/g, "\\'")}', ${product.price})" 
                                    class="text-xs bg-blue-600 hover:bg-blue-700 text-white font-medium py-1 px-2 rounded cursor-pointer transition shadow-xs">
                                Download PDF
                            </button>
                        </div>
                    </td>
                    <td class="px-4 py-3 font-medium text-gray-900">${product.name}</td>
                    <td class="px-4 py-3">${product.category}</td>
                    <td class="px-4 py-3 font-semibold">$${product.price.toFixed(2)}</td>
                    <td class="px-4 py-3">${product.unit}</td>
                    <td class="px-4 py-3">${product.quantity}</td>
                    <td class="px-4 py-3 whitespace-nowrap">${product.manufacturing_date}</td>
                    <td class="px-4 py-3 whitespace-nowrap">${product.expiry_date}</td>
                    <td class="px-4 py-3">${product.minimum_stock}</td>
                    <td class="px-4 py-3">${product.gst_rate}</td>
                    <td class="px-4 py-3">${product.supplier.name}</td>
                `;
                tableBody.appendChild(row);

                // Initialize standard visual on-screen row preview barcodes
                JsBarcode(`#${barcodeId}`, product.sku, {
                    format: "CODE128",
                    width: 1.5,
                    height: 40,
                    displayValue: true,
                    fontSize: 11
                });
            });
        }

        // Programmatic PDF Generation Engine using native jsPDF Context Layouts
        function downloadBarcodePDF(sku, name, price) {
            const { jsPDF } = window.jspdf;
            
            // Initialize a dedicated landscape A6 sized sticker page document
            const pdf = new jsPDF({
                orientation: 'landscape',
                unit: 'mm',
                format: 'a6'
            });

            // Target the offline processing canvas element block
            const canvas = document.getElementById('pdfCanvas');
            
            // Build the high-definition barcode stream matrix onto the canvas node frame
            JsBarcode(canvas, sku, {
                format: "CODE128",
                width: 3,
                height: 90,
                displayValue: true,
                fontSize: 16,
                textMargin: 4
            });

            // Extract the completed barcode stream as an unambiguous data URL image frame
            const barcodeImgData = canvas.toDataURL('image/jpeg', 1.0);

            // Construct the PDF document typography layout
            pdf.setFont("helvetica", "bold");
            pdf.setFontSize(16);
            pdf.text(name, 74, 20, { align: "center" });

            // Place the rendered Barcode image centered onto the PDF page template
            // parameters: imageSrc, format, x, y, width, height
            pdf.addImage(barcodeImgData, 'JPEG', 22, 28, 105, 50);

            // Append metadata labels below barcode
            pdf.setFont("helvetica", "normal");
            pdf.setFontSize(12);
            pdf.setTextColor(80, 80, 80);
            pdf.text(`SKU: ${sku}   |   Price: $${price.toFixed(2)}`, 74, 88, { align: "center" });

            // Trigger structural document binary stream download directly in client browser
            pdf.save(`Barcode-${sku}.pdf`);
        }

        // Initialize execution on setup array data matrix mapping
        renderTable(productsData);