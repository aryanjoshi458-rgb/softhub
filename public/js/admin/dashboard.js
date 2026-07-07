document.addEventListener("DOMContentLoaded", async () => {
    // 1. Fetch live metrics
    let userCount = 0;
    let activeSoftwareCount = 0;
    let totalRevenue = 0;
    let pendingOrdersCount = 0;
    let recentOrders = [];

    try {
        // Fetch software count
        const swRes = await fetch("/api/software");
        const softwareList = await swRes.json();
        activeSoftwareCount = softwareList.length;

        // Fetch users count
        const usrRes = await fetch("/api/users");
        const usersList = await usrRes.json();
        userCount = usersList.length;
    } catch (e) {
        console.error("Error fetching admin stats from API", e);
    }

    // Load orders from localStorage
    const allOrders = JSON.parse(localStorage.getItem("orders")) || [];
    
    // Sum Completed orders amount
    const completedOrders = allOrders.filter(o => o.status === "Completed");
    totalRevenue = completedOrders.reduce((sum, o) => sum + (o.amount || o.price || 0), 0);

    // Count Processing/Pending orders
    pendingOrdersCount = allOrders.filter(o => o.status === "Processing" || o.status === "Pending").length;

    // Get top 5 recent orders
    recentOrders = [...allOrders].reverse().slice(0, 5);

    // Update the DOM stats
    const statCards = document.querySelectorAll(".stats-grid .stat-card");
    if (statCards.length >= 4) {
        // Total Users
        statCards[0].querySelector(".stat-number").textContent = userCount.toLocaleString();
        // Active Software
        statCards[1].querySelector(".stat-number").textContent = activeSoftwareCount.toLocaleString();
        // Total Revenue
        statCards[2].querySelector(".stat-number").textContent = `₹${totalRevenue.toLocaleString()}`;
        // Pending Orders
        statCards[3].querySelector(".stat-number").textContent = pendingOrdersCount.toLocaleString();

        // Update trends to look dynamic/professional
        const trends = document.querySelectorAll(".stat-trend");
        if (trends.length >= 4) {
            trends[0].innerHTML = `<i class="fa-solid fa-arrow-trend-up"></i> Live registered users`;
            trends[1].innerHTML = `<i class="fa-solid fa-box"></i> Live catalog items`;
            trends[2].innerHTML = `<i class="fa-solid fa-indian-rupee-sign"></i> Successful payments`;
            if (pendingOrdersCount > 0) {
                trends[3].innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> Needs attention`;
                trends[3].className = "stat-trend negative";
            } else {
                trends[3].innerHTML = `<i class="fa-solid fa-check"></i> All caught up`;
                trends[3].className = "stat-trend positive";
            }
        }
    }

    renderOrders(recentOrders);

    function renderOrders(orders) {
        const tbody = document.getElementById("recentOrdersBody");
        if (!tbody) return;
        tbody.innerHTML = '';

        if (orders.length === 0) {
            const tr = document.createElement("tr");
            tr.innerHTML = `<td colspan="6" style="text-align: center; padding: 30px; color: var(--admin-text-light);">No recent purchases found.</td>`;
            tbody.appendChild(tr);
            return;
        }

        orders.forEach(order => {
            const tr = document.createElement("tr");
            const initials = order.userMobile ? "U" : "G"; // User or Guest
            const statusClass = order.status ? order.status.toLowerCase() : "completed";
            const userName = order.userMobile || "Guest User";
            
            tr.innerHTML = `
                <td><strong>${order.orderId || '#SH-ORD-1000'}</strong></td>
                <td>
                    <div class="user-cell">
                        <div class="user-avatar-sm" style="background: var(--admin-primary); color: white;">${initials}</div>
                        <span>${userName}</span>
                    </div>
                </td>
                <td>${order.name}</td>
                <td><strong>₹${order.amount || order.price || 0}</strong></td>
                <td><span class="status-badge ${statusClass}">${order.status || "Completed"}</span></td>
                <td>${order.orderDate || "Today"}</td>
            `;
            tbody.appendChild(tr);
        });
    }
});
