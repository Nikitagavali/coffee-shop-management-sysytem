document.addEventListener("DOMContentLoaded", function () {
  // Live table / card search filter
  const searchInputs = document.querySelectorAll("[data-live-search]");
  searchInputs.forEach(function (input) {
    const targetSelector = input.getAttribute("data-live-search");
    input.addEventListener("input", function () {
      const term = input.value.trim().toLowerCase();
      document.querySelectorAll(targetSelector).forEach(function (item) {
        const text = item.textContent.toLowerCase();
        item.style.display = text.includes(term) ? "" : "none";
      });
    });
  });

  // Dynamic Order Builder (add_order.html)
  const orderItemsBody = document.getElementById("orderItemsBody");
  const addOrderRowBtn = document.getElementById("addOrderRowBtn");
  const rowTemplate = document.getElementById("orderRowTemplate");

  if (orderItemsBody && addOrderRowBtn && rowTemplate) {
    const subtotalEl = document.getElementById("orderSubtotal");
    const taxEl = document.getElementById("orderTax");
    const grandTotalEl = document.getElementById("orderGrandTotal");
    const taxRate = 0.05;

    function formatCurrency(amount) {
      return "₹" + Number(amount).toFixed(2);
    }

    function recalculateOrderTotals() {
      let subtotal = 0;
      const rows = orderItemsBody.querySelectorAll("tr.order-item-row");
      rows.forEach(function (row) {
        const select = row.querySelector(".product-select");
        const qtyInput = row.querySelector(".qty-input");
        const unitPriceCell = row.querySelector(".unit-price-display");
        const lineTotalCell = row.querySelector(".line-total-display");

        const selectedOption = select.options[select.selectedIndex];
        const price = selectedOption && selectedOption.dataset.price
          ? parseFloat(selectedOption.dataset.price)
          : 0;
        const qty = Math.max(1, parseInt(qtyInput.value || "1", 10));

        const lineTotal = price * qty;
        subtotal += lineTotal;

        unitPriceCell.textContent = formatCurrency(price);
        lineTotalCell.textContent = formatCurrency(lineTotal);
      });

      const tax = subtotal * taxRate;
      const grandTotal = subtotal + tax;

      if (subtotalEl) subtotalEl.textContent = formatCurrency(subtotal);
      if (taxEl) taxEl.textContent = formatCurrency(tax);
      if (grandTotalEl) grandTotalEl.textContent = formatCurrency(grandTotal);
    }

    function attachRowListeners(row) {
      const select = row.querySelector(".product-select");
      const qtyInput = row.querySelector(".qty-input");
      const removeBtn = row.querySelector(".remove-row-btn");

      select.addEventListener("change", recalculateOrderTotals);
      qtyInput.addEventListener("input", recalculateOrderTotals);
      removeBtn.addEventListener("click", function () {
        const totalRows = orderItemsBody.querySelectorAll("tr.order-item-row").length;
        if (totalRows > 1) {
          row.remove();
          recalculateOrderTotals();
        }
      });
    }

    addOrderRowBtn.addEventListener("click", function () {
      const clone = rowTemplate.content.cloneNode(true);
      const newRow = clone.querySelector("tr.order-item-row");
      orderItemsBody.appendChild(clone);
      attachRowListeners(newRow);
      recalculateOrderTotals();
    });

    // Attach to initial row
    orderItemsBody.querySelectorAll("tr.order-item-row").forEach(attachRowListeners);
    recalculateOrderTotals();
  }

  // Populate Edit Customer Modal (customers.html)
  const editCustomerModal = document.getElementById("editCustomerModal");
  if (editCustomerModal) {
    editCustomerModal.addEventListener("show.bs.modal", function (event) {
      const button = event.relatedTarget;
      const id = button.getAttribute("data-id");
      const name = button.getAttribute("data-name");
      const mobile = button.getAttribute("data-mobile");
      const email = button.getAttribute("data-email");

      document.getElementById("editCustomerForm").action = "/customers/edit/" + id;
      document.getElementById("editCustomerName").value = name;
      document.getElementById("editCustomerMobile").value = mobile;
      document.getElementById("editCustomerEmail").value = email;
    });
  }
});
