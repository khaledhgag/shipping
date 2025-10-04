// Add an initial order row when the page loads
window.onload = function() {
  addOrder();
};

function addOrder() {
  const tbody = document.querySelector("#orderTable tbody");
  const row = document.createElement("tr");
  row.innerHTML = `
    <td><input type="text" placeholder="Code" style="text-align: left; direction: ltr;" /></td>
    <td><input type="text" placeholder="Description" /></td>
    <td><input type="number" placeholder="Qty" min="1" oninput="updateTotal(this)" /></td>
    <td><input type="number" placeholder="Price" min="0" step="0.01" oninput="updateTotal(this)" /></td>
    <td class="total">0.00</td>
    <td><button onclick="removeRow(this)" style="background: #dc3545; color: white; border: none; border-radius: 3px; padding: 5px 10px;">حذف</button></td>
  `;
  tbody.appendChild(row);
}

function removeRow(button) {
  const row = button.closest('tr');
  row.remove();
  updateGrandTotal();
}

function updateTotal(input) {
  const row = input.parentElement.parentElement;
  const qty = parseFloat(row.children[2].children[0].value) || 0;
  const price = parseFloat(row.children[3].children[0].value) || 0;
  const total = qty * price;
  row.children[4].textContent = total.toFixed(2);
  updateGrandTotal();
}

function updateGrandTotal() {
  const totals = [...document.querySelectorAll(".total")];
  let grandTotal = 0;
  totals.forEach(total => {
    grandTotal += parseFloat(total.textContent) || 0;
  });
  document.getElementById("grandTotal").textContent = grandTotal.toFixed(2);
}

function validateForm() {
  let isValid = true;
  
  // Reset error messages
  document.querySelectorAll('.error').forEach(error => {
    error.style.display = 'none';
  });
  
  // Validate customer name
  const customerName = document.getElementById("customerName").value.trim();
  if (!customerName) {
    document.getElementById("customerNameError").style.display = 'block';
    isValid = false;
  }
  
  // Validate phone number
  const customerPhone = document.getElementById("customerPhone").value.trim();
  if (!customerPhone) {
    document.getElementById("customerPhoneError").style.display = 'block';
    isValid = false;
  }
  
  // Validate user name
  const userName = document.getElementById("userName").value.trim();
  if (!userName) {
    document.getElementById("userNameError").style.display = 'block';
    isValid = false;
  }
  
  // Check if there are any order items
  const rows = [...document.querySelectorAll("#orderTable tbody tr")];
  if (rows.length === 0) {
    alert("Please add at least one order item.");
    isValid = false;
  }
  
  return isValid;
}

function printWaybill() {
  if (!validateForm()) {
    return;
  }

  const name = document.getElementById("customerName").value;
  const phone = document.getElementById("customerPhone").value;
  const user = document.getElementById("userName").value;

  const rows = [...document.querySelectorAll("#orderTable tbody tr")];
  let orderRows = "";
  let grandTotal = 0;
  
  rows.forEach(r => {
    const code = r.children[0].children[0].value || "";
    const desc = r.children[1].children[0].value || "";
    const qty = r.children[2].children[0].value || "0";
    const price = r.children[3].children[0].value || "0";
    const total = r.children[4].textContent || "0.00";
    grandTotal += parseFloat(total) || 0;
    
    orderRows += `
      <tr>
        <td style="text-align: left; direction: ltr;">${code}</td>
        <td>${desc}</td>
        <td>${qty}</td>
        <td>${price}</td>
        <td>${total}</td>
      </tr>`;
  });

  const orderNumber = 'ORD-' + Date.now();
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${orderNumber}`;
  const currentDate = new Date().toLocaleDateString();

  const html = `
    <html dir="rtl">
    <head>
      <title>Waybill ${orderNumber}</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #ccc; padding-bottom: 10px; }
        .logo-container { margin-left: 20px; }
        .logo { height: 60px; width: auto; }
        .company-info { flex-grow: 1; text-align: center; }
        .company-info h2 { margin: 0; color: #333; }
        .qr-container { margin-left: 20px; }
        .info-section { margin: 15px 0; }
        .info-section p { margin: 5px 0; text-align: right; }
        table { width: 100%; border-collapse: collapse; margin-top: 15px; direction: rtl; }
        th, td { border: 1px solid #ccc; padding: 8px; text-align: right; }
        th { background-color: #f8f9fa; }
        .grand-total { font-weight: bold; background-color: #f8f9fa; }
        .footer { margin-top: 30px; text-align: center; font-style: italic; color: #666; }
        @media print {
          button { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="company-info">
          <h2> الشركه الهندسيه احمد السيد</h2>
        </div>
        <div class="logo-container">
          <img src="./WhatsApp Image 2025-10-04 at 22.38.11_d1709b71.jpg" alt="Company Logo" class="logo" />
        </div>
      </div>
      
      <div class="info-section">
        <p><strong>التاريخ</strong> ${currentDate}</p>
        <p><strong>العميل</strong> ${name}</p>
        <p><strong>رقم العميل</strong> ${phone}</p>
        <p><strong>المستخدم </strong> ${user}</p>
      </div>

      <table>
        <thead>
          <tr>
            <th>الكود</th>
            <th>الصنف</th>
            <th>العدد</th>
            <th>السعر</th>
            <th>اجمالي السعر</th>
          </tr>
        </thead>
        <tbody>${orderRows}</tbody>
        <tfoot>
          <tr class="grand-total">
            <td colspan="4" style="text-align: right;">Grand Total:</td>
            <td>${grandTotal.toFixed(2)}</td>
          </tr>
        </tfoot>
      </table>

      <div class="footer">
        <p>Thank you for shipping with us!</p>
      </div>
      
      <script>
        window.onload=function(){
          window.print();
          setTimeout(function(){
            window.close();
            // Show success message in parent window
            if(window.opener) {
              window.opener.document.getElementById('printSuccess').style.display = 'block';
              setTimeout(function(){
                window.opener.document.getElementById('printSuccess').style.display = 'none';
              }, 3000);
            }
          }, 500);
        }
      </script>
    </body>
    </html>
  `;

  const w = window.open('', '_blank');
  w.document.write(html);
  w.document.close();
}