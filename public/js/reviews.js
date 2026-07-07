document.addEventListener("DOMContentLoaded", async () => {
    let softwareList = [];
    let allReviews = [];
    let filteredReviews = [];

    // 1. Fetch Software List
    try {
        const res = await fetch("/api/software");
        softwareList = await res.json();
    } catch (e) {
        console.error("Failed to load software", e);
    }

    // Populate Software Filter Dropdown
    const softwareSelect = document.getElementById("filter-software");
    softwareList.forEach(sw => {
        const opt = document.createElement("option");
        opt.value = sw.id;
        opt.textContent = sw.name;
        softwareSelect.appendChild(opt);
    });

    // 2. Fetch Reviews Data
    try {
        const res = await fetch("/api/reviews");
        const reviewsData = await res.json();
        
        // Map software details into reviews
        allReviews = reviewsData.map(r => {
            const sw = softwareList.find(s => s.id === r.swId) || { name: "Generic Software", iconText: "📦", iconColor: "#eee" };
            return {
                ...r,
                swName: sw.name,
                swIconUrl: sw.iconUrl,
                swImageUrl: sw.imageUrl,
                swImageUrls: sw.imageUrls,
                swIconText: sw.iconText,
                swIconColor: sw.iconColor,
                date: new Date(r.date)
            };
        });
    } catch (e) {
        console.error("Failed to load reviews", e);
    }

    // Sort by newest first by default
    allReviews.sort((a, b) => b.date - a.date);
    filteredReviews = [...allReviews];

    // Helper: Format Date
    function formatDate(dateObj) {
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        return `${dateObj.getDate()} ${months[dateObj.getMonth()]} ${dateObj.getFullYear()}`;
    }

    // Helper: Render Stars
    function renderStars(rating) {
        let html = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= rating) html += '<i class="fa-solid fa-star"></i>';
            else html += '<i class="fa-regular fa-star"></i>';
        }
        return html;
    }

    // Render Overall Ratings
    function renderOverallRatings(reviews) {
        const total = reviews.length;
        document.getElementById("total-reviews-count").textContent = `Based on ${total} reviews`;
        document.getElementById("showing-text").textContent = `Showing 1 to ${Math.min(5, total)} of ${total} reviews`;

        if (total === 0) {
            document.getElementById("overall-score").textContent = "0.0";
            document.getElementById("rating-bars-container").innerHTML = "";
            return;
        }

        let sum = 0;
        let counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        
        reviews.forEach(r => {
            sum += r.rating;
            counts[r.rating]++;
        });

        const avg = (sum / total).toFixed(1);
        document.getElementById("overall-score").textContent = avg;
        document.querySelector(".overall-stars").innerHTML = renderStars(Math.round(avg));

        // Render Bars
        let barsHtml = '';
        [5, 4, 3, 2, 1].forEach(star => {
            const count = counts[star];
            const percent = total > 0 ? Math.round((count / total) * 100) : 0;
            barsHtml += `
                <div class="rating-bar-row">
                    <div class="rating-bar-label">${star} <i class="fa-solid fa-star"></i></div>
                    <div class="rating-bar-track">
                        <div class="rating-bar-fill" style="width: ${percent}%;"></div>
                    </div>
                    <div class="rating-bar-count">${count}</div>
                </div>
            `;
        });
        document.getElementById("rating-bars-container").innerHTML = barsHtml;
    }

    // Render Reviews List
    function renderReviewsList(reviews) {
        const container = document.getElementById("reviews-list-container");
        container.innerHTML = "";

        if (reviews.length === 0) {
            container.innerHTML = `<p style="padding: 40px; text-align: center; color: var(--text-muted);">No reviews found matching your filters.</p>`;
            return;
        }

        // Just show first 5 for pagination mock
        const displayReviews = reviews.slice(0, 5);

        displayReviews.forEach(r => {
            // Software Icon logic
            let swIconHtml = "";
            if (r.swIconUrl) {
                swIconHtml = `<img src="${r.swIconUrl}">`;
            } else if (r.swImageUrls && r.swImageUrls.length > 0) {
                swIconHtml = `<img src="${r.swImageUrls[0]}">`;
            } else if (r.swImageUrl) {
                swIconHtml = `<img src="${r.swImageUrl}">`;
            } else {
                swIconHtml = r.swIconText || "📦";
            }

            const card = document.createElement("div");
            card.className = "review-card";
            card.innerHTML = `
                <div class="review-software">
                    <div style="display:flex; gap:10px; align-items:center; margin-bottom: 6px;">
                        <div class="review-sw-icon" style="background:${r.swIconColor || '#f8fafc'};">
                            ${swIconHtml}
                        </div>
                        <div class="review-sw-name">${r.swName}</div>
                    </div>
                    ${r.verified ? `<div class="badge-verified">Verified Purchase</div>` : ''}
                </div>
                
                <div class="reviewer-info">
                    <div class="reviewer-avatar">${r.initial}</div>
                    <div class="reviewer-details">
                        <h4>${r.name}</h4>
                        <p>${formatDate(r.date)}</p>
                        <div class="stars">${renderStars(r.rating)}</div>
                    </div>
                </div>

                <div class="review-text-content">
                    <h3>${r.title}</h3>
                    <p>${r.text}</p>
                </div>
                
                <div class="review-actions">
                    <div class="helpful-section">
                        <p>Helpful?</p>
                        <div class="helpful-btns">
                            <button class="btn-helpful" onclick="likeReview(${r.id}, this)"><i class="fa-regular fa-thumbs-up"></i> <span>${r.upvotes}</span></button>
                            <button class="btn-helpful" onclick="dislikeReview(${r.id}, this)"><i class="fa-regular fa-thumbs-down"></i> <span>${r.downvotes}</span></button>
                        </div>
                    </div>
                    <i class="fa-solid fa-ellipsis-vertical"></i>
                </div>
            `;
            container.appendChild(card);
        });
    }

    // Apply Filters Logic
    document.querySelector(".btn-primary").addEventListener("click", () => {
        // Rating Filter
        const checkedRatings = Array.from(document.querySelectorAll('.filter-section input[type="checkbox"]:not(#filter-verified):checked')).map(cb => parseInt(cb.value));
        
        // Software Filter
        const swFilter = document.getElementById("filter-software").value;
        
        // Verified Filter
        const verifiedOnly = document.getElementById("filter-verified").checked;

        // Sort By
        const sortBy = document.getElementById("sort-reviews").value;

        let minRating = null;
        if (checkedRatings.length > 0) {
            minRating = Math.min(...checkedRatings);
        }

        filteredReviews = allReviews.filter(r => {
            if (minRating !== null && r.rating < minRating) return false;
            if (swFilter !== "all" && r.swId.toString() !== swFilter) return false;
            if (verifiedOnly && !r.verified) return false;
            return true;
        });

        if (sortBy === "newest") {
            filteredReviews.sort((a, b) => b.date - a.date);
        } else if (sortBy === "highest") {
            filteredReviews.sort((a, b) => b.rating - a.rating);
        } else if (sortBy === "lowest") {
            filteredReviews.sort((a, b) => a.rating - b.rating);
        }

        renderOverallRatings(filteredReviews);
        renderReviewsList(filteredReviews);
    });

    // Clear Filters Logic
    document.querySelector(".btn-clear").addEventListener("click", () => {
        document.querySelectorAll('.filter-section input[type="checkbox"]').forEach(cb => cb.checked = false);
        document.getElementById("filter-software").value = "all";
        document.getElementById("sort-reviews").value = "newest";
        
        filteredReviews = [...allReviews];
        filteredReviews.sort((a, b) => b.date - a.date);
        
        renderOverallRatings(filteredReviews);
        renderReviewsList(filteredReviews);
    });

    // Initial Render
    if (filteredReviews.length > 0) {
        renderOverallRatings(filteredReviews);
        renderReviewsList(filteredReviews);
    }
});

window.likeReview = async function(id, btnElement) {
    if (btnElement.classList.contains('active')) return;
    try {
        const res = await fetch(`/api/reviews/${id}/like`, { method: 'POST' });
        const data = await res.json();
        if (data.success) {
            btnElement.querySelector('span').textContent = data.upvotes;
            btnElement.classList.add('active');
            btnElement.style.color = 'var(--primary)';
        }
    } catch (e) { console.error("Error liking review", e); }
};

window.dislikeReview = async function(id, btnElement) {
    if (btnElement.classList.contains('active')) return;
    try {
        const res = await fetch(`/api/reviews/${id}/dislike`, { method: 'POST' });
        const data = await res.json();
        if (data.success) {
            btnElement.querySelector('span').textContent = data.downvotes;
            btnElement.classList.add('active');
            btnElement.style.color = '#ef4444'; // Red color for dislike
        }
    } catch (e) { console.error("Error disliking review", e); }
};
