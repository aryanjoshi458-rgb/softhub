document.addEventListener("DOMContentLoaded", () => {

    // ─── PROMO DATA (localStorage persisted) ───
    const STORAGE_KEY = 'softhub_promoList';

    const DEFAULT_PROMOS = [
        { code: "NEWUSER20",  discount: "20%",   status: "Active",   expiry: "31 Dec, 2026" },
        { code: "SUMMER10",   discount: "10%",   status: "Active",   expiry: "30 Sep, 2026" },
        { code: "FESTIVAL50", discount: "50%",   status: "Inactive", expiry: "01 Jan, 2026" },
        { code: "FLAT500",    discount: "₹500",  status: "Active",   expiry: "15 Aug, 2026" }
    ];

    function getPromoList() {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) return JSON.parse(stored);
        } catch(e) {}
        return null;
    }

    function savePromoList(list) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        } catch(e) {}
    }

    // Initialize list (load from storage or use defaults on first visit)
    let promoList = getPromoList();
    if (!promoList) {
        promoList = DEFAULT_PROMOS.slice();
        savePromoList(promoList);
    }

    // ─── TABLE RENDER ───
    const tbody = document.getElementById("promoTableBody");

    function renderTable() {
        if (!tbody) return;
        tbody.innerHTML = '';

        if (promoList.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;padding:40px;color:var(--admin-text-light);">No promo codes found. Create one!</td></tr>`;
            return;
        }

        promoList.forEach((p, index) => {
            const statusClass = p.status === "Active" ? "completed" : "cancelled";
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><span class="promo-code-badge">${p.code}</span></td>
                <td><strong>${p.discount}</strong></td>
                <td><span class="status-badge ${statusClass}">${p.status}</span></td>
                <td>${p.expiry || '—'}</td>
                <td>
                    <div class="action-btns">
                        <button class="btn-icon btn-delete" data-index="${index}" title="Delete"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });

        // Delete handlers
        tbody.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.getAttribute('data-index'));
                promoList.splice(idx, 1);
                savePromoList(promoList);
                renderTable();
                showToast('Promo code deleted.', 'error');
            });
        });
    }

    // ─── MODAL LOGIC ───
    const modal     = document.getElementById("promoModal");
    const addBtn    = document.getElementById("addPromoBtn");
    const closeBtn  = document.getElementById("closePromoModal");
    const cancelBtn = document.getElementById("cancelPromoBtn");
    const form      = document.getElementById("promoForm");

    function openModal() {
        if (!modal) return;
        form && form.reset();
        modal.classList.add("active");
    }

    function closeModal() {
        if (!modal) return;
        modal.classList.remove("active");
        form && form.reset();
    }

    if (addBtn)    addBtn.addEventListener("click", openModal);
    if (closeBtn)  closeBtn.addEventListener("click", closeModal);
    if (cancelBtn) cancelBtn.addEventListener("click", closeModal);

    // Close on overlay click
    if (modal) {
        modal.addEventListener("click", (e) => {
            if (e.target === modal) closeModal();
        });
    }

    // ─── FORM SUBMIT ───
    if (form) {
        form.addEventListener("submit", (e) => {
            e.preventDefault();

            const codeEl     = document.getElementById("pCode");
            const discountEl = document.getElementById("pDiscount");
            const expiryEl   = document.getElementById("pExpiry");
            const statusEl   = document.getElementById("pStatus");

            const code     = (codeEl?.value || '').toUpperCase().trim();
            const discount = (discountEl?.value || '').trim() + '%';
            const status   = statusEl?.value || 'Active';
            let expiry     = (expiryEl?.value || '').trim();

            // Validate required fields
            if (!code || !discountEl?.value) {
                showToast('Please fill in all required fields.', 'error');
                return;
            }

            // Format the date
            if (expiry) {
                const d = new Date(expiry);
                if (!isNaN(d.getTime())) {
                    expiry = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
                }
            }

            const newPromo = { code, discount, status, expiry };
            promoList.unshift(newPromo);
            savePromoList(promoList);
            renderTable();
            closeModal();
            showToast(`Promo Code '${code}' created successfully!`, 'success');
        });
    }

    // ─── INITIAL RENDER ───
    renderTable();
});
