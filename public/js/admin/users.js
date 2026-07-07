document.addEventListener("DOMContentLoaded", () => {
    fetch('/api/users')
        .then(res => res.json())
        .then(users => {
            const tbody = document.getElementById("usersTableBody");
            
            if (users.length === 0) {
                tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; padding: 40px; color: var(--admin-text-light);">No users found. Wait for users to log in.</td></tr>`;
                return;
            }

            tbody.innerHTML = ""; // Clear loading

            // Sort newest first
            users.sort((a, b) => new Date(b.registeredAt) - new Date(a.registeredAt));

            users.forEach(user => {
                const tr = document.createElement("tr");
                
                // Format Date
                const dateObj = new Date(user.registeredAt);
                const dateStr = dateObj.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' + dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

                tr.innerHTML = `
                    <td><strong>#USR-${user.id.toString().substring(user.id.toString().length - 6)}</strong></td>
                    <td>
                        <div class="user-cell">
                            <div class="user-avatar-sm" style="background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%); color: #1d4ed8;">
                                <i class="fa-solid fa-user"></i>
                            </div>
                            <span class="user-mobile">${user.mobile}</span>
                        </div>
                    </td>
                    <td><span class="status-badge completed">Active</span></td>
                    <td>${dateStr}</td>
                    <td>
                        <button onclick="deleteUser(${user.id})" style="padding: 6px 12px; background: transparent; border: 1px solid #ef4444; color: #ef4444; border-radius: 6px; cursor: pointer; display: flex; align-items: center; gap: 6px; transition: 0.2s;" onmouseover="this.style.background='#ef4444'; this.style.color='white';" onmouseout="this.style.background='transparent'; this.style.color='#ef4444';">
                            <i class="fa-regular fa-trash-can"></i> Delete
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        })
        .catch(err => {
            console.error(err);
            document.getElementById("usersTableBody").innerHTML = `<tr><td colspan="5" style="text-align: center; padding: 40px; color: #ef4444;">Error loading users.</td></tr>`;
        });
});

function deleteUser(id) {
    if (confirm("Are you sure you want to delete this user account?")) {
        fetch(`/api/users/${id}`, {
            method: 'DELETE'
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                showToast("User successfully deleted.", "success");
                window.location.reload();
            } else {
                showToast("Error deleting user: " + data.message, "error");
            }
        })
        .catch(console.error);
    }
}

