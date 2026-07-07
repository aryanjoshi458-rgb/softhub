document.addEventListener("DOMContentLoaded", () => {
    let ordersList = JSON.parse(localStorage.getItem("orders")) || [];
    const searchInput = document.getElementById("orderSearch");
    
    // Initial render
    renderOrders(ordersList);

    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            const query = e.target.value.toLowerCase().trim();
            const filtered = ordersList.filter(o => 
                (o.orderId && o.orderId.toLowerCase().includes(query)) ||
                (o.userMobile && o.userMobile.toLowerCase().includes(query)) ||
                (o.name && o.name.toLowerCase().includes(query))
            );
            renderOrders(filtered);
        });
    }

    function renderOrders(orders) {
        const tbody = document.getElementById("ordersTableBody");
        if (!tbody) return;
        tbody.innerHTML = "";

        if (orders.length === 0) {
            tbody.innerHTML = `<tr><td colspan="8" style="text-align: center; padding: 40px; color: var(--admin-text-light);">No orders found.</td></tr>`;
            return;
        }

        // Sort newest first
        const sortedOrders = [...orders].reverse();

        sortedOrders.forEach(order => {
            const tr = document.createElement("tr");
            const statusClass = order.status ? order.status.toLowerCase() : "completed";
            
            tr.innerHTML = `
                <td><strong>${order.orderId || '#SH-ORD-1000'}</strong></td>
                <td>
                    <div style="font-weight: 600; color: var(--admin-sidebar);">${order.userMobile || "Guest"}</div>
                </td>
                <td>
                    <div style="display:flex; align-items:center; gap: 10px;">
                        <span style="font-size: 16px;">📦</span>
                        <span>${order.name}</span>
                    </div>
                </td>
                <td><strong>₹${order.amount || order.price || 0}</strong></td>
                <td>
                    <span class="status-badge ${statusClass}">${order.status || "Completed"}</span>
                </td>
                <td>
                    <div style="display:flex; align-items:center; gap: 5px; font-size:13px;">
                        ${order.paymentIcon || ""}
                        <span>${order.paymentMethod || "UPI"}</span>
                    </div>
                </td>
                <td>
                    <span style="font-size: 13px; color: var(--admin-text-dark);">${order.orderDate || "Today"}</span><br>
                    <span style="font-size: 11px; color: var(--admin-text-light);">${order.orderTime || ""}</span>
                </td>
                <td>
                    <div class="order-actions">
                        <select class="order-select-status" data-id="${order.orderId}" data-item-id="${order.id}">
                            <option value="Completed" ${order.status === "Completed" ? "selected" : ""}>Completed</option>
                            <option value="Processing" ${order.status === "Processing" ? "selected" : ""}>Processing</option>
                            <option value="Cancelled" ${order.status === "Cancelled" ? "selected" : ""}>Cancelled</option>
                        </select>
                        <button onclick="deleteOrder('${order.orderId}', ${order.id})" style="padding: 6px 10px; background: transparent; border: 1px solid #ef4444; color: #ef4444; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: 0.2s;" onmouseover="this.style.background='#ef4444'; this.style.color='white';" onmouseout="this.style.background='transparent'; this.style.color='#ef4444';">
                            <i class="fa-regular fa-trash-can"></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });

        // Add event listeners for status select dropdowns
        tbody.querySelectorAll(".order-select-status").forEach(select => {
            select.addEventListener("change", (e) => {
                const orderId = e.target.getAttribute("data-id");
                const itemId = parseInt(e.target.getAttribute("data-item-id"), 10);
                const newStatus = e.target.value;
                updateOrderStatus(orderId, itemId, newStatus);
            });
        });
    }

    function updateOrderStatus(orderId, itemId, newStatus) {
        // Find order and update
        let allOrders = JSON.parse(localStorage.getItem("orders")) || [];
        const index = allOrders.findIndex(o => o.orderId === orderId && o.id === itemId);
        if (index !== -1) {
            allOrders[index].status = newStatus;
            localStorage.setItem("orders", JSON.stringify(allOrders));
            ordersList = allOrders;
            showToast(`Order ${orderId} updated to ${newStatus}`, "success");
            
            // Re-render table (retaining search query filter if any)
            if (searchInput && searchInput.value.trim() !== "") {
                searchInput.dispatchEvent(new Event("input"));
            } else {
                renderOrders(ordersList);
            }
        }
    }

    window.deleteOrder = function(orderId, itemId) {
        if (confirm(`Are you sure you want to delete order ${orderId}?`)) {
            let allOrders = JSON.parse(localStorage.getItem("orders")) || [];
            allOrders = allOrders.filter(o => !(o.orderId === orderId && o.id === itemId));
            localStorage.setItem("orders", JSON.stringify(allOrders));
            ordersList = allOrders;
            showToast(`Order deleted successfully.`, "success");
            
            if (searchInput && searchInput.value.trim() !== "") {
                searchInput.dispatchEvent(new Event("input"));
            } else {
                renderOrders(ordersList);
            }
        }
    };
});
