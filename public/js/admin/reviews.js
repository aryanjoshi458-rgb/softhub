document.addEventListener("DOMContentLoaded", async () => {
    const tableBody = document.getElementById("reviewsTableBody");
    
    // Fetch and render reviews
    async function fetchReviews() {
        try {
            // First fetch software to map IDs to Names if needed (though backend might provide it, our backend only stores swId)
            const swRes = await fetch("/api/software");
            const softwareList = await swRes.json();
            
            const res = await fetch("/api/reviews");
            const reviews = await res.json();
            
            renderTable(reviews, softwareList);
        } catch (error) {
            console.error("Error fetching reviews", error);
        }
    }
    
    function renderStars(rating) {
        let html = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= rating) html += '<i class="fa-solid fa-star"></i>';
            else html += '<i class="fa-regular fa-star"></i>';
        }
        return `<span class="rating-stars">${html}</span>`;
    }
    
    function formatDate(dateString) {
        const d = new Date(dateString);
        return d.toLocaleDateString();
    }
    
    function renderTable(reviews, softwareList) {
        tableBody.innerHTML = "";
        
        if (reviews.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:30px;">No reviews found.</td></tr>`;
            return;
        }
        
        reviews.forEach(review => {
            const sw = softwareList.find(s => s.id === review.swId) || { name: "Unknown Software" };
            
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><strong>${sw.name}</strong></td>
                <td>
                    ${review.name}<br>
                    ${review.verified ? '<span style="font-size:10px;color:green;"><i class="fa-solid fa-check-circle"></i> Verified</span>' : ''}
                </td>
                <td>${renderStars(review.rating)}</td>
                <td>
                    <div style="font-weight:600; font-size:13px;">${review.title}</div>
                    <div class="review-text" title="${review.text}">${review.text}</div>
                </td>
                <td>
                    <div class="helpful-stats">
                        <i class="fa-regular fa-thumbs-up"></i> ${review.upvotes || 0} &nbsp;
                        <i class="fa-regular fa-thumbs-down"></i> ${review.downvotes || 0}
                    </div>
                </td>
                <td>${formatDate(review.date)}</td>
                <td class="action-cell">
                    <button class="action-btn delete" onclick="deleteReview(${review.id})" title="Delete Review">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>
            `;
            tableBody.appendChild(tr);
        });
    }
    
    // Global delete function
    window.deleteReview = async function(id) {
        if (!confirm("Are you sure you want to delete this review?")) return;
        
        try {
            const res = await fetch(`/api/reviews/${id}`, { method: 'DELETE' });
            const data = await res.json();
            
            if (data.success) {
                fetchReviews(); // Re-render table
            } else {
                showToast(data.message || "Failed to delete review", "error");
            }
        } catch (e) {
            console.error("Error deleting review", e);
            showToast("Error deleting review", "error");
        }
    };
    
    // Initial fetch
    fetchReviews();
});
