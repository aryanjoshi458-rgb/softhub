let catalogSoftwareData = [];
let currentPage = 1;
const itemsPerPage = 12;
let currentCategory = 'all';
let currentSort = 'popular';
let maxPrice = 10000;
let minRating = 0;

function renderCatalog() {
    const urlParams = new URLSearchParams(window.location.search);
    if(urlParams.has('category') && currentCategory === 'all' && currentPage === 1) {
        currentCategory = urlParams.get('category');
        const r = document.querySelector(`input[name="category"][value="${currentCategory}"]`);
        if(r) r.checked = true;
    }

    let filtered = catalogSoftwareData.filter(s => {
        if(currentCategory !== 'all' && s.category !== currentCategory) return false;
        if(s.price > maxPrice) return false;
        if(s.rating < minRating) return false;
        return true;
    });

    if(currentSort === 'price-low') filtered.sort((a,b) => a.price - b.price);
    else if(currentSort === 'price-high') filtered.sort((a,b) => b.price - a.price);
    else if(currentSort === 'rating') filtered.sort((a,b) => b.rating - a.rating);
    else if(currentSort === 'popular') filtered.sort((a,b) => b.reviews - a.reviews);

    const countEl = document.getElementById('results-count');
    if(countEl) {
        if(filtered.length === 0) countEl.textContent = 'Showing 0 results';
        else countEl.textContent = `Showing ${Math.min((currentPage-1)*itemsPerPage + 1, filtered.length)}-${Math.min(currentPage*itemsPerPage, filtered.length)} of ${filtered.length} results`;
    }

    const grid = document.getElementById('catalog-grid');
    if(grid) {
        grid.innerHTML = '';
        const paginated = filtered.slice((currentPage-1)*itemsPerPage, currentPage*itemsPerPage);
        
        paginated.forEach(software => {
            const starsHTML = '<i class="fa-solid fa-star"></i>'.repeat(Math.floor(software.rating));
            
            const { hasIcon, iconHtml } = window.getSoftwareIconHtml ? window.getSoftwareIconHtml(software) : { hasIcon: false, iconHtml: `<div style="background:${software.iconColor}; width:100%; height:100%; display:flex; align-items:center; justify-content:center; color:white; font-weight:bold; font-size:22px;">${software.iconText}</div>` };

            grid.innerHTML += `
                <div class="card" style="cursor:pointer;" onclick="window.location.href='/product?id=${software.id}'">
                    <div class="card-header" style="display:flex; gap:15px; margin-bottom:15px; align-items:center;">
                        <div class="card-icon" style="width:48px; height:48px; border-radius:12px; display:flex; align-items:center; justify-content:center; overflow:hidden; flex-shrink:0; background: ${hasIcon ? 'transparent' : software.iconColor};">
                            ${iconHtml}
                        </div>
                        <div class="card-title">
                            <h3 style="font-size:16px; font-weight:700; color:var(--navy); margin-bottom:4px;">${software.name}</h3>
                            <p style="font-size:12px; color:var(--text-muted); margin:0;">${software.category}</p>
                        </div>
                    </div>
                    <p style="font-size:13px; color:var(--text); line-height:1.5; margin-bottom:15px;">${software.description.substring(0,60)}...</p>
                    <div class="rating" style="margin-bottom:15px; font-size:12px; display:flex; align-items:center; gap:5px;">
                        <span style="color:#fbbf24;">${starsHTML}</span>
                        <span style="color:var(--text-muted);">${software.rating} (${software.reviews})</span>
                    </div>
                    <div class="price-row" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;">
                        <div>
                            <span style="font-size:20px; font-weight:700; color:var(--navy);">₹${software.price}</span>
                            <span style="font-size:12px; color:var(--text-muted); text-decoration:line-through; margin-left:5px;">₹${software.originalPrice}</span>
                        </div>
                    </div>
                    <div style="display:flex; gap:10px;">
                        <button class="btn-buy" style="flex:1; padding:10px 0; font-size:14px;" onclick="event.stopPropagation(); buyNow(${software.id})">Buy Now</button>
                        <button style="width:40px; height:40px; border-radius:6px; border:1px solid var(--border); background:var(--white); color:var(--text); cursor:pointer; transition:0.3s;" onclick="event.stopPropagation(); addToCart(${software.id})">
                            <i class="fa-solid fa-cart-plus"></i>
                        </button>
                    </div>
                </div>
            `;
        });
    }

    renderPagination(filtered.length);
}

function renderPagination(totalItems) {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const pagination = document.getElementById('pagination');
    if(!pagination) return;
    pagination.innerHTML = '';
    
    if(totalPages <= 1) return;

    if(currentPage > 1) {
        pagination.innerHTML += `<a href="#" class="page-btn" onclick="currentPage--; renderCatalog(); return false;"><i class="fa-solid fa-angle-left"></i></a>`;
    }

    for(let i=1; i<=totalPages; i++) {
        pagination.innerHTML += `<a href="#" class="page-btn ${i === currentPage ? 'active' : ''}" onclick="currentPage=${i}; renderCatalog(); return false;">${i}</a>`;
    }

    if(currentPage < totalPages) {
        pagination.innerHTML += `<a href="#" class="page-btn" onclick="currentPage++; renderCatalog(); return false;"><i class="fa-solid fa-angle-right"></i></a>`;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // Fetch data first
    fetch('/api/software')
        .then(res => res.json())
        .then(data => {
            catalogSoftwareData = data;
            renderCatalog();
        })
        .catch(err => console.error('Error fetching catalog data:', err));

    document.querySelectorAll('input[name="category"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            currentCategory = e.target.value;
            currentPage = 1;
            renderCatalog();
        });
    });

    const priceSlider = document.getElementById('price-slider');
    const priceDisplay = document.getElementById('price-display');
    if(priceSlider) {
        priceSlider.addEventListener('input', (e) => {
            maxPrice = parseInt(e.target.value);
            priceDisplay.textContent = `₹${maxPrice.toLocaleString()}+`;
            currentPage = 1;
            renderCatalog();
        });
    }

    document.querySelectorAll('input[name="rating"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            minRating = parseInt(e.target.value);
            currentPage = 1;
            renderCatalog();
        });
    });

    const sortSelect = document.getElementById('sort-select');
    if(sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            currentSort = e.target.value;
            currentPage = 1;
            renderCatalog();
        });
    }
});

// addToCart is now handled by home.js
function buyNow(id) {
    addToCart(id);
    if(window.proceedToCheckout) {
        window.proceedToCheckout();
    } else {
        window.location.href = '/payment';
    }
}
