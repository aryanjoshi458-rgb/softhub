document.addEventListener("DOMContentLoaded", () => {
    const DEFAULT_TICKETS = [
        { id: "#TIC-1024", subject: "License key not working for Office 2021", category: "Technical Support", status: "Open", date: "10 May 2026, 14:30", iconColor: "#eab308", iconBg: "#fefce8" },
        { id: "#TIC-1023", subject: "Double charge on my credit card", category: "Billing Issue", status: "Open", date: "09 May 2026, 09:15", iconColor: "#ef4444", iconBg: "#fef2f2" },
        { id: "#TIC-0985", subject: "How to download older version of Photoshop?", category: "General Inquiry", status: "Closed", date: "15 Apr 2026, 11:20", iconColor: "#64748b", iconBg: "#f1f5f9" },
        { id: "#TIC-0842", subject: "Refund request for Kaspersky", category: "Refunds", status: "Closed", date: "02 Mar 2026, 16:45", iconColor: "#64748b", iconBg: "#f1f5f9" }
    ];

    function getTickets() {
        const stored = localStorage.getItem("softhub_tickets");
        if (stored) return JSON.parse(stored);
        
        // If site is marked cleared, return empty, else return defaults
        if (localStorage.getItem('userSiteCleared') === 'true') {
            return [];
        }
        
        localStorage.setItem("softhub_tickets", JSON.stringify(DEFAULT_TICKETS));
        return DEFAULT_TICKETS;
    }

    let ticketsList = getTickets();
    const searchInput = document.getElementById("ticketSearch");

    renderTickets(ticketsList);

    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            const query = e.target.value.toLowerCase().trim();
            const filtered = ticketsList.filter(t => 
                (t.id && t.id.toLowerCase().includes(query)) ||
                (t.subject && t.subject.toLowerCase().includes(query)) ||
                (t.category && t.category.toLowerCase().includes(query))
            );
            renderTickets(filtered);
        });
    }

    function renderTickets(tickets) {
        const tbody = document.getElementById("ticketsTableBody");
        if (!tbody) return;
        tbody.innerHTML = "";

        if (tickets.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 40px; color: var(--admin-text-light);">No tickets found.</td></tr>`;
            return;
        }

        // Sort: Open first, then by ID
        const sortedTickets = [...tickets].sort((a, b) => {
            if (a.status === "Open" && b.status !== "Open") return -1;
            if (a.status !== "Open" && b.status === "Open") return 1;
            return b.id.localeCompare(a.id);
        });

        sortedTickets.forEach(t => {
            const tr = document.createElement("tr");
            const statusClass = t.status ? t.status.toLowerCase() : "open";
            
            let statusBtn = "";
            if (t.status === "Open") {
                statusBtn = `<button onclick="toggleTicketStatus('${t.id}', 'Closed')" class="ticket-btn-status close"><i class="fa-solid fa-circle-check"></i> Close</button>`;
            } else {
                statusBtn = `<button onclick="toggleTicketStatus('${t.id}', 'Open')" class="ticket-btn-status open"><i class="fa-solid fa-envelope-open"></i> Reopen</button>`;
            }

            tr.innerHTML = `
                <td><strong style="color: var(--admin-primary);">${t.id}</strong></td>
                <td>
                    <div style="font-weight:600; color: var(--admin-sidebar);">${t.subject}</div>
                </td>
                <td>${t.category}</td>
                <td><span class="status-badge ${statusClass}">${t.status || 'Open'}</span></td>
                <td>${t.date}</td>
                <td>
                    <div class="ticket-actions">
                        ${statusBtn}
                        <button onclick="deleteTicket('${t.id}')" style="padding: 6px 10px; background: transparent; border: 1px solid #ef4444; color: #ef4444; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: 0.2s;" onmouseover="this.style.background='#ef4444'; this.style.color='white';" onmouseout="this.style.background='transparent'; this.style.color='#ef4444';">
                            <i class="fa-regular fa-trash-can"></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    window.toggleTicketStatus = function(id, newStatus) {
        let list = getTickets();
        const index = list.findIndex(t => t.id === id);
        if (index !== -1) {
            list[index].status = newStatus;
            
            // Format current date for update timestamp
            const now = new Date();
            const day = now.getDate().toString().padStart(2, '0');
            const month = now.toLocaleString('default', { month: 'short' });
            const year = now.getFullYear();
            let hours = now.getHours();
            const minutes = now.getMinutes().toString().padStart(2, '0');
            const ampm = hours >= 12 ? 'PM' : 'AM';
            hours = hours % 12;
            hours = hours ? hours : 12;
            list[index].date = `${day} ${month} ${year}, ${hours.toString().padStart(2, '0')}:${minutes} ${ampm}`;

            localStorage.setItem("softhub_tickets", JSON.stringify(list));
            ticketsList = list;
            showToast(`Ticket ${id} status changed to ${newStatus}`, "success");
            
            if (searchInput && searchInput.value.trim() !== "") {
                searchInput.dispatchEvent(new Event("input"));
            } else {
                renderTickets(ticketsList);
            }
        }
    };

    window.deleteTicket = function(id) {
        if (confirm(`Are you sure you want to delete support ticket ${id}?`)) {
            let list = getTickets();
            list = list.filter(t => t.id !== id);
            localStorage.setItem("softhub_tickets", JSON.stringify(list));
            ticketsList = list;
            showToast("Ticket deleted successfully.", "success");
            
            if (searchInput && searchInput.value.trim() !== "") {
                searchInput.dispatchEvent(new Event("input"));
            } else {
                renderTickets(ticketsList);
            }
        }
    };
});
