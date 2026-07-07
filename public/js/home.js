let cart = JSON.parse(localStorage.getItem("cart")) || [];
let allSoftwareData = [];

document.addEventListener("DOMContentLoaded", () => {
    // 1. Fetch software data
    fetch("/api/software")
        .then(res => res.json())
        .then(data => {
            allSoftwareData = data;
            renderSoftwareGrid();
            renderProductPage();
            updateCategoryCounts();
        })
        .catch(err => console.error("Error fetching software:", err));

    // 2. Cart Sidebar Logic
    initCartSidebar();

    // 3. Render Cart UI
    renderCartUI();

    // 4. Update Navbar Authentication UI
    updateNavbarAuth();

    // 5. Render specific pages
    renderOrdersPage();
    renderDownloadsPage();
    renderLicensesPage();
    renderAddressesPage();
    renderPaymentMethodsPage();
    renderAccountSettingsPage();
    renderSupportTicketsPage();

    // 6. Connect generic buttons
    const loginBtn = document.querySelector(".btn-login");
    const loginModalOverlay = document.getElementById("loginModalOverlay");
    const closeLoginModal = document.getElementById("closeLoginModal");
    const loginForm = document.getElementById("loginForm");

    if (loginBtn && loginModalOverlay && closeLoginModal) {
        loginBtn.addEventListener("click", (e) => {
            if (!loginBtn.getAttribute("href")) e.preventDefault();
            loginModalOverlay.classList.add("active");
        });

        closeLoginModal.addEventListener("click", () => {
            loginModalOverlay.classList.remove("active");
        });

        loginModalOverlay.addEventListener("click", (e) => {
            if (e.target === loginModalOverlay) {
                loginModalOverlay.classList.remove("active");
            }
        });
    }

    const userForm = document.getElementById("userForm");
    const adminForm = document.getElementById("adminForm");
    const loginTabs = document.querySelectorAll(".login-tab");
    const loginTitle = document.getElementById("loginTitle");
    const loginSubtitle = document.getElementById("loginSubtitle");

    // Dynamic CSS injection for shake modal animation
    if (!document.getElementById("modal-shake-styles")) {
        const style = document.createElement("style");
        style.id = "modal-shake-styles";
        style.textContent = `
            @keyframes modalShake {
                0%, 100% { transform: translateY(0) translateX(0); }
                10%, 30%, 50%, 70%, 90% { transform: translateY(0) translateX(-6px); }
                20%, 40%, 60%, 80% { transform: translateY(0) translateX(6px); }
            }
            .shake-modal {
                animation: modalShake 0.4s ease-in-out !important;
            }
        `;
        document.head.appendChild(style);
    }

    // Dynamic injection of login error messages
    if (adminForm) {
        let adminError = document.getElementById("admin-login-error");
        if (!adminError) {
            adminError = document.createElement("div");
            adminError.id = "admin-login-error";
            adminError.className = "login-error-msg";
            adminError.style.cssText = "display: none; background: #fef2f2; color: #ef4444; border: 1px solid #fee2e2; padding: 10px 12px; border-radius: 8px; font-size: 13px; font-weight: 500; margin-top: 15px; margin-bottom: 5px; align-items: center; gap: 8px; width: 100%; box-sizing: border-box;";
            adminError.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i><span>Invalid Username or Password. Please try again.</span>`;
            const submitBtn = adminForm.querySelector("button[type='submit']");
            adminForm.insertBefore(adminError, submitBtn);
        }

        // Hide warning on input change
        const adminInputs = adminForm.querySelectorAll("input");
        adminInputs.forEach(input => {
            input.addEventListener("input", () => {
                const err = document.getElementById("admin-login-error");
                if (err) err.style.display = "none";
            });
        });
    }

    if (userForm) {
        let userError = document.getElementById("user-login-error");
        if (!userError) {
            userError = document.createElement("div");
            userError.id = "user-login-error";
            userError.className = "login-error-msg";
            userError.style.cssText = "display: none; background: #fef2f2; color: #ef4444; border: 1px solid #fee2e2; padding: 10px 12px; border-radius: 8px; font-size: 13px; font-weight: 500; margin-top: 15px; margin-bottom: 5px; align-items: center; gap: 8px; width: 100%; box-sizing: border-box;";
            userError.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i><span>Please enter exactly 10 digits.</span>`;
            const submitBtn = userForm.querySelector("button[type='submit']");
            userForm.insertBefore(userError, submitBtn);
        }

        // Hide warning on input change
        const userInputs = userForm.querySelectorAll("input");
        userInputs.forEach(input => {
            input.addEventListener("input", () => {
                const err = document.getElementById("user-login-error");
                if (err) err.style.display = "none";
            });
        });
    }

    if (loginTabs.length > 0) {
        loginTabs.forEach(tab => {
            tab.addEventListener("click", () => {
                loginTabs.forEach(t => t.classList.remove("active"));
                tab.classList.add("active");

                // Clear error messages on tab switch
                const adminError = document.getElementById("admin-login-error");
                const userError = document.getElementById("user-login-error");
                if (adminError) adminError.style.display = "none";
                if (userError) userError.style.display = "none";

                const target = tab.getAttribute("data-target");
                if (target === "userForm") {
                    userForm.style.display = "";
                    adminForm.style.display = "";
                    userForm.classList.add("active-form");
                    userForm.classList.remove("hidden-form");
                    adminForm.classList.remove("active-form");
                    adminForm.classList.add("hidden-form");
                    loginTitle.textContent = "Welcome to Soft-Hub";
                    loginSubtitle.textContent = "Enter mobile number to continue";
                } else {
                    userForm.style.display = "";
                    adminForm.style.display = "";
                    userForm.classList.remove("active-form");
                    userForm.classList.add("hidden-form");
                    adminForm.classList.add("active-form");
                    adminForm.classList.remove("hidden-form");
                    loginTitle.textContent = "Admin Portal";
                    loginSubtitle.textContent = "Enter your credentials to login";
                }
            });
        });
    }

    // Generic floating label logic
    const floatingInputs = document.querySelectorAll(".mobile-input-new, .custom-input");
    floatingInputs.forEach(input => {
        const group = input.closest(".floating-group");
        if (group) {
            input.addEventListener('input', () => {
                if (input.value.trim() !== '') {
                    group.classList.add('has-value');
                } else {
                    group.classList.remove('has-value');
                }
            });
        }
    });

    if (userForm) {
        const phoneInput = document.querySelector("#mobileNumber");
        let iti;
        if (window.intlTelInput && phoneInput) {
            iti = window.intlTelInput(phoneInput, {
                initialCountry: "in",
                separateDialCode: true,
                utilsScript: "https://cdnjs.cloudflare.com/ajax/libs/intl-tel-input/17.0.8/js/utils.js",
            });
        }

        userForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const number = phoneInput.value;
            const userError = document.getElementById("user-login-error");

            if (number.length === 10) {
                if (userError) userError.style.display = "none";
                const fullNumber = iti ? iti.getNumber() : number;

                // Simulate OTP Verification
                const otp = prompt(`OTP sent to ${fullNumber}\n\nPlease enter the 4-digit OTP to verify:`, "1234");

                if (otp) {
                    showToast("Verification successful!", "success");
                    sessionStorage.setItem('userMobile', fullNumber);
                    
                    // Register user in backend
                    fetch('/api/users', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ mobile: fullNumber })
                    }).catch(console.error);

                    updateNavbarAuth();
                    loginModalOverlay.classList.remove("active");

                    // Check if we came from checkout
                    if (localStorage.getItem('checkoutPending') === 'true') {
                        localStorage.removeItem('checkoutPending'); // Clear the flag
                        window.location.href = "/payment";
                    } else if (window.location.pathname === '/orders' || window.location.pathname === '/downloads' || window.location.pathname === '/licenses' || window.location.pathname === '/addresses' || window.location.pathname === '/payment-methods' || window.location.pathname === '/account-settings' || window.location.pathname === '/support-tickets') {
                        window.location.reload();
                    }
                } else {
                    showToast("OTP verification cancelled.", "error");
                }
            } else {
                if (userError) {
                    userError.style.display = "flex";
                }
                showToast("Please enter exactly 10 digits.", "error");

                // Shake modal on failure
                const modal = document.querySelector(".login-modal");
                if (modal) {
                    modal.classList.remove("shake-modal");
                    void modal.offsetWidth; // trigger reflow
                    modal.classList.add("shake-modal");
                }
            }
        });
    }

    if (adminForm) {
        adminForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const adminUser = document.getElementById("adminId").value;
            const adminPass = document.getElementById("adminPassword").value;
            const adminError = document.getElementById("admin-login-error");

            if (adminUser === "admin" && adminPass === "123") {
                if (adminError) adminError.style.display = "none";
                window.location.href = "/view/admin/dashboard.html";
            } else {
                if (adminError) {
                    adminError.style.display = "flex";
                }
                showToast("Invalid Username or Password. Please try again.", "error");

                // Shake modal on failure
                const modal = document.querySelector(".login-modal");
                if (modal) {
                    modal.classList.remove("shake-modal");
                    void modal.offsetWidth; // trigger reflow
                    modal.classList.add("shake-modal");
                }
            }
        });
    }
});

function getSoftwareIconHtml(item, customStyle = "") {
    const hasIcon = item.iconUrl || (item.imageUrls && item.imageUrls.length > 0) || item.imageUrl;
    let iconHtml = '';
    const styleStr = customStyle || "width:100%; height:100%; object-fit:contain; border-radius:inherit;";
    
    if (item.iconUrl) {
        iconHtml = `<img src="${item.iconUrl}" style="${styleStr}">`;
    } else if (item.imageUrls && item.imageUrls.length > 0) {
        iconHtml = `<img src="${item.imageUrls[0]}" style="${styleStr}">`;
    } else if (item.imageUrl) {
        iconHtml = `<img src="${item.imageUrl}" style="${styleStr}">`;
    } else {
        iconHtml = item.iconText || "📦";
    }
    
    return { hasIcon, iconHtml };
}

function renderSoftwareGrid() {
    const container = document.getElementById("software-container");
    if (!container) return;

    // Parse URL params
    const urlParams = new URLSearchParams(window.location.search);
    const categoryParam = urlParams.get('category');

    let displayData = allSoftwareData;

    // Update Header and Filter
    if (categoryParam) {
        displayData = allSoftwareData.filter(item => item.category === categoryParam);

        // Find the section header h2 near the container and update it
        const headerElement = container.previousElementSibling;
        if (headerElement && headerElement.classList.contains("section-header")) {
            const h2 = headerElement.querySelector("h2");
            if (h2) h2.textContent = `${categoryParam} Software`;
        }

        // Update new dark header if it exists
        const catalogTitle = document.getElementById("catalog-title");
        if (catalogTitle) catalogTitle.textContent = `${categoryParam} Software`;

        const catalogBreadcrumb = document.getElementById("catalog-breadcrumb");
        if (catalogBreadcrumb) catalogBreadcrumb.textContent = `${categoryParam} Software`;
    }

    container.innerHTML = ""; // Clear existing

    if (displayData.length === 0) {
        container.innerHTML = `<p style="grid-column: 1/-1; text-align:center; padding: 40px; color: var(--text-muted);">No software found in this category.</p>`;
        return;
    }

    displayData.forEach(software => {
        const starsHTML = getStars(software.rating);

        const card = document.createElement('div');
        card.className = 'card';
        card.style.cursor = 'pointer';
        card.onclick = () => window.location.href = `/product?id=${software.id}`;
        
        const { hasIcon, iconHtml: iconStr } = getSoftwareIconHtml(software);

        card.innerHTML = `
            <div class="card-header">
                <div class="card-icon" style="background:${software.iconColor || '#f8fafc'}; overflow:hidden; ${hasIcon ? 'padding: 0;' : ''}">
                    ${iconStr}
                </div>
                <div class="card-title">
                    <h3>${software.name}</h3>
                    <p>${software.category}</p>
                </div>
            </div>
            
            <p class="card-desc">${software.description}</p>
            
            <div class="rating">
                <div class="stars">${starsHTML}</div>
                <span>${software.rating} (${software.reviews})</span>
            </div>

            <div class="price-box">
                <span class="current-price">₹${software.price}</span>
                <span class="old-price">₹${software.originalPrice}</span>
            </div>

            <div class="card-actions">
                <button class="btn-buy" onclick="event.stopPropagation(); buyNow(${software.id})">Buy Now</button>
                <button class="btn-cart" onclick="event.stopPropagation(); addToCart(${software.id})"><i class="fa-solid fa-cart-plus"></i></button>
            </div>
        `;
        container.appendChild(card);
    });
}

function addToCart(id) {
    const software = allSoftwareData.find(s => s.id === id);
    if (!software) return;

    // Calculate current total quantity
    let currentTotal = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    if (currentTotal >= 25) {
        showToast("You can only add up to 25 items in your cart.");
        return; // Cap cart at 25 total items
    }

    // Check if already in cart
    const existingItem = cart.find(item => item.id === id);
    if (!existingItem) {
        // Deep copy the object to avoid mutating the original data
        const itemToAdd = { ...software, quantity: 1 };
        cart.push(itemToAdd);
        localStorage.setItem("cart", JSON.stringify(cart));
    } else {
        existingItem.quantity = (existingItem.quantity || 1) + 1;
        localStorage.setItem("cart", JSON.stringify(cart));
    }
    renderCartUI();

    // Animate the cart icon instead of opening the sidebar
    const cartIcon = document.getElementById("cart-icon");
    if (cartIcon) {
        cartIcon.style.animation = 'none';
        cartIcon.offsetHeight; // trigger reflow
        cartIcon.style.animation = 'cart-bounce 0.5s ease';
    }
}

function updateCartQuantity(id, change) {
    const item = cart.find(i => i.id === id);
    if (item) {
        if (change > 0) {
            let currentTotal = cart.reduce((sum, i) => sum + (i.quantity || 1), 0);
            if (currentTotal >= 25) {
                showToast("You can only add up to 25 items in your cart.");
                return; // Cap cart at 25 total items
            }
        }

        item.quantity = (item.quantity || 1) + change;
        if (item.quantity < 1) item.quantity = 1;
        localStorage.setItem("cart", JSON.stringify(cart));
        renderCartUI();
    }
}

function buyNow(id) {
    addToCart(id);
    window.proceedToCheckout();
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    localStorage.setItem("cart", JSON.stringify(cart));
    renderCartUI();
}

function renderCartUI() {
    let totalItems = 0;
    cart.forEach(item => {
        totalItems += (item.quantity || 1);
    });

    const cartBadgeList = document.querySelectorAll(".cart-badge");
    cartBadgeList.forEach(b => {
        b.textContent = totalItems;
        b.style.display = totalItems > 0 ? 'flex' : 'none';
    });

    const cartItemsContainer = document.getElementById("cart-items-container");
    const cartTotalPrice = document.getElementById("cart-total-price");

    if (!cartItemsContainer || !cartTotalPrice) return;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `<div class="empty-cart">Your cart is empty.</div>`;
        cartTotalPrice.textContent = "₹0";
        return;
    }

    let html = "";
    let total = 0;
    cart.forEach(item => {
        const qty = item.quantity || 1;
        total += (item.price * qty);
        const { hasIcon, iconHtml: iconStr } = getSoftwareIconHtml(item);

        html += `
            <div style="display:flex; justify-content:space-between; align-items:center; padding: 15px; border: 1px solid var(--border); border-radius: 8px; margin-bottom: 10px;">
                <div style="display:flex; align-items:center; gap: 15px; flex: 1;">
                    <div style="width: 40px; height: 40px; border-radius: 8px; background:${item.iconColor || '#f8fafc'}; overflow:hidden; display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink: 0; ${hasIcon ? 'padding: 0;' : ''}">
                        ${iconStr}
                    </div>
                    <div style="flex: 1;">
                        <h4 style="font-size: 14px; margin-bottom: 4px; color: var(--navy); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 150px;">${item.name}</h4>
                        <span style="font-size: 13px; font-weight:600; color: var(--primary);">₹${item.price}</span>
                    </div>
                </div>
                <div style="display:flex; align-items:center; gap: 15px;">
                    <div style="display:flex; align-items:center; border: 1px solid var(--border); border-radius: 6px; overflow:hidden;">
                        <button onclick="updateCartQuantity(${item.id}, -1)" style="padding: 4px 8px; background: #f8fafc; border: none; cursor: pointer; color: var(--text-muted);"><i class="fa-solid fa-minus" style="font-size:10px;"></i></button>
                        <span style="padding: 0 10px; font-size: 13px; font-weight: 600; color: var(--navy);">${qty}</span>
                        <button onclick="updateCartQuantity(${item.id}, 1)" style="padding: 4px 8px; background: #f8fafc; border: none; cursor: pointer; color: var(--text-muted);"><i class="fa-solid fa-plus" style="font-size:10px;"></i></button>
                    </div>
                    <button onclick="removeFromCart(${item.id})" style="background:transparent; border:none; color:#ef4444; cursor:pointer; font-size:14px;"><i class="fa-solid fa-trash"></i></button>
                </div>
            </div>
        `;
    });

    cartItemsContainer.innerHTML = html;
    cartTotalPrice.textContent = `₹${total}`;
}

function initCartSidebar() {
    const cartIcon = document.getElementById("cart-icon");
    const cartSidebar = document.getElementById("cart-sidebar");
    const cartOverlay = document.getElementById("cart-overlay");
    const closeCartBtn = document.getElementById("close-cart");

    if (cartIcon && cartSidebar && cartOverlay && closeCartBtn) {
        cartIcon.addEventListener("click", () => {
            cartSidebar.classList.add("active");
            cartOverlay.classList.add("active");
        });

        const closeCart = () => {
            cartSidebar.classList.remove("active");
            cartOverlay.classList.remove("active");
        };

        closeCartBtn.addEventListener("click", closeCart);
        cartOverlay.addEventListener("click", closeCart);

        // Checkout button is handled by the global proceedToCheckout function
        const btnCheckout = cartSidebar.querySelector(".btn-buy");
        if (btnCheckout) {
            btnCheckout.addEventListener("click", window.proceedToCheckout);
        }

        // Handle .btn-checkout if it exists
        const btnCheckoutAlt = cartSidebar.querySelector(".btn-checkout");
        if (btnCheckoutAlt) {
            btnCheckoutAlt.addEventListener("click", window.proceedToCheckout);
        }
    }
}

window.proceedToCheckout = function () {
    if (cart.length === 0) return showToast("Your cart is empty!", "error");

    // Close the cart sidebar if it's open
    const cartSidebar = document.getElementById("cart-sidebar");
    const cartOverlay = document.getElementById("cart-overlay");
    if (cartSidebar) cartSidebar.classList.remove("active");
    if (cartOverlay) cartOverlay.classList.remove("active");

    const userMobile = sessionStorage.getItem('userMobile');

    if (userMobile) {
        // User is already logged in, redirect directly to payment page
        window.location.href = "/payment";
    } else {
        // Not logged in, prompt to login before checkout
        localStorage.setItem('checkoutPending', 'true');
        const loginModalOverlay = document.getElementById("loginModalOverlay");
        if (loginModalOverlay) {
            loginModalOverlay.classList.add("active");
        } else {
            window.location.href = "/payment";
        }
    }
};

function renderOrdersPage() {
    const dashboardContent = document.getElementById("orders-dashboard-content");
    if (!dashboardContent) return;

    const userMobile = sessionStorage.getItem('userMobile');

    // 1. Auth Guard
    if (!userMobile) {
        const sidebar = document.querySelector('.dashboard-sidebar');
        const layout = document.querySelector('.dashboard-layout');
        if (sidebar) sidebar.style.display = 'none';
        if (layout) layout.style.gridTemplateColumns = '1fr';

        dashboardContent.innerHTML = `
            <div style="background: var(--white); border: 1px solid var(--border); border-radius: 16px; padding: 60px 40px; text-align: center; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                <i class="fa-solid fa-lock" style="font-size: 56px; color: var(--border); margin-bottom: 25px;"></i>
                <h2 style="color: var(--navy); margin-bottom: 12px; font-size:24px;">Login Required</h2>
                <p style="color: var(--text-muted); margin-bottom: 30px; font-size:15px; max-width:400px; margin-left:auto; margin-right:auto;">You must be logged in to view and manage your orders. Please login with your mobile number.</p>
                <button class="btn-login" style="padding: 12px 30px; font-size: 16px; border-radius: 10px;" onclick="document.getElementById('loginModalOverlay').classList.add('active')">
                    <i class="fa-solid fa-arrow-right-to-bracket" style="margin-right:8px;"></i> Login Now
                </button>
            </div>
        `;
        return;
    }

    // 2. Fetch and Filter Orders
    const allOrders = JSON.parse(localStorage.getItem("orders")) || [];
    const myOrders = allOrders.filter(order => order.userMobile === userMobile);

    // 3. Render Dashboard Layout
    let totalOrders = myOrders.length;
    let completedOrders = myOrders.filter(o => o.status === 'Completed').length;
    let processingOrders = myOrders.filter(o => o.status === 'Processing').length;
    let cancelledOrders = myOrders.filter(o => o.status === 'Cancelled').length;
    let refundedOrders = 0; // Not tracked currently

    let html = `
        <h1>My Orders</h1>
        <p class="subtitle">Track, view and manage all your orders</p>
        
        <div class="orders-summary-cards">
            <div class="summary-card sc-all">
                <div class="sc-info"><i class="fa-solid fa-list-ul"></i> All Orders</div>
                <div class="sc-count">${totalOrders}</div>
            </div>
            <div class="summary-card sc-completed">
                <div class="sc-info"><i class="fa-regular fa-circle-check"></i> Completed</div>
                <div class="sc-count">${completedOrders}</div>
            </div>
            <div class="summary-card sc-processing">
                <div class="sc-info"><i class="fa-regular fa-clock"></i> Processing</div>
                <div class="sc-count">${processingOrders}</div>
            </div>
            <div class="summary-card sc-cancelled">
                <div class="sc-info"><i class="fa-regular fa-circle-xmark"></i> Cancelled</div>
                <div class="sc-count">${cancelledOrders}</div>
            </div>
            <div class="summary-card sc-refunded">
                <div class="sc-info"><i class="fa-solid fa-code-compare"></i> Refunded</div>
                <div class="sc-count">${refundedOrders}</div>
            </div>
        </div>
    `;

    if (totalOrders === 0) {
        html += `
            <div style="background: var(--white); border: 1px solid var(--border); border-radius: 16px; padding: 60px 40px; text-align: center;">
                <i class="fa-solid fa-box-open" style="font-size: 56px; color: var(--border); margin-bottom: 20px;"></i>
                <h3 style="color: var(--navy); margin-bottom: 10px; font-size:20px;">No Orders Yet</h3>
                <p style="color: var(--text-muted); margin-bottom: 25px;">Looks like you haven't purchased any software yet.</p>
                <a href="/all-software" class="btn-buy" style="text-decoration: none; display: inline-block; padding: 10px 25px; border-radius:8px;">Browse Software</a>
            </div>
        `;
    } else {
        // Table Header
        html += `
            <div class="orders-table-wrapper">
                <table class="orders-table">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Date</th>
                            <th>Items</th>
                            <th>Amount</th>
                            <th>Status</th>
                            <th>Payment Method</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        // Table Rows
        // Reverse array to show newest first
        [...myOrders].reverse().forEach(order => {
            const statusClass = order.status ? order.status.toLowerCase() : 'completed';
            const statusIcon = statusClass === 'completed' ? 'circle' : (statusClass === 'processing' ? 'circle' : 'circle');

            const { hasIcon, iconHtml: iconStr } = getSoftwareIconHtml(order);

            html += `
                <tr>
                    <td>
                        <span class="ot-id">${order.orderId || '#SH-ORD-1000'}</span>
                        <a href="#" class="ot-view-link">View Details</a>
                    </td>
                    <td>
                        <span class="ot-date-main">${order.orderDate || 'Today'}</span>
                        <span class="ot-date-sub">${order.orderTime || ''}</span>
                    </td>
                    <td>
                        <div class="ot-item-cell">
                            <div class="ot-item-icon" style="background:${order.iconColor || '#f8fafc'}; overflow:hidden; display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink: 0; ${hasIcon ? 'padding: 0;' : ''}">
                                ${iconStr}
                            </div>
                            <div>
                                <span class="ot-item-name">${order.name}</span>
                                <span class="ot-item-count">${order.itemCount || 1} Item</span>
                            </div>
                        </div>
                    </td>
                    <td>
                        <span class="ot-amount">₹${order.amount || order.price}</span>
                    </td>
                    <td>
                        <span class="ot-status ${statusClass}"><i class="fa-solid fa-${statusIcon}"></i> ${order.status || 'Completed'}</span>
                    </td>
                    <td>
                        <div class="ot-payment">
                            <div class="ot-payment-icon">${order.paymentIcon || '<i class="fa-brands fa-cc-mastercard"></i>'}</div>
                            ${order.paymentMethod || 'Credit Card'}
                        </div>
                    </td>
                    <td>
                        <div class="ot-actions">
                            <button class="btn-view-order">View Order</button>
                            <button class="btn-more-actions"><i class="fa-solid fa-ellipsis-vertical"></i></button>
                        </div>
                    </td>
                </tr>
            `;
        });

        // Table Footer & Pagination
        html += `
                    </tbody>
                </table>
            </div>
            
            <div class="orders-pagination">
                <div class="op-info">Showing 1 to ${totalOrders} of ${totalOrders} orders</div>
                <div class="op-controls">
                    <button class="op-btn"><i class="fa-solid fa-angle-left"></i></button>
                    <button class="op-btn active">1</button>
                    <button class="op-btn">2</button>
                    <button class="op-btn"><i class="fa-solid fa-angle-right"></i></button>
                </div>
            </div>
        `;
    }

    dashboardContent.innerHTML = html;
}

function renderDownloadsPage() {
    const dashboardContent = document.getElementById("downloads-dashboard-content");
    if (!dashboardContent) return;

    const userMobile = sessionStorage.getItem('userMobile');
    if (!userMobile) {
        const sidebar = document.querySelector('.dashboard-sidebar');
        const layout = document.querySelector('.dashboard-layout');
        if (sidebar) sidebar.style.display = 'none';
        if (layout) layout.style.gridTemplateColumns = '1fr';

        dashboardContent.innerHTML = `
            <div style="background: var(--white); border: 1px solid var(--border); border-radius: 16px; padding: 60px 40px; text-align: center; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                <i class="fa-solid fa-lock" style="font-size: 56px; color: var(--border); margin-bottom: 25px;"></i>
                <h2 style="color: var(--navy); margin-bottom: 12px; font-size:24px;">Login Required</h2>
                <p style="color: var(--text-muted); margin-bottom: 30px; font-size:15px; max-width:400px; margin-left:auto; margin-right:auto;">You must be logged in to view your downloads. Please login with your mobile number.</p>
                <button class="btn-login" style="padding: 12px 30px; font-size: 16px; border-radius: 10px;" onclick="document.getElementById('loginModalOverlay').classList.add('active')">
                    <i class="fa-solid fa-arrow-right-to-bracket" style="margin-right:8px;"></i> Login Now
                </button>
            </div>
        `;
        return;
    }

    const allOrdersStr = localStorage.getItem('orders');
    const allOrders = allOrdersStr ? JSON.parse(allOrdersStr) : [];
    const myOrders = allOrders.filter(order => order.userMobile === userMobile);

    let activeLicenses = myOrders.filter(o => o.status === 'Completed').length;
    let expiredLicenses = myOrders.filter(o => o.status !== 'Completed').length;
    let totalDownloads = myOrders.length;

    let html = `
        <div class="dl-header-container">
            <div class="dl-title-section">
                <h1>My Downloads</h1>
                <p>Download and manage all the software you've purchased</p>
            </div>
        </div>

        <div class="dl-summary-cards">
            <div class="dl-card">
                <div class="dl-card-icon blue"><i class="fa-solid fa-file-arrow-down"></i></div>
                <div class="dl-card-info">
                    <h4>Total Downloads</h4>
                    <div class="dl-count">${totalDownloads}</div>
                </div>
            </div>
            <div class="dl-card">
                <div class="dl-card-icon green"><i class="fa-solid fa-circle-check"></i></div>
                <div class="dl-card-info">
                    <h4>Active Licenses</h4>
                    <div class="dl-count">${activeLicenses}</div>
                </div>
            </div>
            <div class="dl-card">
                <div class="dl-card-icon orange"><i class="fa-solid fa-shield-halved"></i></div>
                <div class="dl-card-info">
                    <h4>Expired Licenses</h4>
                    <div class="dl-count">${expiredLicenses}</div>
                </div>
            </div>
            <div class="dl-card">
                <div class="dl-card-icon purple"><i class="fa-solid fa-cloud-arrow-down"></i></div>
                <div class="dl-card-info">
                    <h4>Available Updates</h4>
                    <div class="dl-count">0</div>
                </div>
            </div>
        </div>

        <div class="dl-table-container">
            <div class="dl-controls" style="padding: 20px 20px 0;">
                <div class="dl-tabs">
                    <button class="dl-tab active">All Downloads</button>
                    <button class="dl-tab">Active (${activeLicenses})</button>
                    <button class="dl-tab">Expired (${expiredLicenses})</button>
                    <button class="dl-tab">Updates (0)</button>
                </div>
                <div class="dl-search">
                    <i class="fa-solid fa-magnifying-glass"></i>
                    <input type="text" placeholder="Search your downloads...">
                </div>
            </div>
            <table class="dl-table">
                <thead>
                    <tr>
                        <th>Software</th>
                        <th>License Key</th>
                        <th>Version</th>
                        <th>Downloaded On</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
    `;

    if (myOrders.length === 0) {
        html += `
            <tr class="no-data-row">
                <td colspan="6" style="text-align:center; padding:40px; color:var(--text-muted);">
                    <i class="fa-solid fa-box-open" style="font-size:32px; margin-bottom:15px; opacity:0.5;"></i>
                    <p>No downloads available yet. Purchase some software to see it here.</p>
                </td>
            </tr>
        `;
    } else {
        [...myOrders].reverse().forEach(item => {
            const { hasIcon, iconHtml: iconStr } = getSoftwareIconHtml(item);
            
            const licenseKey = item.licenseKey || "XXXXX-XXXXX-XXXXX-XX21";
            const version = item.version || "1.0.0";
            const statusClass = item.status === 'Completed' ? 'active' : 'expired';
            const statusText = item.status === 'Completed' ? 'Active' : 'Expired';
            const btnStyle = item.status === 'Completed' ? '' : 'color:var(--text-muted); border-color:var(--border); cursor:not-allowed;';
            const disabledAttr = item.status === 'Completed' ? '' : 'disabled';
            
            html += `
                <tr>
                    <td>
                        <div class="dl-software-col">
                            <div class="dl-sw-icon" style="background:transparent; padding:0; overflow:hidden;">
                                ${iconStr}
                            </div>
                            <div class="dl-sw-info">
                                <h4>${item.name || 'Software Item'}</h4>
                                <p>${item.category || 'Software Category'}</p>
                            </div>
                        </div>
                    </td>
                    <td class="dl-key-col">
                        ${licenseKey} <i class="fa-regular fa-copy" style="cursor:pointer;" title="Copy Key" onclick="copyLicenseKey('${licenseKey}')"></i>
                    </td>
                    <td>${version}</td>
                    <td class="dl-date-col">
                        ${item.orderDate || '10 May 2024'}
                        <span>${item.orderTime || '12:00 PM'}</span>
                    </td>
                    <td><span class="dl-badge ${statusClass}">${statusText}</span></td>
                    <td>
                        <div class="dl-actions">
                            <button class="dl-btn-download" style="${btnStyle}" ${disabledAttr}><i class="fa-solid fa-download"></i> Download</button>
                            <button class="dl-btn-dropdown" style="${btnStyle}" ${disabledAttr}><i class="fa-solid fa-chevron-down"></i></button>
                        </div>
                    </td>
                </tr>
            `;
        });
    }

    html += `
                </tbody>
            </table>
            <div class="dl-footer">
                <p>Showing 1 to ${myOrders.length} of ${myOrders.length} downloads</p>
                <div class="op-controls">
                    <button class="op-btn" disabled><i class="fa-solid fa-angle-left"></i></button>
                    <button class="op-btn active">1</button>
                    <button class="op-btn" disabled><i class="fa-solid fa-angle-right"></i></button>
                </div>
            </div>
        </div>
    `;

    dashboardContent.innerHTML = html;

    // --- Dynamic Filtering Logic for Tabs & Search ---
    const dlTabs = dashboardContent.querySelector('.dl-tabs');
    const dlSearchInput = dashboardContent.querySelector('.dl-search input');
    
    let activeFilter = 'all';
    let searchQuery = '';

    if (dlTabs) {
        const tabButtons = dlTabs.querySelectorAll('.dl-tab');
        tabButtons.forEach((btn, index) => {
            const tabs = ['all', 'active', 'expired', 'updates'];
            btn.setAttribute('data-tab', tabs[index]);
            
            btn.addEventListener('click', () => {
                tabButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                activeFilter = tabs[index];
                applyFilters();
            });
        });
    }

    if (dlSearchInput) {
        dlSearchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value.toLowerCase().trim();
            applyFilters();
        });
    }

    function applyFilters() {
        const tbody = dashboardContent.querySelector('.dl-table tbody');
        if (!tbody) return;

        const rows = tbody.querySelectorAll('tr:not(.no-data-row)');
        let visibleCount = 0;

        rows.forEach(row => {
            const badge = row.querySelector('.dl-badge');
            const softwareName = row.querySelector('.dl-sw-info h4').textContent.toLowerCase();
            const softwareCategory = row.querySelector('.dl-sw-info p').textContent.toLowerCase();
            const licenseKey = row.querySelector('.dl-key-col').textContent.toLowerCase();

            let matchesTab = false;
            if (activeFilter === 'all') {
                matchesTab = true;
            } else if (activeFilter === 'active') {
                matchesTab = badge && badge.classList.contains('active');
            } else if (activeFilter === 'expired') {
                matchesTab = badge && badge.classList.contains('expired');
            } else if (activeFilter === 'updates') {
                matchesTab = false; // 0 updates available
            }

            let matchesSearch = false;
            if (searchQuery === '') {
                matchesSearch = true;
            } else {
                matchesSearch = softwareName.includes(searchQuery) || 
                                softwareCategory.includes(searchQuery) || 
                                licenseKey.includes(searchQuery);
            }

            if (matchesTab && matchesSearch) {
                row.style.display = '';
                visibleCount++;
            } else {
                row.style.display = 'none';
            }
        });

        // Handle empty state row
        let emptyRow = tbody.querySelector('.no-data-row');
        if (visibleCount === 0) {
            if (!emptyRow) {
                emptyRow = document.createElement('tr');
                emptyRow.className = 'no-data-row';
                tbody.appendChild(emptyRow);
            }
            
            let message = "No downloads available yet.";
            if (searchQuery !== '') {
                message = `No downloads found matching "${searchQuery}".`;
            } else if (activeFilter === 'active') {
                message = "No active downloads.";
            } else if (activeFilter === 'expired') {
                message = "No expired downloads.";
            } else if (activeFilter === 'updates') {
                message = "No updates available.";
            }
            
            emptyRow.innerHTML = `
                <td colspan="6" style="text-align:center; padding:40px; color:var(--text-muted);">
                    <i class="fa-solid fa-box-open" style="font-size:32px; margin-bottom:15px; opacity:0.5;"></i>
                    <p>${message}</p>
                </td>
            `;
            emptyRow.style.display = '';
        } else {
            if (emptyRow) {
                emptyRow.style.display = 'none';
            }
        }

        // Update footer text
        const footerText = dashboardContent.querySelector('.dl-footer p');
        if (footerText) {
            const startText = visibleCount > 0 ? '1' : '0';
            footerText.textContent = `Showing ${startText} to ${visibleCount} of ${rows.length} downloads`;
        }
    }
}

function getStars(rating) {
    let stars = "";
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
        stars += '<i class="fa-solid fa-star"></i>';
    }
    if (hasHalfStar) {
        stars += '<i class="fa-solid fa-star-half-stroke"></i>';
    }

    // Fill the rest with empty stars if needed (out of 5)
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
        stars += '<i class="fa-regular fa-star"></i>';
    }

    return stars;
}

function renderProductPage() {
    const wrapper = document.getElementById("product-details-wrapper");
    if (!wrapper) return;

    const urlParams = new URLSearchParams(window.location.search);
    const idParam = parseInt(urlParams.get('id'), 10);

    if (!idParam) {
        wrapper.innerHTML = `<p style="padding: 40px; text-align: center; color: var(--text-muted); width:100%;">No product specified.</p>`;
        return;
    }

    const software = allSoftwareData.find(s => s.id === idParam);
    if (!software) {
        wrapper.innerHTML = `<p style="padding: 40px; text-align: center; color: var(--text-muted); width:100%;">Product not found.</p>`;
        return;
    }

    // Update Header
    const title = document.getElementById("product-header-title");
    const category = document.getElementById("product-header-category");
    const breadcrumb = document.getElementById("product-breadcrumb");

    if (title) title.textContent = software.name;
    if (category) category.textContent = software.category;
    if (breadcrumb) breadcrumb.innerHTML = `<a href="/all-software?category=${software.category}">${software.category}</a><span>&gt;</span>${software.name}`;

    const starsHTML = getStars(software.rating);

    wrapper.innerHTML = `
        <div class="product-advanced-layout">
            <!-- Main Content Area (Left + Middle) -->
            <div class="product-main-content">
                
                <!-- Top Row: Gallery + Info -->
                <div class="product-top-row">
                    <!-- Gallery -->
                    <div>
                        <div class="product-gallery-main" style="background:${software.iconColor || '#f8fafc'}; overflow:hidden;">
                            ${software.imageUrls && software.imageUrls.length > 0
            ? `<img src="${software.imageUrls[0]}" style="width:100%; height:100%; object-fit:contain;" id="main-product-img">`
            : (software.iconUrl
                ? `<img src="${software.iconUrl}" style="width:100%; height:100%; object-fit:contain;">`
                : (software.imageUrl ? `<img src="${software.imageUrl}" style="width:100%; height:100%; object-fit:contain;">` : software.iconText))}
                        </div>
                        <div class="product-thumbnails">
                            ${(software.imageUrls && software.imageUrls.length > 0)
            ? software.imageUrls.map((url, i) => `
                                    <div class="product-thumb ${i === 0 ? 'active' : ''}" style="overflow:hidden;" onclick="document.getElementById('main-product-img').src='${url}'; document.querySelectorAll('.product-thumb').forEach(t=>t.classList.remove('active')); this.classList.add('active');">
                                        <img src="${url}" style="width:100%; height:100%; object-fit:contain;">
                                    </div>
                                `).join('')
            : `
                                    <div class="product-thumb active" style="background:${software.iconColor || '#f8fafc'}; overflow:hidden;">
                                        ${software.iconUrl
                ? `<img src="${software.iconUrl}" style="width:100%; height:100%; object-fit:contain;">`
                : (software.imageUrl ? `<img src="${software.imageUrl}" style="width:100%; height:100%; object-fit:contain;">` : software.iconText)}
                                    </div>
                                `}
                        </div>
                    </div>
                    
                    <!-- Info -->
                    <div>
                        <span class="badge-best-seller">${software.badge}</span>
                        <h2 style="font-size:28px; color:var(--navy); margin-bottom:10px;">${software.name}</h2>
                        <div class="rating" style="margin-bottom:15px; font-size:14px;">
                            <div class="stars">${starsHTML}</div>
                            <span style="color:var(--navy); font-weight:600; margin-left:5px;">${software.rating}</span>
                            <a href="/reviews" style="color:var(--primary); text-decoration:none; margin-left:5px;">(${software.reviews} Reviews)</a>
                        </div>
                        
                        <p style="color:var(--primary); font-size:14px; font-weight:500; margin-bottom:15px;">${software.category}</p>
                        
                        <p style="color:var(--text); line-height:1.6; font-size:15px;">
                            ${software.description}
                        </p>
                        
                        <div class="product-features-inline">
                            <div class="feature-inline"><i class="fa-solid fa-shield-check" style="color:var(--primary);"></i> Official License</div>
                            <div class="feature-inline"><i class="fa-solid fa-cloud-arrow-down" style="color:var(--primary);"></i> Instant Delivery</div>
                            <div class="feature-inline"><i class="fa-solid fa-rotate" style="color:var(--primary);"></i> Lifetime Validity</div>
                        </div>
                        
                        <div class="product-meta-grid">
                            <div class="meta-item">
                                <span class="meta-label"><i class="fa-solid fa-code-branch" style="margin-right:5px;"></i> Version</span>
                                <span class="meta-value">${software.version}</span>
                            </div>
                            <div class="meta-item">
                                <span class="meta-label"><i class="fa-solid fa-key" style="margin-right:5px;"></i> License</span>
                                <span class="meta-value">${software.licenseType}</span>
                            </div>
                            <div class="meta-item">
                                <span class="meta-label"><i class="fa-solid fa-file-zipper" style="margin-right:5px;"></i> File Size</span>
                                <span class="meta-value">${software.fileSize}</span>
                            </div>
                            <div class="meta-item">
                                <span class="meta-label"><i class="fa-solid fa-globe" style="margin-right:5px;"></i> Language</span>
                                <span class="meta-value">${software.language}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Overview Section -->
                <div class="overview-box">
                    <h3 style="font-size:20px; color:var(--navy); border-bottom:1px solid var(--border); padding-bottom:15px; margin-bottom:25px;">Overview</h3>
                    <div class="overview-grid">
                        <div>
                            <p style="color:var(--text); line-height:1.6; font-size:14px; margin-bottom:15px;">
                                ${software.name} is the industry-standard software used by professionals worldwide. 
                                With advanced tools and features, you can take your work to the next level.
                            </p>
                            <ul class="overview-bullets">
                                ${software.overviewBullets.map(b => `<li><i class="fa-solid fa-circle-check"></i> <span>${b}</span></li>`).join('')}
                            </ul>
                        </div>
                        <div style="background:var(--bg-color); border-radius:12px; height:100%; min-height:200px; display:flex; align-items:center; justify-content:center; color:var(--text-muted);">
                            <div style="text-align:center;">
                                <i class="fa-solid fa-laptop-code" style="font-size:48px; margin-bottom:10px; color:var(--border);"></i>
                                <p>Software Interface Preview</p>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Reviews Summary Section -->
                <div class="overview-box" style="padding: 25px 40px;">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <h3 style="font-size:20px; color:var(--navy);">Reviews (${software.reviews})</h3>
                        <a href="/reviews" class="view-all-reviews-btn">View All Reviews</a>
                    </div>
                </div>

            </div>
            
            <!-- Right Sidebar: Buy Box & Sys Req -->
            <div style="display:flex; flex-direction:column; gap:40px;">
                <div class="product-buy-box">
                    <div style="background:#dcfce7; color:#16a34a; font-size:12px; font-weight:700; padding:4px 8px; border-radius:4px; display:inline-block; margin-bottom:10px;">
                        ${Math.round((software.originalPrice - software.price) / software.originalPrice * 100)}% OFF
                    </div>
                    <div style="color:var(--text-muted); text-decoration:line-through; font-size:16px;">₹${software.originalPrice}</div>
                    <div style="font-size:36px; color:var(--navy); font-weight:700; margin-bottom:5px;">₹${software.price}</div>
                    <div style="color:var(--text-muted); font-size:13px; margin-bottom:25px;">(Incl. of all taxes)</div>
                    
                    <button class="btn-buy" style="width:100%; padding:14px; font-size:16px; margin-bottom:12px;" onclick="buyNow(${software.id})">
                        <i class="fa-solid fa-cart-shopping" style="margin-right:8px;"></i> Buy Now
                    </button>
                    <button class="btn-login" style="width:100%; padding:14px; font-size:16px; margin-bottom:25px; background:transparent; color:var(--primary); border:2px solid var(--primary);" onclick="addToCart(${software.id})">
                        <i class="fa-solid fa-cart-plus" style="margin-right:8px;"></i> Add to Cart
                    </button>
                    <button class="btn-login" style="width:100%; padding:14px; font-size:16px; margin-bottom:25px; background:var(--bg-light); color:var(--navy); border:1px solid var(--border);" onclick="alert('Live Demo functionality will be available soon!')">
                        <i class="fa-solid fa-desktop" style="margin-right:8px;"></i> View Live Demo
                    </button>
                    <ul class="sys-req-list" style="border-top:1px solid var(--border); padding-top:20px;">
                        <li style="margin-bottom:12px;"><i class="fa-solid fa-shield-check" style="color:var(--primary); width:20px;"></i> 100% Safe & Secure Payment</li>
                        <li style="margin-bottom:12px;"><i class="fa-solid fa-download" style="color:var(--primary); width:20px;"></i> Instant Download After Purchase</li>
                        <li style="margin-bottom:12px;"><i class="fa-solid fa-rotate-left" style="color:var(--primary); width:20px;"></i> 30-Day Money Back Guarantee</li>
                        <li><i class="fa-solid fa-headset" style="color:var(--primary); width:20px;"></i> 24/7 Customer Support</li>
                    </ul>
                </div>

                <div class="sys-req-box">
                    <h3 style="font-size:18px; color:var(--navy); margin-bottom:20px;">System Requirements</h3>
                    
                    <div style="margin-bottom:20px;">
                        <h4 style="font-size:14px; color:var(--navy); margin-bottom:10px; display:flex; align-items:center; gap:8px;">
                            <i class="fa-brands fa-windows" style="color:#0078D6;"></i> Windows
                        </h4>
                        <ul class="sys-req-list">
                            ${software.sysReq.windows.map(r => `<li>${r}</li>`).join('')}
                        </ul>
                    </div>
                    
                    <div style="border-top:1px solid var(--border); padding-top:20px;">
                        <h4 style="font-size:14px; color:var(--navy); margin-bottom:10px; display:flex; align-items:center; gap:8px;">
                            <i class="fa-brands fa-apple" style="color:#555;"></i> macOS
                        </h4>
                        <ul class="sys-req-list">
                            ${software.sysReq.mac.map(r => `<li>${r}</li>`).join('')}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Populate You May Also Like
    const relatedGrid = document.getElementById("related-software-grid");
    const relatedSection = document.getElementById("related-products-section");
    if (relatedGrid && relatedSection) {
        let related = allSoftwareData.filter(s => s.category === software.category && s.id !== software.id);
        if (related.length < 4) {
            related = related.concat(allSoftwareData.filter(s => s.id !== software.id && !related.includes(s))).slice(0, 4);
        } else {
            related = related.slice(0, 4);
        }

        let rHtml = "";
        related.forEach(s => {
            const starsHTML = '<i class="fa-solid fa-star"></i>'.repeat(Math.floor(s.rating));
            rHtml += `
            <div class="card" style="cursor:pointer; background:var(--white); border-radius:12px; border:1px solid var(--border); padding:20px; box-shadow:var(--shadow-sm); transition:0.3s; display:flex; flex-direction:column;" onmouseover="this.style.transform='translateY(-3px)'; this.style.boxShadow='var(--shadow-md)'" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='var(--shadow-sm)'" onclick="window.location.href='/product?id=${s.id}'">
                <div class="card-header" style="display:flex; gap:15px; margin-bottom:15px; align-items:center;">
                    <div class="card-icon" style="background:${s.iconColor}; width:48px; height:48px; border-radius:12px; display:flex; align-items:center; justify-content:center; color:white; font-weight:bold; font-size:22px;">${s.iconText}</div>
                    <div class="card-title">
                        <h3 style="font-size:16px; font-weight:700; color:var(--navy); margin-bottom:4px;">${s.name}</h3>
                        <p style="font-size:12px; color:var(--text-muted); margin:0;">${s.category}</p>
                    </div>
                </div>
                <div class="rating" style="margin-bottom:15px; font-size:12px; display:flex; align-items:center; gap:5px;">
                    <div class="stars" style="color:#fbbf24;">${starsHTML}</div>
                    <span style="color:var(--text-muted);">${s.rating} (${s.reviews})</span>
                </div>
                <div class="price-box" style="margin-bottom:20px; font-weight:800; font-size:20px; color:var(--navy); margin-top:auto;">
                    <span class="current-price">₹${s.price}</span>
                </div>
                <div class="card-actions" style="display:flex; gap:10px;">
                    <button class="btn-buy" style="flex:1; background:var(--primary); color:white; border:none; padding:10px 0; border-radius:6px; font-weight:600; cursor:pointer;" onclick="event.stopPropagation(); window.location.href='/product?id=${s.id}'">View Details</button>
                    <button class="btn-cart" style="background:transparent; color:var(--primary); border:2px solid var(--primary); padding:8px 12px; border-radius:6px; cursor:pointer;" onclick="event.stopPropagation(); addToCart(${s.id})"><i class="fa-solid fa-cart-plus"></i></button>
                </div>
            </div>`;
        });
        relatedGrid.innerHTML = rHtml;
        relatedSection.style.display = "block";
    }

}

function updateCategoryCounts() {
    const categoryCards = document.querySelectorAll('.category-card, .cat-card-wide');

    categoryCards.forEach(card => {
        let categoryParam = "";
        let href = card.getAttribute('href');
        if (href && href.includes('category=')) {
            const urlObj = new URL(href, window.location.origin);
            categoryParam = urlObj.searchParams.get('category');
        } else {
            const titleElement = card.querySelector('h3');
            if (titleElement) categoryParam = titleElement.textContent.trim();
        }

        if (!categoryParam) return;

        let count = allSoftwareData.filter(item => {
            return item.category === categoryParam || item.category === categoryParam.replace('-', ' ');
        }).length;

        // Find .cat-count (for categories.html) or the last p tag (for home.html)
        const countElement = card.querySelector('.cat-count') || card.querySelector('p:last-of-type');

        if (countElement) {
            countElement.textContent = count + " Software";
            countElement.style.display = ""; // Always show
        }
    });
}

function updateNavbarAuth() {
    const userMobile = sessionStorage.getItem('userMobile');
    const navRight = document.querySelector('.nav-right');
    const loginBtn = document.querySelector('.btn-login');

    if (!navRight) return;

    // Check if profile wrapper already exists
    let profileWrapper = document.getElementById('navbarProfileWrapper');

    if (userMobile) {
        // User is logged in
        if (loginBtn) loginBtn.style.display = 'none';

        if (!profileWrapper) {
            profileWrapper = document.createElement('div');
            profileWrapper.id = 'navbarProfileWrapper';
            profileWrapper.className = 'profile-dropdown-wrapper';

            profileWrapper.innerHTML = `
                <div class="nav-divider"></div>
                <div class="profile-trigger" onclick="toggleProfileDropdown()">
                    <div class="profile-avatar"><i class="fa-solid fa-user"></i></div>
                    <div class="profile-info-trigger">
                        <span class="profile-name" style="font-size: 14px; font-weight: 600; color: var(--navy);">Welcome</span>
                    </div>
                    <i class="fa-solid fa-chevron-down profile-chevron"></i>
                </div>
                <div class="profile-dropdown-menu" id="profileDropdownMenu">
                    <div class="profile-header-premium">
                        <div class="php-bg"></div>
                        <div class="php-avatar"><i class="fa-solid fa-user-shield"></i></div>
                        <div class="php-details">
                            <span class="php-number">${userMobile}</span>
                            <span class="php-badge"><i class="fa-solid fa-circle-check"></i> Verified Account</span>
                        </div>
                    </div>
                    <div class="profile-links-container">
                        <a href="/orders" class="profile-link-premium">
                            <div class="pl-icon"><i class="fa-solid fa-box-open"></i></div>
                            <div class="pl-text">
                                <span class="pl-title">My Orders</span>
                                <span class="pl-desc">Track & view purchases</span>
                            </div>
                            <i class="fa-solid fa-chevron-right pl-arrow"></i>
                        </a>
                        <a href="/downloads" class="profile-link-premium">
                            <div class="pl-icon"><i class="fa-solid fa-download"></i></div>
                            <div class="pl-text">
                                <span class="pl-title">My Downloads</span>
                                <span class="pl-desc">Access your software</span>
                            </div>
                            <i class="fa-solid fa-chevron-right pl-arrow"></i>
                        </a>
                        <a href="#" class="profile-link-premium logout" onclick="logoutUser()">
                            <div class="pl-icon"><i class="fa-solid fa-power-off"></i></div>
                            <div class="pl-text">
                                <span class="pl-title">Sign Out</span>
                                <span class="pl-desc">Securely log out</span>
                            </div>
                        </a>
                    </div>
                </div>
            `;
            navRight.appendChild(profileWrapper);
        } else {
            profileWrapper.style.display = 'flex';
            const nameEl = profileWrapper.querySelector('.profile-name');
            if (nameEl) nameEl.textContent = userMobile;
            const phpNumber = profileWrapper.querySelector('.php-number');
            if (phpNumber) phpNumber.textContent = userMobile;
        }
    } else {
        // User is logged out
        if (loginBtn) loginBtn.style.display = '';
        if (profileWrapper) profileWrapper.style.display = 'none';
    }
}

function toggleProfileDropdown() {
    const menu = document.getElementById('profileDropdownMenu');
    if (menu) {
        menu.classList.toggle('active');
    }
}

// Close dropdown if clicked outside
document.addEventListener('click', (e) => {
    const wrapper = document.getElementById('navbarProfileWrapper');
    if (wrapper && !wrapper.contains(e.target)) {
        const menu = document.getElementById('profileDropdownMenu');
        if (menu) menu.classList.remove('active');
    }
});

function logoutUser() {
    sessionStorage.removeItem('userMobile');
    const menu = document.getElementById('profileDropdownMenu');
    if (menu) menu.classList.remove('active');

    updateNavbarAuth();

    // Check if on a protected page
    if (window.location.pathname === '/payment' || window.location.pathname === '/orders' || window.location.pathname === '/downloads' || window.location.pathname === '/licenses' || window.location.pathname === '/addresses' || window.location.pathname === '/payment-methods' || window.location.pathname === '/account-settings' || window.location.pathname === '/support-tickets') {
        window.location.href = '/';
    } else {
        showToast("Logged out successfully.", "success");
    }
}

function copyLicenseKey(key) {
    navigator.clipboard.writeText(key).then(() => {
        showToast("License key copied to clipboard!");
    }).catch(err => {
        console.error('Could not copy text: ', err);
    });
}


function renderLicensesPage() {
    const dashboardContent = document.getElementById("licenses-dashboard-content");
    if (!dashboardContent) return;

    const userMobile = sessionStorage.getItem('userMobile');
    if (!userMobile) {
        dashboardContent.innerHTML = `
            <div style="background: var(--white); border: 1px solid var(--border); border-radius: 16px; padding: 60px 40px; text-align: center;">
                <i class="fa-solid fa-lock" style="font-size: 56px; color: var(--border); margin-bottom: 25px;"></i>
                <h2 style="color: var(--navy); margin-bottom: 12px; font-size:24px;">Login Required</h2>
                <p style="color: var(--text-muted); margin-bottom: 30px; font-size:15px; max-width:400px; margin-left:auto; margin-right:auto;">You must be logged in to view your licenses. Please login with your mobile number.</p>
                <button class="btn-login" style="padding: 12px 30px; font-size: 16px; border-radius: 10px;" onclick="document.getElementById('loginModalOverlay').classList.add('active')">
                    <i class="fa-solid fa-arrow-right-to-bracket" style="margin-right:8px;"></i> Login Now
                </button>
            </div>
        `;
        return;
    }

    let mockLicenses = [
        { name: "Microsoft Office 2021", category: "Office Suite for Productivity", key: "XXXXX-XXXXX-XXXXX-XX21", deviceLimit: "2 / 5", status: "Active", expiry: "20 May 2026", expirySub: "(1 Year Left)", iconClass: "fa-brands fa-microsoft", iconColor: "#e6f2ff", iconTextColor: "#0078d4", action: "Manage" },
        { name: "Adobe Photoshop 2024", category: "Image editing and design", key: "XXXXX-XXXXX-XXXXX-PS24", deviceLimit: "1 / 2", status: "Active", expiry: "18 May 2026", expirySub: "(11 Months Left)", iconClass: "fa-brands fa-adobe", iconColor: "#e0f2fe", iconTextColor: "#0284c7", action: "Manage" },
        { name: "Kaspersky Total Security", category: "Internet Security Solution", key: "XXXXX-XXXXX-XXXXX-KS24", deviceLimit: "3 / 3", status: "Active", expiry: "16 May 2026", expirySub: "(11 Months Left)", iconClass: "fa-solid fa-shield-virus", iconColor: "#f0fdf4", iconTextColor: "#22c55e", action: "Manage" },
        { name: "Adobe Illustrator 2024", category: "Vector graphics editor", key: "XXXXX-XXXXX-XXXXX-AI24", deviceLimit: "1 / 1", status: "Active", expiry: "15 May 2026", expirySub: "(11 Months Left)", iconClass: "fa-solid fa-bezier-curve", iconColor: "#fff7ed", iconTextColor: "#f97316", action: "Manage" },
        { name: "Visual Studio 2022", category: "IDE for developers", key: "XXXXX-XXXXX-XXXXX-VS22", deviceLimit: "2 / 5", status: "Active", expiry: "12 May 2025", expirySub: "<span style='color:#ef4444'>(23 Days Left)</span>", iconClass: "fa-solid fa-code", iconColor: "#f3e8ff", iconTextColor: "#a855f7", action: "Renew", actionClass: "btn-outline" },
        { name: "WinRAR", category: "File compression tool", key: "XXXXX-XXXXX-XXXXX-WR24", deviceLimit: "1 / 1", status: "Expiring Soon", statusClass: "warning", expiry: "10 Jun 2025", expirySub: "<span style='color:#ef4444'>(21 Days Left)</span>", iconClass: "fa-solid fa-file-zipper", iconColor: "#fefce8", iconTextColor: "#eab308", action: "Renew", actionClass: "btn-outline" }
    ];
    if (localStorage.getItem('userSiteCleared') === 'true') { mockLicenses = []; }

    const totalLicenses = mockLicenses.length;
    const activeLicenses = mockLicenses.filter(l => l.status === "Active").length;
    const expiringSoonLicenses = mockLicenses.filter(l => l.status === "Expiring Soon").length;
    const expiredLicenses = mockLicenses.filter(l => l.status === "Expired").length;

    let html = `
        <div style="margin-bottom: 30px;">
            <h1 style="color: var(--navy); font-size: 28px; margin-bottom: 8px;">My Licenses</h1>
            <p style="color: var(--text-muted); font-size: 15px;">View and manage all your software licenses</p>
        </div>
        
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px;">
            <div style="display:flex; align-items:center; gap: 15px; padding: 20px; border: 1px solid var(--border); border-radius: 12px; background: var(--white); box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                <div style="width: 50px; height: 50px; border-radius: 12px; display:flex; align-items:center; justify-content:center; font-size: 20px; background: #eff6ff; color: #3b82f6;"><i class="fa-solid fa-id-badge"></i></div>
                <div>
                    <div style="font-size:13px; font-weight:600; color:var(--navy); margin-bottom:4px;">Total Licenses</div>
                    <div style="font-size:24px; font-weight:700; color:var(--navy); margin-bottom:4px;">${totalLicenses}</div>
                    <div style="font-size:12px; color:var(--text-muted);">All time purchased</div>
                </div>
            </div>
            <div style="display:flex; align-items:center; gap: 15px; padding: 20px; border: 1px solid var(--border); border-radius: 12px; background: var(--white); box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                <div style="width: 50px; height: 50px; border-radius: 12px; display:flex; align-items:center; justify-content:center; font-size: 20px; background: #f0fdf4; color: #22c55e;"><i class="fa-regular fa-circle-check"></i></div>
                <div>
                    <div style="font-size:13px; font-weight:600; color:var(--navy); margin-bottom:4px;">Active Licenses</div>
                    <div style="font-size:24px; font-weight:700; color:var(--navy); margin-bottom:4px;">${activeLicenses}</div>
                    <div style="font-size:12px; color:var(--text-muted);">Currently active</div>
                </div>
            </div>
            <div style="display:flex; align-items:center; gap: 15px; padding: 20px; border: 1px solid var(--border); border-radius: 12px; background: var(--white); box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                <div style="width: 50px; height: 50px; border-radius: 12px; display:flex; align-items:center; justify-content:center; font-size: 20px; background: #fff7ed; color: #f97316;"><i class="fa-regular fa-clock"></i></div>
                <div>
                    <div style="font-size:13px; font-weight:600; color:var(--navy); margin-bottom:4px;">Expiring Soon</div>
                    <div style="font-size:24px; font-weight:700; color:var(--navy); margin-bottom:4px;">${expiringSoonLicenses}</div>
                    <div style="font-size:12px; color:var(--text-muted);">Within next 30 days</div>
                </div>
            </div>
            <div style="display:flex; align-items:center; gap: 15px; padding: 20px; border: 1px solid var(--border); border-radius: 12px; background: var(--white); box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                <div style="width: 50px; height: 50px; border-radius: 12px; display:flex; align-items:center; justify-content:center; font-size: 20px; background: #f3e8ff; color: #a855f7;"><i class="fa-solid fa-rotate"></i></div>
                <div>
                    <div style="font-size:13px; font-weight:600; color:var(--navy); margin-bottom:4px;">Expired Licenses</div>
                    <div style="font-size:24px; font-weight:700; color:var(--navy); margin-bottom:4px;">${expiredLicenses}</div>
                    <div style="font-size:12px; color:var(--text-muted);">No expired licenses</div>
                </div>
            </div>
        </div>

        <div style="display:flex; flex-wrap:wrap; gap: 20px; border-bottom: 1px solid var(--border); margin-bottom: 25px; align-items:center; justify-content:space-between;">
            <div style="display:flex; gap: 30px; overflow-x:auto;">
                <div style="padding-bottom: 15px; border-bottom: 2px solid var(--primary); color: var(--primary); font-weight:600; cursor:pointer; white-space:nowrap;">All Licenses (${totalLicenses})</div>
                <div style="padding-bottom: 15px; color: var(--text-muted); font-weight:500; cursor:pointer; white-space:nowrap; border-bottom: 2px solid transparent;">Active (${activeLicenses})</div>
                <div style="padding-bottom: 15px; color: var(--text-muted); font-weight:500; cursor:pointer; white-space:nowrap; border-bottom: 2px solid transparent;">Expiring Soon (${expiringSoonLicenses})</div>
                <div style="padding-bottom: 15px; color: var(--text-muted); font-weight:500; cursor:pointer; white-space:nowrap; border-bottom: 2px solid transparent;">Expired (${expiredLicenses})</div>
            </div>
            <div style="display:flex; gap: 10px; margin-bottom: 10px;">
                <div class="search-bar" style="background:var(--white); border:1px solid var(--border); padding:8px 15px; border-radius:8px; display:flex; align-items:center; width:250px;">
                    <input type="text" placeholder="Search by product name or license key..." style="background:transparent;border:none;outline:none; width:100%; font-size:13px;">
                    <i class="fa-solid fa-magnifying-glass" style="color:var(--text-muted);"></i>
                </div>
                <button style="background:var(--white); border:1px solid var(--border); padding:8px 15px; border-radius:8px; cursor:pointer; color:var(--navy); font-weight:600; display:flex; align-items:center; gap:8px;">
                    <i class="fa-solid fa-filter"></i> Filter
                </button>
            </div>
        </div>

        <div class="dl-table-container">
            <table class="dl-table">
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>License Key</th>
                        <th>Device / Limit</th>
                        <th>Status</th>
                        <th>Expiry Date</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
    `;

    if (totalLicenses === 0) {
        html += `
            <tr>
                <td colspan="6" style="text-align:center; padding:40px; color:var(--text-muted);">
                    <i class="fa-solid fa-key" style="font-size:32px; margin-bottom:15px; opacity:0.5;"></i>
                    <p>No licenses found. Any software you purchase will appear here.</p>
                </td>
            </tr>
        `;
    } else {
        mockLicenses.forEach(lic => {
            let badgeStyle = lic.statusClass === 'warning' ? 'background:#fefce8; color:#eab308; border:1px solid #fef08a;' : 'background:#f0fdf4; color:#22c55e; border:1px solid #bbf7d0;';
            let actionBtnStyle = lic.actionClass === 'btn-outline' ? 'background:transparent; color:var(--primary); border:1px solid var(--primary);' : 'background:#f0f9ff; color:var(--primary); border:1px solid #e0f2fe;';
            
            html += `
                <tr>
                    <td>
                        <div class="dl-software-col">
                            <div class="dl-sw-icon" style="background:${lic.iconColor}; color:${lic.iconTextColor};"><i class="${lic.iconClass}"></i></div>
                            <div class="dl-sw-info">
                                <h4 style="font-size:14px; color:var(--navy); font-weight:600; margin-bottom:4px;">${lic.name}</h4>
                                <p style="font-size:12px; color:var(--text-muted);">${lic.category}</p>
                            </div>
                        </div>
                    </td>
                    <td class="dl-key-col" style="font-family:monospace; font-size:13px; color:var(--text-muted);">
                        <div style="background:#f8fafc; padding:6px 12px; border-radius:6px; border:1px solid var(--border); display:inline-flex; align-items:center; gap:10px;">
                            ${lic.key} <i class="fa-regular fa-copy" title="Copy Key" style="cursor:pointer; color:var(--navy);" onclick="copyLicenseKey('${lic.key}')"></i>
                        </div>
                    </td>
                    <td style="font-size:13px; color:var(--text-muted); font-weight:500;">
                        ${lic.deviceLimit}
                    </td>
                    <td>
                        <span style="padding:4px 10px; border-radius:20px; font-size:12px; font-weight:600; ${badgeStyle}">${lic.status}</span>
                    </td>
                    <td class="dl-date-col">
                        ${lic.expiry}
                        <span>${lic.expirySub}</span>
                    </td>
                    <td>
                        <div class="dl-actions" style="display:flex; gap:5px;">
                            <button style="padding:6px 16px; border-radius:6px; font-weight:600; font-size:13px; cursor:pointer; display:flex; align-items:center; gap:6px; ${actionBtnStyle}">
                                <i class="fa-solid fa-gear" style="${lic.action === 'Renew' ? 'display:none;' : ''}"></i> ${lic.action}
                            </button>
                            <button class="dl-btn-dropdown" style="padding:6px 10px; background:var(--white); border:1px solid var(--border); border-radius:6px; cursor:pointer; color:var(--navy);"><i class="fa-solid fa-chevron-down"></i></button>
                        </div>
                    </td>
                </tr>
            `;
        });
    }

    html += `
                </tbody>
            </table>
            <div class="dl-footer" style="padding: 15px 25px; display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--border);">
                <p style="font-size:13px; color:var(--text-muted);">Showing ${totalLicenses > 0 ? 1 : 0} to ${totalLicenses} of ${totalLicenses} licenses</p>
                <div class="op-controls" style="display:flex; gap:5px;">
                    <button class="op-btn" style="width:32px; height:32px; border-radius:6px; background:var(--white); border:1px solid var(--border); color:var(--text-muted); cursor:pointer;" ${totalLicenses === 0 ? 'disabled' : ''}><i class="fa-solid fa-angle-left"></i></button>
                    <button class="op-btn" style="width:32px; height:32px; border-radius:6px; background:var(--primary); border:1px solid var(--primary); color:var(--white); font-weight:600; cursor:pointer;" ${totalLicenses === 0 ? 'disabled' : ''}>1</button>
                    <button class="op-btn" style="width:32px; height:32px; border-radius:6px; background:var(--white); border:1px solid var(--border); color:var(--navy); font-weight:600; cursor:pointer;" ${totalLicenses === 0 ? 'disabled' : ''}>2</button>
                    <button class="op-btn" style="width:32px; height:32px; border-radius:6px; background:var(--white); border:1px solid var(--border); color:var(--text-muted); cursor:pointer;" ${totalLicenses === 0 ? 'disabled' : ''}><i class="fa-solid fa-angle-right"></i></button>
                </div>
            </div>
        </div>
    `;

    dashboardContent.innerHTML = html;
}



function showMockToast(message) {
    showToast(message);
}


function renderAddressesPage() {
    const dashboardContent = document.getElementById("addresses-dashboard-content");
    if (!dashboardContent) return;

    const userMobile = sessionStorage.getItem('userMobile');
    if (!userMobile) {
        const sidebar = document.querySelector('.dashboard-sidebar');
        const layout = document.querySelector('.dashboard-layout');
        if (sidebar) sidebar.style.display = 'none';
        if (layout) layout.style.gridTemplateColumns = '1fr';

        dashboardContent.innerHTML = `
            <div style="background: var(--white); border: 1px solid var(--border); border-radius: 16px; padding: 60px 40px; text-align: center; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                <i class="fa-solid fa-lock" style="font-size: 56px; color: var(--border); margin-bottom: 25px;"></i>
                <h2 style="color: var(--navy); margin-bottom: 12px; font-size:24px;">Login Required</h2>
                <p style="color: var(--text-muted); margin-bottom: 30px; font-size:15px; max-width:400px; margin-left:auto; margin-right:auto;">You must be logged in to view your addresses. Please login with your mobile number.</p>
                <button class="btn-login" style="padding: 12px 30px; font-size: 16px; border-radius: 10px;" onclick="document.getElementById('loginModalOverlay').classList.add('active')">
                    <i class="fa-solid fa-arrow-right-to-bracket" style="margin-right:8px;"></i> Login Now
                </button>
            </div>
        `;
        return;
    }

    let mockAddresses = [
        { name: "Aryan Verma", phone: "+91 98765 43210", address: "221B Baker Street, Near Regent Park,<br>London, England<br>SW1A 1AA, United Kingdom", type: "Default Address", isDefault: true, usageText: "Used in 5 orders", iconClass: "fa-solid fa-house-chimney", iconColor: "#eff6ff", iconTextColor: "#3b82f6" },
        { name: "Aryan Verma", phone: "+91 98765 43210", address: "742 Evergreen Terrace, Springfield,<br>Illinois<br>62704, United States", type: "Home", isDefault: false, usageText: "Used in 1 order", iconClass: "fa-regular fa-building", iconColor: "#f3e8ff", iconTextColor: "#a855f7" },
        { name: "Aryan Verma", phone: "+91 98765 43210", address: "91 Wall Street, New York,<br>NY<br>10005, United States", type: "Office", isDefault: false, usageText: "Used in 2 orders", iconClass: "fa-solid fa-briefcase", iconColor: "#f0fdf4", iconTextColor: "#22c55e" },
        { name: "Aryan Verma", phone: "+91 98765 43210", address: "DLF Cyber City, Phase 2,<br>Gurgaon, Haryana<br>122002, India", type: "Other", isDefault: false, usageText: "Used in 0 orders", iconClass: "fa-solid fa-location-dot", iconColor: "#fffbeb", iconTextColor: "#fbbf24" }
    ];
    if (localStorage.getItem('userSiteCleared') === 'true') { mockAddresses = []; }

    const totalAddresses = mockAddresses.length;
    const defaultAddresses = mockAddresses.filter(a => a.isDefault).length;
    const usedForOrders = mockAddresses.reduce((acc, curr) => {
        const match = curr.usageText.match(/\d+/);
        return acc + (match ? parseInt(match[0]) : 0);
    }, 0);
    const lastUpdated = totalAddresses > 0 ? "10 May 2024" : "Never";

    let html = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom: 30px;">
            <div>
                <h1 style="color: var(--navy); font-size: 28px; margin-bottom: 8px;">My Addresses</h1>
                <p style="color: var(--text-muted); font-size: 15px;">Manage all your saved addresses</p>
            </div>
            <button class="btn-primary" style="padding: 10px 20px; font-weight: 600; display:flex; align-items:center; gap:8px;" onclick="showMockToast('Add New Address coming soon!')">
                <i class="fa-solid fa-plus"></i> Add New Address
            </button>
        </div>
        
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px;">
            <div style="display:flex; align-items:center; gap: 15px; padding: 20px; border: 1px solid var(--border); border-radius: 12px; background: var(--white); box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                <div style="width: 50px; height: 50px; border-radius: 12px; display:flex; align-items:center; justify-content:center; font-size: 20px; background: #eff6ff; color: #3b82f6;"><i class="fa-solid fa-location-dot"></i></div>
                <div>
                    <div style="font-size:13px; font-weight:600; color:var(--text-muted); margin-bottom:4px;">Total Addresses</div>
                    <div style="font-size:24px; font-weight:700; color:var(--navy); margin-bottom:4px;">${totalAddresses}</div>
                    <div style="font-size:12px; color:var(--text-muted);">Saved addresses</div>
                </div>
            </div>
            <div style="display:flex; align-items:center; gap: 15px; padding: 20px; border: 1px solid var(--border); border-radius: 12px; background: var(--white); box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                <div style="width: 50px; height: 50px; border-radius: 12px; display:flex; align-items:center; justify-content:center; font-size: 20px; background: #f0fdf4; color: #22c55e;"><i class="fa-solid fa-house"></i></div>
                <div>
                    <div style="font-size:13px; font-weight:600; color:var(--text-muted); margin-bottom:4px;">Default Address</div>
                    <div style="font-size:24px; font-weight:700; color:var(--navy); margin-bottom:4px;">${defaultAddresses}</div>
                    <div style="font-size:12px; color:var(--text-muted);">Set as default</div>
                </div>
            </div>
            <div style="display:flex; align-items:center; gap: 15px; padding: 20px; border: 1px solid var(--border); border-radius: 12px; background: var(--white); box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                <div style="width: 50px; height: 50px; border-radius: 12px; display:flex; align-items:center; justify-content:center; font-size: 20px; background: #fff7ed; color: #f97316;"><i class="fa-solid fa-truck-fast"></i></div>
                <div>
                    <div style="font-size:13px; font-weight:600; color:var(--text-muted); margin-bottom:4px;">Used for Orders</div>
                    <div style="font-size:24px; font-weight:700; color:var(--navy); margin-bottom:4px;">${usedForOrders}</div>
                    <div style="font-size:12px; color:var(--text-muted);">Total orders delivered</div>
                </div>
            </div>
            <div style="display:flex; align-items:center; gap: 15px; padding: 20px; border: 1px solid var(--border); border-radius: 12px; background: var(--white); box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                <div style="width: 50px; height: 50px; border-radius: 12px; display:flex; align-items:center; justify-content:center; font-size: 20px; background: #f3e8ff; color: #a855f7;"><i class="fa-solid fa-location-crosshairs"></i></div>
                <div>
                    <div style="font-size:13px; font-weight:600; color:var(--text-muted); margin-bottom:4px;">Last Updated</div>
                    <div style="font-size:24px; font-weight:700; color:var(--navy); margin-bottom:4px; font-size: 18px; margin-top: 8px;">${lastUpdated}</div>
                    <div style="font-size:12px; color:var(--text-muted);">Most recent update</div>
                </div>
            </div>
        </div>
    `;

    if (totalAddresses === 0) {
        html += `
            <div style="background: var(--white); border: 1px solid var(--border); border-radius: 16px; padding: 60px 40px; text-align: center;">
                <i class="fa-solid fa-location-dot" style="font-size: 56px; color: var(--border); margin-bottom: 20px;"></i>
                <h3 style="color: var(--navy); margin-bottom: 10px; font-size:20px;">No Saved Addresses</h3>
                <p style="color: var(--text-muted); margin-bottom: 25px;">You don't have any saved addresses yet.</p>
            </div>
        `;
    } else {
        html += `<div style="display:flex; flex-direction:column; gap:20px;">`;
        mockAddresses.forEach(addr => {
            const topBadgeHtml = addr.isDefault ? `<div style="background:#eff6ff; color:#3b82f6; font-size:11px; font-weight:600; padding:2px 8px; border-radius:4px; display:inline-block; margin-bottom:8px;">Default Address</div>` : '';
            const defaultBadgeClass = addr.isDefault ? "background:#f0fdf4; color:#22c55e;" : "background:#f1f5f9; color:#64748b;";

            html += `
                <div style="display:flex; justify-content:space-between; align-items:center; border: 1px solid var(--border); background: var(--white); border-radius: 12px; padding: 25px; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                    <div style="display:flex; gap:25px; align-items:flex-start; width: 60%;">
                        <div style="width: 60px; height: 60px; border-radius: 50%; display:flex; align-items:center; justify-content:center; font-size: 24px; background: ${addr.iconColor}; color: ${addr.iconTextColor}; flex-shrink:0;">
                            <i class="${addr.iconClass}"></i>
                        </div>
                        <div>
                            ${topBadgeHtml}
                            <h3 style="font-size:16px; font-weight:700; color:var(--navy); margin-bottom:6px;">${addr.name}</h3>
                            <p style="font-size:14px; color:var(--text-muted); margin-bottom:12px;">${addr.phone}</p>
                            <p style="font-size:14px; color:var(--text-muted); line-height:1.6;">${addr.address}</p>
                        </div>
                    </div>
                    
                    <div style="display:flex; flex-direction:column; align-items:flex-start; gap:10px; width: 20%;">
                        <span style="padding:4px 10px; border-radius:4px; font-size:12px; font-weight:600; display:inline-block; ${defaultBadgeClass}">${addr.type}</span>
                        <div style="font-size:13px; color:var(--text-muted); display:flex; align-items:center; gap:6px;"><i class="fa-solid fa-lock" style="color:var(--text-muted);"></i> ${addr.usageText}</div>
                    </div>
                    
                    <div style="display:flex; flex-direction:column; gap:10px; width: 120px;">
                        <button style="padding:8px 15px; border-radius:6px; font-weight:600; font-size:13px; cursor:pointer; background:transparent; color:var(--primary); border:1px solid var(--primary); display:flex; align-items:center; justify-content:center; gap:6px; width:100%; transition: all 0.2s;" onclick="showMockToast('Edit Address functionality coming soon!')" onmouseover="this.style.background='var(--primary)'; this.style.color='white';" onmouseout="this.style.background='transparent'; this.style.color='var(--primary)';">
                            <i class="fa-solid fa-pen"></i> Edit
                        </button>
                        <button style="padding:8px 15px; border-radius:6px; font-weight:600; font-size:13px; cursor:pointer; background:transparent; color:#ef4444; border:1px solid #ef4444; display:flex; align-items:center; justify-content:center; gap:6px; width:100%; transition: all 0.2s;" onclick="showMockToast('Address deleted!')" onmouseover="this.style.background='#ef4444'; this.style.color='white';" onmouseout="this.style.background='transparent'; this.style.color='#ef4444';">
                            <i class="fa-regular fa-trash-can"></i> Delete
                        </button>
                    </div>
                </div>
            `;
        });
        html += `</div>`;
    }

    dashboardContent.innerHTML = html;
}


function showComingSoonToast() {
    showToast("This feature is coming soon!");
}

function renderPaymentMethodsPage() {
    const dashboardContent = document.getElementById("payment-methods-dashboard-content");
    if (!dashboardContent) return;

    const userMobile = sessionStorage.getItem('userMobile');
    if (!userMobile) {
        const sidebar = document.querySelector('.dashboard-sidebar');
        const layout = document.querySelector('.dashboard-layout');
        if (sidebar) sidebar.style.display = 'none';
        if (layout) layout.style.gridTemplateColumns = '1fr';

        dashboardContent.innerHTML = `
            <div style="background: var(--white); border: 1px solid var(--border); border-radius: 16px; padding: 60px 40px; text-align: center; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                <i class="fa-solid fa-lock" style="font-size: 56px; color: var(--border); margin-bottom: 25px;"></i>
                <h2 style="color: var(--navy); margin-bottom: 12px; font-size:24px;">Login Required</h2>
                <p style="color: var(--text-muted); margin-bottom: 30px; font-size:15px; max-width:400px; margin-left:auto; margin-right:auto;">You must be logged in to view your payment methods. Please login with your mobile number.</p>
                <button class="btn-login" style="padding: 12px 30px; font-size: 16px; border-radius: 10px;" onclick="document.getElementById('loginModalOverlay').classList.add('active')">
                    <i class="fa-solid fa-arrow-right-to-bracket" style="margin-right:8px;"></i> Login Now
                </button>
            </div>
        `;
        return;
    }

    let mockMethods = [
        { type: "card", brand: "visa", brandName: "Visa", name: "Visa ending in 4242", isDefault: true, holder: "Aryan Verma", col1Label: "Expires on", col1Val: "12/27", col2Label: "Billing Address", col2Val: "221B Baker Street,<br>London, England", status: "Active", iconHtml: '<i class="fa-brands fa-cc-visa" style="font-size:32px; color:#1434CB;"></i>' },
        { type: "card", brand: "mastercard", brandName: "Mastercard", name: "Mastercard ending in 5555", isDefault: false, holder: "Aryan Verma", col1Label: "Expires on", col1Val: "08/26", col2Label: "Billing Address", col2Val: "742 Evergreen Terrace,<br>Springfield, Illinois", status: "Active", iconHtml: '<i class="fa-brands fa-cc-mastercard" style="font-size:32px; color:#EB001B;"></i>' },
        { type: "upi", brand: "upi", brandName: "UPI", name: "UPI ID", isDefault: false, holder: "aryanverma@oksbi", col1Label: "Provider", col1Val: "PhonePe", col2Label: "Linked On", col2Val: "15 May 2024<br>10:30 AM", status: "Active", iconHtml: '<div style="font-weight:700; font-style:italic; font-size:20px; color:#0b0b0b; letter-spacing:-1px;">UPI<span style="color:#00aced; margin-left:2px;"><i class="fa-brands fa-paypal" style="display:none;"></i></span></div>' }, // We'll just use text for UPI logo or an image if we had one. Let's use a stylized text.
        { type: "netbanking", brand: "bank", brandName: "Bank", name: "HDFC Bank", isDefault: false, holder: "Net Banking", col1Label: "Account", col1Val: "**** 1234", col2Label: "Added On", col2Val: "10 Apr 2024<br>09:15 AM", status: "Inactive", iconHtml: '<i class="fa-solid fa-building-columns" style="font-size:24px; color:#1d4ed8;"></i>' }
    ];
    if (localStorage.getItem('userSiteCleared') === 'true') { mockMethods = []; }

    const totalMethods = mockMethods.length;
    const activeMethods = mockMethods.filter(m => m.status === "Active").length;
    const expiringSoonMethods = 0;
    const inactiveMethods = mockMethods.filter(m => m.status === "Inactive").length;

    let html = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:30px;">
            <div>
                <h1 style="color: var(--navy); font-size: 28px; margin-bottom: 8px;">Payment Methods</h1>
                <p style="color: var(--text-muted); font-size: 15px;">Manage your saved payment methods</p>
            </div>
            <button class="btn-login" style="padding: 10px 20px; border-radius: 8px; font-weight: 500;" onclick="showComingSoonToast()">
                <i class="fa-solid fa-plus" style="margin-right: 8px;"></i> Add Payment Method
            </button>
        </div>
        
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px;">
            <div style="display:flex; align-items:center; gap: 15px; padding: 20px; border: 1px solid var(--border); border-radius: 12px; background: var(--white); box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                <div style="width: 50px; height: 50px; border-radius: 12px; display:flex; align-items:center; justify-content:center; font-size: 20px; background: #eff6ff; color: #3b82f6;"><i class="fa-regular fa-credit-card"></i></div>
                <div>
                    <div style="font-size:13px; font-weight:600; color:var(--navy); margin-bottom:4px;">Total Methods</div>
                    <div style="font-size:24px; font-weight:700; color:var(--navy); margin-bottom:4px;">${totalMethods}</div>
                    <div style="font-size:12px; color:var(--text-muted);">Saved payment methods</div>
                </div>
            </div>
            <div style="display:flex; align-items:center; gap: 15px; padding: 20px; border: 1px solid var(--border); border-radius: 12px; background: var(--white); box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                <div style="width: 50px; height: 50px; border-radius: 12px; display:flex; align-items:center; justify-content:center; font-size: 20px; background: #f0fdf4; color: #22c55e;"><i class="fa-regular fa-circle-check"></i></div>
                <div>
                    <div style="font-size:13px; font-weight:600; color:var(--navy); margin-bottom:4px;">Active Methods</div>
                    <div style="font-size:24px; font-weight:700; color:var(--navy); margin-bottom:4px;">${activeMethods}</div>
                    <div style="font-size:12px; color:var(--text-muted);">Ready to use</div>
                </div>
            </div>
            <div style="display:flex; align-items:center; gap: 15px; padding: 20px; border: 1px solid var(--border); border-radius: 12px; background: var(--white); box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                <div style="width: 50px; height: 50px; border-radius: 12px; display:flex; align-items:center; justify-content:center; font-size: 20px; background: #fff7ed; color: #f97316;"><i class="fa-regular fa-clock"></i></div>
                <div>
                    <div style="font-size:13px; font-weight:600; color:var(--navy); margin-bottom:4px;">Expiring Soon</div>
                    <div style="font-size:24px; font-weight:700; color:var(--navy); margin-bottom:4px;">${expiringSoonMethods}</div>
                    <div style="font-size:12px; color:var(--text-muted);">No cards expiring soon</div>
                </div>
            </div>
            <div style="display:flex; align-items:center; gap: 15px; padding: 20px; border: 1px solid var(--border); border-radius: 12px; background: var(--white); box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                <div style="width: 50px; height: 50px; border-radius: 12px; display:flex; align-items:center; justify-content:center; font-size: 20px; background: #faf5ff; color: #a855f7;"><i class="fa-regular fa-trash-can"></i></div>
                <div>
                    <div style="font-size:13px; font-weight:600; color:var(--navy); margin-bottom:4px;">Inactive Methods</div>
                    <div style="font-size:24px; font-weight:700; color:var(--navy); margin-bottom:4px;">${inactiveMethods}</div>
                    <div style="font-size:12px; color:var(--text-muted);">Not in use</div>
                </div>
            </div>
        </div>

        <div style="background: var(--white); border: 1px solid var(--border); border-radius: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.02); overflow: hidden; margin-bottom: 20px;">
            <div style="display:flex; gap: 30px; padding: 0 25px; border-bottom: 1px solid var(--border); overflow-x:auto;">
                <div style="padding: 20px 0; border-bottom: 2px solid var(--primary); color: var(--primary); font-weight:600; cursor:pointer; white-space:nowrap;">All Methods (${totalMethods})</div>
                <div style="padding: 20px 0; color: var(--text-muted); font-weight:500; cursor:pointer; white-space:nowrap; border-bottom: 2px solid transparent;">Cards (${mockMethods.filter(m => m.type === 'card').length})</div>
                <div style="padding: 20px 0; color: var(--text-muted); font-weight:500; cursor:pointer; white-space:nowrap; border-bottom: 2px solid transparent;">UPI (${mockMethods.filter(m => m.type === 'upi').length})</div>
                <div style="padding: 20px 0; color: var(--text-muted); font-weight:500; cursor:pointer; white-space:nowrap; border-bottom: 2px solid transparent;">Net Banking (${mockMethods.filter(m => m.type === 'netbanking').length})</div>
                <div style="padding: 20px 0; color: var(--text-muted); font-weight:500; cursor:pointer; white-space:nowrap; border-bottom: 2px solid transparent;">Inactive (${inactiveMethods})</div>
            </div>

            <div>
    `;

    if (totalMethods === 0) {
        html += `
            <div style="text-align:center; padding:40px; color:var(--text-muted);">
                <i class="fa-regular fa-credit-card" style="font-size:32px; margin-bottom:15px; opacity:0.5;"></i>
                <p>No payment methods found. Add a payment method to get started.</p>
            </div>
        `;
    } else {
        mockMethods.forEach((method, idx) => {
            const isLast = idx === mockMethods.length - 1;
            const borderBottom = isLast ? '' : 'border-bottom: 1px solid var(--border);';
            
            const badgeHtml = method.status === 'Active' 
                ? '<span style="display:inline-block; padding:4px 10px; background:#f0fdf4; color:#16a34a; font-size:12px; font-weight:600; border-radius:6px;">Active</span>'
                : '<span style="display:inline-block; padding:4px 10px; background:#f1f5f9; color:#64748b; font-size:12px; font-weight:600; border-radius:6px;">Inactive</span>';
            
            const defaultBadgeHtml = method.isDefault
                ? '<span style="display:inline-block; margin-left:10px; padding:2px 8px; background:#dcfce7; color:#16a34a; font-size:11px; font-weight:600; border-radius:4px;">Default</span>'
                : '';

            let actionBtnHtml = '';
            if (method.status === 'Active') {
                actionBtnHtml = `<button onclick="showComingSoonToast()" style="display:flex; align-items:center; gap:6px; padding:8px 16px; background:transparent; border:1px solid var(--primary); color:var(--primary); font-size:13px; font-weight:600; border-radius:6px; cursor:pointer; transition:0.2s;"><i class="fa-solid fa-pen"></i> Edit</button>`;
            } else {
                actionBtnHtml = `<button onclick="showComingSoonToast()" style="display:flex; align-items:center; gap:6px; padding:8px 16px; background:transparent; border:1px solid #ef4444; color:#ef4444; font-size:13px; font-weight:600; border-radius:6px; cursor:pointer; transition:0.2s;"><i class="fa-regular fa-trash-can"></i> Delete</button>`;
            }

            // For UPI logo, if type is upi, use a custom styled element since we don't have fontawesome upi
            let iconMarkup = method.iconHtml;
            if (method.brand === 'upi') {
                iconMarkup = `<div style="display:flex; align-items:center; font-style:italic; font-weight:800; font-size:22px; color:#000;"><span style="color:#000;">UP</span><span style="color:#1d4ed8;">I</span></div>`;
            }

            html += `
                <div style="display:flex; align-items:center; padding: 25px; ${borderBottom} gap: 20px;">
                    <div style="width: 70px; height: 50px; background: #f8fafc; border: 1px solid var(--border); border-radius: 8px; display:flex; align-items:center; justify-content:center;">
                        ${iconMarkup}
                    </div>
                    
                    <div style="flex: 2; min-width: 200px;">
                        <div style="display:flex; align-items:center; margin-bottom: 6px;">
                            <h4 style="color: var(--navy); font-size: 15px; font-weight: 600; margin: 0;">${method.name}</h4>
                            ${defaultBadgeHtml}
                        </div>
                        <p style="color: var(--text-muted); font-size: 13px; margin: 0;">${method.holder}</p>
                    </div>
                    
                    <div style="flex: 1; min-width: 120px;">
                        <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 4px;">${method.col1Label}</div>
                        <div style="font-size: 14px; font-weight: 600; color: var(--navy);">${method.col1Val}</div>
                    </div>
                    
                    <div style="flex: 1.5; min-width: 150px;">
                        <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 4px;">${method.col2Label}</div>
                        <div style="font-size: 13px; color: var(--navy); line-height: 1.4;">${method.col2Val}</div>
                    </div>
                    
                    <div style="width: 100px;">
                        <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 4px;">Status</div>
                        ${badgeHtml}
                    </div>
                    
                    <div style="display:flex; align-items:center; gap: 10px;">
                        ${actionBtnHtml}
                        <button onclick="showComingSoonToast()" style="width:36px; height:36px; display:flex; align-items:center; justify-content:center; background:transparent; border:1px solid var(--border); color:var(--text-muted); border-radius:6px; cursor:pointer; transition:0.2s;"><i class="fa-solid fa-ellipsis-vertical"></i></button>
                    </div>
                </div>
            `;
        });
    }

    html += `
            </div>
        </div>

        <div style="background: #f8fafc; border: 1px solid var(--border); border-radius: 8px; padding: 15px 20px; display:flex; align-items:center; gap: 10px; color: #3b82f6; font-size: 14px; font-weight: 500;">
            <i class="fa-solid fa-lock" style="font-size: 16px;"></i>
            <span>Your payment information is 100% secure and encrypted.</span>
        </div>
    `;

    dashboardContent.innerHTML = html;
}


function renderAccountSettingsPage() {
    const dashboardContent = document.getElementById("account-settings-dashboard-content");
    if (!dashboardContent) return;

    const userMobile = sessionStorage.getItem('userMobile');
    if (!userMobile) {
        const sidebar = document.querySelector('.dashboard-sidebar');
        const layout = document.querySelector('.dashboard-layout');
        if (sidebar) sidebar.style.display = 'none';
        if (layout) layout.style.gridTemplateColumns = '1fr';

        dashboardContent.innerHTML = `
            <div style="background: var(--white); border: 1px solid var(--border); border-radius: 16px; padding: 60px 40px; text-align: center; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                <i class="fa-solid fa-lock" style="font-size: 56px; color: var(--border); margin-bottom: 25px;"></i>
                <h2 style="color: var(--navy); margin-bottom: 12px; font-size:24px;">Login Required</h2>
                <p style="color: var(--text-muted); margin-bottom: 30px; font-size:15px; max-width:400px; margin-left:auto; margin-right:auto;">You must be logged in to view your account settings. Please login with your mobile number.</p>
                <button class="btn-login" style="padding: 12px 30px; font-size: 16px; border-radius: 10px;" onclick="document.getElementById('loginModalOverlay').classList.add('active')">
                    <i class="fa-solid fa-arrow-right-to-bracket" style="margin-right:8px;"></i> Login Now
                </button>
            </div>
        `;
        return;
    }

    const isCleared = localStorage.getItem('userSiteCleared') === 'true';
    const profileName = localStorage.getItem('profileName') || (isCleared ? '' : 'Aryan Verma');
    const profileEmail = localStorage.getItem('profileEmail') || (isCleared ? '' : 'aryan.verma@example.com');
    const profilePhone = localStorage.getItem('profilePhone') || userMobile || (isCleared ? '' : '+91 98765 43210');
    const profileDob = localStorage.getItem('profileDob') || (isCleared ? '' : '15 May 1995');
    const profileAddress = localStorage.getItem('profileAddress') || (isCleared ? '' : '221B Baker Street, Near Regent Park,\nLondon, England, SW1A 1AA, United Kingdom');

    const nameParts = profileName.trim().split(/\s+/);
    let initials = 'U';
    if (nameParts.length > 0 && nameParts[0]) {
        initials = nameParts[0][0].toUpperCase();
        if (nameParts.length > 1 && nameParts[1]) {
            initials += nameParts[1][0].toUpperCase();
        }
    }

    window.saveProfileInfo = function() {
        const name = document.getElementById('profileFullNameInput').value;
        const email = document.getElementById('profileEmailInput').value;
        const phone = document.getElementById('profilePhoneInput').value;
        const dob = document.getElementById('profileDobInput').value;
        const address = document.getElementById('profileAddressInput').value;
        
        localStorage.setItem('profileName', name);
        localStorage.setItem('profileEmail', email);
        localStorage.setItem('profilePhone', phone);
        localStorage.setItem('profileDob', dob);
        localStorage.setItem('profileAddress', address);
        
        showToast('Profile updated successfully!', 'success');
        setTimeout(() => {
            window.location.reload();
        }, 800);
    };

    let html = `
        <div style="margin-bottom:25px;">
            <h1 style="color: var(--navy); font-size: 28px; margin-bottom: 8px;">Account Settings</h1>
            <p style="color: var(--text-muted); font-size: 15px;">Manage your account information and preferences</p>
        </div>
        
        <div style="display:flex; gap: 30px; border-bottom: 1px solid var(--border); margin-bottom: 30px; overflow-x:auto;">
            <div style="padding-bottom: 15px; border-bottom: 2px solid var(--primary); color: var(--primary); font-weight:600; cursor:pointer; white-space:nowrap; display:flex; align-items:center; gap:8px;"><i class="fa-regular fa-user"></i> Profile Information</div>
            <div style="padding-bottom: 15px; color: var(--text-muted); font-weight:500; cursor:pointer; white-space:nowrap; border-bottom: 2px solid transparent; display:flex; align-items:center; gap:8px;"><i class="fa-solid fa-lock"></i> Security</div>
            <div style="padding-bottom: 15px; color: var(--text-muted); font-weight:500; cursor:pointer; white-space:nowrap; border-bottom: 2px solid transparent; display:flex; align-items:center; gap:8px;"><i class="fa-solid fa-gear"></i> Preferences</div>
            <div style="padding-bottom: 15px; color: var(--text-muted); font-weight:500; cursor:pointer; white-space:nowrap; border-bottom: 2px solid transparent; display:flex; align-items:center; gap:8px;"><i class="fa-regular fa-bell"></i> Notifications</div>
        </div>
 
        <div style="display: grid; grid-template-columns: 1.5fr 1fr; gap: 30px;">
            <!-- LEFT COLUMN -->
            <div style="display:flex; flex-direction:column; gap: 40px;">
                <!-- Profile Information -->
                <div style="background: var(--white); padding: 0;">
                    <div style="margin-bottom:25px;">
                        <h3 style="color: var(--navy); font-size: 18px; font-weight: 600; margin-bottom: 6px;">Profile Information</h3>
                        <p style="color: var(--text-muted); font-size: 14px; margin: 0;">Update your account profile information</p>
                    </div>
 
                    <div style="display:flex; align-items:center; gap: 20px; margin-bottom: 30px;">
                        <div style="position:relative;">
                            <div style="width:90px; height:90px; border-radius:50%; background:#4f46e5; color:white; display:flex; align-items:center; justify-content:center; font-size:32px; font-weight:600;">${initials}</div>
                            <button style="position:absolute; bottom:0; right:0; width:28px; height:28px; border-radius:50%; background:white; border:1px solid var(--border); display:flex; align-items:center; justify-content:center; cursor:pointer; color:var(--text-muted);"><i class="fa-solid fa-camera" style="font-size:12px;"></i></button>
                        </div>
                        <div>
                            <div style="font-size:13px; color:var(--text-muted); margin-bottom:4px;">JPG, PNG or GIF</div>
                            <div style="font-size:13px; color:var(--text-muted);">Max size of 2MB</div>
                        </div>
                    </div>
 
                    <div style="display:grid; grid-template-columns: 1fr; gap:20px; margin-bottom:20px;">
                        <div>
                            <label style="display:block; font-size:13px; font-weight:600; color:var(--text-muted); margin-bottom:8px;">Full Name</label>
                            <input type="text" id="profileFullNameInput" value="${profileName}" style="width:100%; padding:12px 15px; border:1px solid var(--border); border-radius:8px; font-size:14px; color:var(--navy); background:#f8fafc;">
                        </div>
                        <div style="position:relative;">
                            <label style="display:block; font-size:13px; font-weight:600; color:var(--text-muted); margin-bottom:8px;">Email Address</label>
                            <div style="position:relative;">
                                <i class="fa-regular fa-envelope" style="position:absolute; left:15px; top:50%; transform:translateY(-50%); color:var(--primary); font-size: 14px;"></i>
                                <input type="email" id="profileEmailInput" value="${profileEmail}" style="width:100%; padding:12px 15px 12px 40px; border:1px solid var(--border); border-radius:8px; font-size:14px; color:var(--navy); background:#f8fafc;">
                                <span style="position:absolute; right:10px; top:50%; transform:translateY(-50%); background:#dcfce7; color:#16a34a; padding:4px 8px; border-radius:4px; font-size:11px; font-weight:600;"><i class="fa-solid fa-check"></i> Verified</span>
                            </div>
                        </div>
                    </div>
 
                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:20px; margin-bottom:20px;">
                        <div>
                            <label style="display:block; font-size:13px; font-weight:600; color:var(--text-muted); margin-bottom:8px;">Phone Number</label>
                            <div style="position:relative;">
                                <span style="position:absolute; left:15px; top:50%; transform:translateY(-50%); display:flex; align-items:center; gap:6px; font-size:14px;">🇮🇳 <i class="fa-solid fa-chevron-down" style="font-size:10px; color:var(--text-muted);"></i></span>
                                <input type="text" id="profilePhoneInput" value="${profilePhone}" style="width:100%; padding:12px 15px 12px 65px; border:1px solid var(--border); border-radius:8px; font-size:14px; color:var(--navy); background:#f8fafc;">
                            </div>
                        </div>
                        <div>
                            <label style="display:block; font-size:13px; font-weight:600; color:var(--text-muted); margin-bottom:8px;">Date of Birth</label>
                            <div style="position:relative;">
                                <i class="fa-regular fa-calendar" style="position:absolute; left:15px; top:50%; transform:translateY(-50%); color:var(--text-muted); font-size: 14px;"></i>
                                <input type="text" id="profileDobInput" value="${profileDob}" style="width:100%; padding:12px 15px 12px 40px; border:1px solid var(--border); border-radius:8px; font-size:14px; color:var(--navy); background:#f8fafc;">
                            </div>
                        </div>
                    </div>
 
                    <div style="margin-bottom:20px;">
                        <label style="display:block; font-size:13px; font-weight:600; color:var(--text-muted); margin-bottom:8px;">Address</label>
                        <textarea id="profileAddressInput" style="width:100%; padding:12px 15px; border:1px solid var(--border); border-radius:8px; font-size:14px; color:var(--navy); background:#f8fafc; resize:vertical; min-height:80px; font-family:inherit;">${profileAddress}</textarea>
                    </div>
 
                    <div style="display:flex; justify-content:flex-end; padding-top:10px;">
                        <button onclick="saveProfileInfo()" style="padding:12px 24px; background:var(--primary); color:white; border:none; border-radius:8px; font-weight:600; font-size:14px; cursor:pointer;">Save Changes</button>
                    </div>
                </div>

                <!-- Email Preferences -->
                <div style="background: var(--white); padding: 0;">
                    <div style="margin-bottom:25px;">
                        <h3 style="color: var(--navy); font-size: 18px; font-weight: 600; margin-bottom: 6px;">Email Preferences</h3>
                        <p style="color: var(--text-muted); font-size: 14px; margin: 0;">Choose what type of emails you want to receive</p>
                    </div>

                    <div style="display:flex; flex-direction:column; gap:25px;">
                        <div style="display:flex; justify-content:space-between; align-items:center;">
                            <div style="display:flex; align-items:flex-start; gap:15px;">
                                <div style="width:40px; height:40px; border-radius:8px; background:#eff6ff; color:#3b82f6; display:flex; align-items:center; justify-content:center; font-size:16px;"><i class="fa-solid fa-box-open"></i></div>
                                <div>
                                    <h4 style="color:var(--navy); font-size:15px; font-weight:600; margin:0 0 4px 0;">Order Updates</h4>
                                    <p style="color:var(--text-muted); font-size:13px; margin:0;">Get email updates about your orders</p>
                                </div>
                            </div>
                            <div style="width:44px; height:24px; background:var(--primary); border-radius:12px; position:relative; cursor:pointer;" onclick="this.style.background=this.style.background==='var(--primary)'?'#e2e8f0':'var(--primary)'; const dot=this.querySelector('div'); dot.style.left=dot.style.left==='22px'?'2px':'22px';">
                                <div style="width:20px; height:20px; background:white; border-radius:50%; position:absolute; top:2px; left:22px; transition:0.2s;"></div>
                            </div>
                        </div>

                        <div style="display:flex; justify-content:space-between; align-items:center;">
                            <div style="display:flex; align-items:flex-start; gap:15px;">
                                <div style="width:40px; height:40px; border-radius:8px; background:#faf5ff; color:#a855f7; display:flex; align-items:center; justify-content:center; font-size:16px;"><i class="fa-solid fa-bullhorn"></i></div>
                                <div>
                                    <h4 style="color:var(--navy); font-size:15px; font-weight:600; margin:0 0 4px 0;">Product Updates</h4>
                                    <p style="color:var(--text-muted); font-size:13px; margin:0;">Receive updates about new products and features</p>
                                </div>
                            </div>
                            <div style="width:44px; height:24px; background:var(--primary); border-radius:12px; position:relative; cursor:pointer;" onclick="this.style.background=this.style.background==='var(--primary)'?'#e2e8f0':'var(--primary)'; const dot=this.querySelector('div'); dot.style.left=dot.style.left==='22px'?'2px':'22px';">
                                <div style="width:20px; height:20px; background:white; border-radius:50%; position:absolute; top:2px; left:22px; transition:0.2s;"></div>
                            </div>
                        </div>

                        <div style="display:flex; justify-content:space-between; align-items:center;">
                            <div style="display:flex; align-items:flex-start; gap:15px;">
                                <div style="width:40px; height:40px; border-radius:8px; background:#fff7ed; color:#f97316; display:flex; align-items:center; justify-content:center; font-size:16px;"><i class="fa-solid fa-tag"></i></div>
                                <div>
                                    <h4 style="color:var(--navy); font-size:15px; font-weight:600; margin:0 0 4px 0;">Marketing Offers</h4>
                                    <p style="color:var(--text-muted); font-size:13px; margin:0;">Receive emails about deals and special offers</p>
                                </div>
                            </div>
                            <div style="width:44px; height:24px; background:#e2e8f0; border-radius:12px; position:relative; cursor:pointer;" onclick="this.style.background=this.style.background==='var(--primary)'?'#e2e8f0':'var(--primary)'; const dot=this.querySelector('div'); dot.style.left=dot.style.left==='22px'?'2px':'22px';">
                                <div style="width:20px; height:20px; background:white; border-radius:50%; position:absolute; top:2px; left:2px; transition:0.2s; box-shadow:0 1px 2px rgba(0,0,0,0.1);"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- RIGHT COLUMN -->
            <div style="display:flex; flex-direction:column; gap: 30px;">
                <!-- Change Password -->
                <div style="background: var(--white); padding: 25px; border: 1px solid var(--border); border-radius: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                    <h3 style="color: var(--navy); font-size: 16px; font-weight: 600; margin-bottom: 6px;">Change Password</h3>
                    <p style="color: var(--text-muted); font-size: 13px; margin-bottom: 20px;">Update your password regularly for better security</p>

                    <div style="display:flex; flex-direction:column; gap: 15px;">
                        <div>
                            <label style="display:block; font-size:12px; font-weight:600; color:var(--text-muted); margin-bottom:6px;">Current Password</label>
                            <div style="position:relative;">
                                <input type="password" placeholder="Enter current password" style="width:100%; padding:10px 15px; border:1px solid var(--border); border-radius:6px; font-size:13px; background:#f8fafc;">
                                <i class="fa-regular fa-eye" style="position:absolute; right:15px; top:50%; transform:translateY(-50%); color:var(--text-muted); cursor:pointer;"></i>
                            </div>
                        </div>
                        <div>
                            <label style="display:block; font-size:12px; font-weight:600; color:var(--text-muted); margin-bottom:6px;">New Password</label>
                            <div style="position:relative;">
                                <input type="password" placeholder="Enter new password" style="width:100%; padding:10px 15px; border:1px solid var(--border); border-radius:6px; font-size:13px; background:#f8fafc;">
                                <i class="fa-regular fa-eye" style="position:absolute; right:15px; top:50%; transform:translateY(-50%); color:var(--text-muted); cursor:pointer;"></i>
                            </div>
                        </div>
                        <div>
                            <label style="display:block; font-size:12px; font-weight:600; color:var(--text-muted); margin-bottom:6px;">Confirm New Password</label>
                            <div style="position:relative;">
                                <input type="password" placeholder="Confirm new password" style="width:100%; padding:10px 15px; border:1px solid var(--border); border-radius:6px; font-size:13px; background:#f8fafc;">
                                <i class="fa-regular fa-eye" style="position:absolute; right:15px; top:50%; transform:translateY(-50%); color:var(--text-muted); cursor:pointer;"></i>
                            </div>
                        </div>
                        <button onclick="showToast('Password updated successfully!')" style="width:100%; padding:12px; background:var(--primary); color:white; border:none; border-radius:6px; font-weight:600; font-size:14px; cursor:pointer; margin-top:5px;">Update Password</button>
                    </div>
                </div>

                <!-- Two-Factor Authentication -->
                <div style="background: var(--white); padding: 25px; border: 1px solid var(--border); border-radius: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                    <h3 style="color: var(--navy); font-size: 16px; font-weight: 600; margin-bottom: 6px;">Two-Factor Authentication</h3>
                    <p style="color: var(--text-muted); font-size: 13px; margin-bottom: 20px;">Add an extra layer of security to your account</p>

                    <div style="display:flex; align-items:center; gap: 15px; margin-bottom: 20px;">
                        <div style="width:40px; height:40px; border-radius:50%; background:#dcfce7; color:#16a34a; display:flex; align-items:center; justify-content:center; font-size:18px;"><i class="fa-solid fa-shield-halved"></i></div>
                        <div>
                            <div style="font-size:14px; font-weight:600; color:var(--navy); margin-bottom:2px;">Two-factor authentication is enabled</div>
                            <div style="font-size:12px; color:var(--text-muted);">Your account is protected with 2FA</div>
                        </div>
                    </div>
                    <button onclick="showToast('2FA settings opening soon...')" style="width:100%; padding:10px; background:transparent; color:var(--primary); border:1px solid var(--border); border-radius:6px; font-weight:600; font-size:13px; cursor:pointer;">Manage 2FA</button>
                </div>

                <!-- Active Sessions -->
                <div style="background: var(--white); padding: 25px; border: 1px solid var(--border); border-radius: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                    <h3 style="color: var(--navy); font-size: 16px; font-weight: 600; margin-bottom: 6px;">Active Sessions</h3>
                    <p style="color: var(--text-muted); font-size: 13px; margin-bottom: 20px;">Manage your active sessions across devices</p>

                    <div style="display:flex; flex-direction:column; gap: 20px; margin-bottom: 20px;">
                        <div style="display:flex; justify-content:space-between; align-items:center;">
                            <div style="display:flex; align-items:flex-start; gap:12px;">
                                <div style="color:var(--text-muted); font-size:20px; margin-top:2px;"><i class="fa-solid fa-desktop"></i></div>
                                <div>
                                    <div style="font-size:14px; font-weight:600; color:var(--navy); margin-bottom:2px;">Windows PC</div>
                                    <div style="font-size:12px; color:var(--text-muted);">London, UK • Chrome</div>
                                </div>
                            </div>
                            <div style="display:flex; align-items:center; gap:10px;">
                                <span style="background:#f0fdf4; color:#16a34a; padding:2px 8px; border-radius:4px; font-size:11px; font-weight:600;">Active</span>
                                <i class="fa-solid fa-ellipsis-vertical" style="color:var(--text-muted); cursor:pointer;"></i>
                            </div>
                        </div>
                        
                        <div style="display:flex; justify-content:space-between; align-items:center;">
                            <div style="display:flex; align-items:flex-start; gap:12px;">
                                <div style="color:var(--text-muted); font-size:20px; margin-top:2px;"><i class="fa-solid fa-mobile-screen"></i></div>
                                <div>
                                    <div style="font-size:14px; font-weight:600; color:var(--navy); margin-bottom:2px;">iPhone 14</div>
                                    <div style="font-size:12px; color:var(--text-muted);">London, UK • Safari</div>
                                </div>
                            </div>
                            <div style="display:flex; align-items:center; gap:10px;">
                                <span style="color:var(--text-muted); font-size:12px;">2 hours ago</span>
                                <i class="fa-solid fa-ellipsis-vertical" style="color:var(--text-muted); cursor:pointer;"></i>
                            </div>
                        </div>
                    </div>
                    
                    <a href="#" style="font-size:13px; font-weight:600; color:var(--primary); text-decoration:none; display:flex; align-items:center; justify-content:space-between; margin-top:10px;">
                        View All Sessions <i class="fa-solid fa-arrow-right"></i>
                    </a>
                </div>
            </div>
        </div>
    `;

    dashboardContent.innerHTML = html;
}


function renderSupportTicketsPage() {
    const dashboardContent = document.getElementById("support-tickets-dashboard-content");
    if (!dashboardContent) return;

    const userMobile = sessionStorage.getItem('userMobile');
    if (!userMobile) {
        const sidebar = document.querySelector('.dashboard-sidebar');
        const layout = document.querySelector('.dashboard-layout');
        if (sidebar) sidebar.style.display = 'none';
        if (layout) layout.style.gridTemplateColumns = '1fr';

        dashboardContent.innerHTML = `
            <div style="background: var(--white); border: 1px solid var(--border); border-radius: 16px; padding: 60px 40px; text-align: center; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                <i class="fa-solid fa-lock" style="font-size: 56px; color: var(--border); margin-bottom: 25px;"></i>
                <h2 style="color: var(--navy); margin-bottom: 12px; font-size:24px;">Login Required</h2>
                <p style="color: var(--text-muted); margin-bottom: 30px; font-size:15px; max-width:400px; margin-left:auto; margin-right:auto;">You must be logged in to view your support tickets. Please login with your mobile number.</p>
                <button class="btn-login" style="padding: 12px 30px; font-size: 16px; border-radius: 10px;" onclick="document.getElementById('loginModalOverlay').classList.add('active')">
                    <i class="fa-solid fa-arrow-right-to-bracket" style="margin-right:8px;"></i> Login Now
                </button>
            </div>
        `;
        return;
    }

    let mockTickets = [];
    try {
        const stored = localStorage.getItem("softhub_tickets");
        if (stored) {
            mockTickets = JSON.parse(stored);
        } else {
            if (localStorage.getItem('userSiteCleared') === 'true') {
                mockTickets = [];
            } else {
                mockTickets = [
                    { id: "#TIC-1024", subject: "License key not working for Office 2021", category: "Technical Support", status: "Open", date: "10 May 2026, 14:30", iconColor: "#eab308", iconBg: "#fefce8" },
                    { id: "#TIC-1023", subject: "Double charge on my credit card", category: "Billing Issue", status: "Open", date: "09 May 2026, 09:15", iconColor: "#ef4444", iconBg: "#fef2f2" },
                    { id: "#TIC-0985", subject: "How to download older version of Photoshop?", category: "General Inquiry", status: "Closed", date: "15 Apr 2026, 11:20", iconColor: "#64748b", iconBg: "#f1f5f9" },
                    { id: "#TIC-0842", subject: "Refund request for Kaspersky", category: "Refunds", status: "Closed", date: "02 Mar 2026, 16:45", iconColor: "#64748b", iconBg: "#f1f5f9" }
                ];
                localStorage.setItem("softhub_tickets", JSON.stringify(mockTickets));
            }
        }
    } catch(e) {}

    const totalTickets = mockTickets.length;
    const openTickets = mockTickets.filter(t => t.status === "Open").length;
    const closedTickets = mockTickets.filter(t => t.status === "Closed").length;
    const avgResponse = totalTickets > 0 ? "4 Hrs" : "N/A";

    let html = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:30px;">
            <div>
                <h1 style="color: var(--navy); font-size: 28px; margin-bottom: 8px;">Support Tickets</h1>
                <p style="color: var(--text-muted); font-size: 15px;">Manage your support requests and get help</p>
            </div>
            <button class="btn-login" style="padding: 10px 20px; border-radius: 8px; font-weight: 500;" onclick="window.createNewTicketPrompt()">
                <i class="fa-solid fa-plus" style="margin-right: 8px;"></i> Create New Ticket
            </button>
        </div>
        
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px;">
            <div style="display:flex; align-items:center; gap: 15px; padding: 20px; border: 1px solid var(--border); border-radius: 12px; background: var(--white); box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                <div style="width: 50px; height: 50px; border-radius: 12px; display:flex; align-items:center; justify-content:center; font-size: 20px; background: #eff6ff; color: #3b82f6;"><i class="fa-solid fa-ticket"></i></div>
                <div>
                    <div style="font-size:13px; font-weight:600; color:var(--navy); margin-bottom:4px;">Total Tickets</div>
                    <div style="font-size:24px; font-weight:700; color:var(--navy); margin-bottom:4px;">${totalTickets}</div>
                    <div style="font-size:12px; color:var(--text-muted);">All time</div>
                </div>
            </div>
            <div style="display:flex; align-items:center; gap: 15px; padding: 20px; border: 1px solid var(--border); border-radius: 12px; background: var(--white); box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                <div style="width: 50px; height: 50px; border-radius: 12px; display:flex; align-items:center; justify-content:center; font-size: 20px; background: #fff7ed; color: #f97316;"><i class="fa-solid fa-envelope-open-text"></i></div>
                <div>
                    <div style="font-size:13px; font-weight:600; color:var(--navy); margin-bottom:4px;">Open Tickets</div>
                    <div style="font-size:24px; font-weight:700; color:var(--navy); margin-bottom:4px;">${openTickets}</div>
                    <div style="font-size:12px; color:var(--text-muted);">Needs attention</div>
                </div>
            </div>
            <div style="display:flex; align-items:center; gap: 15px; padding: 20px; border: 1px solid var(--border); border-radius: 12px; background: var(--white); box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                <div style="width: 50px; height: 50px; border-radius: 12px; display:flex; align-items:center; justify-content:center; font-size: 20px; background: #f0fdf4; color: #22c55e;"><i class="fa-solid fa-circle-check"></i></div>
                <div>
                    <div style="font-size:13px; font-weight:600; color:var(--navy); margin-bottom:4px;">Closed Tickets</div>
                    <div style="font-size:24px; font-weight:700; color:var(--navy); margin-bottom:4px;">${closedTickets}</div>
                    <div style="font-size:12px; color:var(--text-muted);">Resolved issues</div>
                </div>
            </div>
            <div style="display:flex; align-items:center; gap: 15px; padding: 20px; border: 1px solid var(--border); border-radius: 12px; background: var(--white); box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                <div style="width: 50px; height: 50px; border-radius: 12px; display:flex; align-items:center; justify-content:center; font-size: 20px; background: #faf5ff; color: #a855f7;"><i class="fa-regular fa-clock"></i></div>
                <div>
                    <div style="font-size:13px; font-weight:600; color:var(--navy); margin-bottom:4px;">Avg Response</div>
                    <div style="font-size:24px; font-weight:700; color:var(--navy); margin-bottom:4px;">${avgResponse}</div>
                    <div style="font-size:12px; color:var(--text-muted);">Estimated time</div>
                </div>
            </div>
        </div>

        <div style="background: var(--white); border: 1px solid var(--border); border-radius: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.02); overflow: hidden; margin-bottom: 20px;">
            <div style="display:flex; gap: 30px; padding: 0 25px; border-bottom: 1px solid var(--border); overflow-x:auto;">
                <div style="padding: 20px 0; border-bottom: 2px solid var(--primary); color: var(--primary); font-weight:600; cursor:pointer; white-space:nowrap;">All Tickets (${totalTickets})</div>
                <div style="padding: 20px 0; color: var(--text-muted); font-weight:500; cursor:pointer; white-space:nowrap; border-bottom: 2px solid transparent;">Open (${openTickets})</div>
                <div style="padding: 20px 0; color: var(--text-muted); font-weight:500; cursor:pointer; white-space:nowrap; border-bottom: 2px solid transparent;">Closed (${closedTickets})</div>
            </div>

            <div>
    `;

    if (totalTickets === 0) {
        html += `
            <div style="text-align:center; padding:40px; color:var(--text-muted);">
                <i class="fa-solid fa-ticket" style="font-size:32px; margin-bottom:15px; opacity:0.5;"></i>
                <p>No support tickets found.</p>
            </div>
        `;
    } else {
        mockTickets.forEach((ticket, idx) => {
        const isLast = idx === mockTickets.length - 1;
        const borderBottom = isLast ? '' : 'border-bottom: 1px solid var(--border);';
        
        let statusBadge = '';
        if (ticket.status === 'Open') {
            statusBadge = '<span style="display:inline-block; padding:4px 10px; background:#fefce8; color:#eab308; font-size:12px; font-weight:600; border-radius:6px; border:1px solid #fef08a;">Open</span>';
        } else {
            statusBadge = '<span style="display:inline-block; padding:4px 10px; background:#f1f5f9; color:#64748b; font-size:12px; font-weight:600; border-radius:6px; border:1px solid #e2e8f0;">Closed</span>';
        }

        html += `
            <div style="display:flex; align-items:center; justify-content:space-between; padding: 25px; ${borderBottom} gap: 20px;">
                <div style="display:flex; align-items:flex-start; gap: 15px; flex: 2; min-width: 250px;">
                    <div style="width: 44px; height: 44px; background: ${ticket.iconBg}; color: ${ticket.iconColor}; border-radius: 8px; display:flex; align-items:center; justify-content:center; font-size: 18px; flex-shrink: 0;">
                        <i class="fa-solid fa-clipboard-question"></i>
                    </div>
                    <div>
                        <h4 style="color: var(--navy); font-size: 15px; font-weight: 600; margin: 0 0 6px 0;">${ticket.subject}</h4>
                        <div style="font-size: 13px; color: var(--text-muted); display:flex; align-items:center; gap:8px;">
                            <span style="font-weight:600; color:var(--primary);">${ticket.id}</span>
                            <span>&bull;</span>
                            <span>${ticket.category}</span>
                        </div>
                    </div>
                </div>
                
                <div style="flex: 1; min-width: 100px;">
                    <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 4px;">Status</div>
                    ${statusBadge}
                </div>

                <div style="flex: 1; min-width: 140px;">
                    <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 4px;">Last Updated</div>
                    <div style="font-size: 13px; font-weight: 500; color: var(--navy);">${ticket.date}</div>
                </div>
                
                <div>
                    <button onclick="showToast('Viewing ticket details...')" style="padding:8px 16px; background:transparent; border:1px solid var(--border); color:var(--navy); font-size:13px; font-weight:600; border-radius:6px; cursor:pointer; transition:0.2s; display:flex; align-items:center; gap:6px;" onmouseover="this.style.borderColor='var(--primary)'; this.style.color='var(--primary)';" onmouseout="this.style.borderColor='var(--border)'; this.style.color='var(--navy)';">
                        <i class="fa-regular fa-eye"></i> View
                    </button>
                </div>
            </div>
        `;
    });
    }

    html += `
            </div>
        </div>

        <div style="background: #eff6ff; border: 1px dashed #93c5fd; border-radius: 8px; padding: 20px; display:flex; align-items:center; justify-content:center; gap: 10px; color: #1e40af; font-size: 14px; font-weight: 500;">
            <i class="fa-solid fa-headset" style="font-size: 18px;"></i>
            <span>Need more help? Our support team is available 24/7.</span>
            <a href="#" style="color:#2563eb; font-weight:600; text-decoration:underline; margin-left:10px;">Contact Us Directly</a>
        </div>
    `;

    dashboardContent.innerHTML = html;
}

// Global Toast System
window.showToast = function(message, type = 'success') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = 'toast-notification ' + type;
    
    let iconClass = 'fa-circle-info';
    if(type === 'success') iconClass = 'fa-circle-check';
    if(type === 'error') iconClass = 'fa-circle-xmark';

    toast.innerHTML = '<i class="fa-solid ' + iconClass + '"></i> <span>' + message + '</span>';
    container.appendChild(toast);

    // Trigger animation
    setTimeout(() => toast.classList.add('show'), 10);

    // Remove after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 3000);
};

window.createNewTicketPrompt = function() {
    let overlay = document.getElementById("createTicketModalOverlay");
    if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "createTicketModalOverlay";
        overlay.className = "modal-overlay";
        overlay.innerHTML = `
            <div class="login-modal">
                <button class="close-modal" id="closeCreateTicketModal"><i class="fa-solid fa-xmark"></i></button>
                <div class="login-header">
                    <h2>Create Support Ticket</h2>
                    <p>Describe your issue and select a category</p>
                </div>
                <form id="createTicketForm">
                    <div class="input-wrapper floating-group">
                        <input type="text" id="ticketSubject" class="custom-input" placeholder=" " required style="width:100%; height:45px; border-radius:8px; border:1px solid var(--border); padding: 0 15px; font-size:14px; outline:none;">
                        <label class="floating-label" style="position: absolute; left: 15px; top: 50%; transform: translateY(-50%); background: white; padding: 0 5px; color: var(--text-muted); transition: 0.2s; pointer-events: none;">Subject / Issue Description</label>
                    </div>
                    <div class="input-wrapper" style="margin-top: 20px;">
                        <label style="font-size: 13px; font-weight: 600; color: var(--navy); margin-bottom: 8px; display: block;">Category</label>
                        <select id="ticketCategory" class="custom-input" style="cursor: pointer; width: 100%; height: 45px; border-radius: 8px; border: 1px solid var(--border); padding: 0 15px; font-size: 14px; background: white; outline:none;" required>
                            <option value="Technical Support">Technical Support</option>
                            <option value="Billing Issue">Billing Issue</option>
                            <option value="Refunds">Refunds</option>
                            <option value="General Inquiry">General Inquiry</option>
                        </select>
                    </div>
                    <button type="submit" class="full-width-btn" style="background: var(--primary); margin-top: 25px;">Submit Ticket</button>
                </form>
            </div>
        `;
        document.body.appendChild(overlay);

        // Setup events
        const closeBtn = document.getElementById("closeCreateTicketModal");
        closeBtn.addEventListener("click", () => {
            overlay.classList.remove("active");
        });

        overlay.addEventListener("click", (e) => {
            if (e.target === overlay) {
                overlay.classList.remove("active");
            }
        });

        const form = document.getElementById("createTicketForm");
        form.addEventListener("submit", (e) => {
            e.preventDefault();
            const subject = document.getElementById("ticketSubject").value.trim();
            const category = document.getElementById("ticketCategory").value;

            if (!subject) return;

            // Load existing
            let tickets = [];
            try {
                const stored = localStorage.getItem("softhub_tickets");
                if (stored) tickets = JSON.parse(stored);
            } catch(e) {}

            // Generate Ticket ID (#TIC-XXXX)
            let newId = "";
            let unique = false;
            while(!unique) {
                const rand = Math.floor(1000 + Math.random() * 9000);
                newId = `#TIC-${rand}`;
                if (!tickets.some(t => t.id === newId)) unique = true;
            }

            // Assign colors based on category
            let iconColor = "#64748b";
            let iconBg = "#f1f5f9";
            if (category === "Technical Support") {
                iconColor = "#eab308";
                iconBg = "#fefce8";
            } else if (category === "Billing Issue") {
                iconColor = "#ef4444";
                iconBg = "#fef2f2";
            } else if (category === "Refunds") {
                iconColor = "#3b82f6";
                iconBg = "#eff6ff";
            }

            // Date formatting
            const now = new Date();
            const day = now.getDate().toString().padStart(2, '0');
            const month = now.toLocaleString('default', { month: 'short' });
            const year = now.getFullYear();
            let hours = now.getHours();
            const minutes = now.getMinutes().toString().padStart(2, '0');
            const ampm = hours >= 12 ? 'PM' : 'AM';
            hours = hours % 12;
            hours = hours ? hours : 12;
            const dateStr = `${day} ${month} ${year}, ${hours.toString().padStart(2, '0')}:${minutes} ${ampm}`;

            // Add new ticket
            const newTicket = {
                id: newId,
                subject: subject,
                category: category,
                status: "Open",
                date: dateStr,
                iconColor: iconColor,
                iconBg: iconBg
            };

            tickets.unshift(newTicket); // Newest first
            localStorage.setItem("softhub_tickets", JSON.stringify(tickets));

            // Reset & Close
            form.reset();
            const inputGroup = form.querySelector(".floating-group");
            if (inputGroup) inputGroup.classList.remove("has-value");
            overlay.classList.remove("active");

            // Refresh UI
            renderSupportTicketsPage();
            showToast("Ticket created successfully!", "success");
        });

        // Floating label style adjustments on focus/input for dynamic form
        const ticketInput = document.getElementById("ticketSubject");
        const group = ticketInput.closest(".floating-group");
        if (group) {
            const label = group.querySelector("label");
            
            // Stylistic behavior for floating label
            const activateLabel = () => {
                label.style.top = "0";
                label.style.fontSize = "12px";
                label.style.color = "var(--primary)";
            };

            const deactivateLabel = () => {
                if (ticketInput.value.trim() === '') {
                    label.style.top = "50%";
                    label.style.fontSize = "14px";
                    label.style.color = "var(--text-muted)";
                } else {
                    label.style.top = "0";
                    label.style.fontSize = "12px";
                    label.style.color = "var(--text-muted)";
                }
            };

            ticketInput.addEventListener("focus", activateLabel);
            ticketInput.addEventListener("blur", deactivateLabel);
            ticketInput.addEventListener("input", () => {
                if (ticketInput.value.trim() !== '') {
                    group.classList.add('has-value');
                } else {
                    group.classList.remove('has-value');
                }
            });
        }
    }

    // Clear previous input values
    const subInput = document.getElementById("ticketSubject");
    if (subInput) {
        subInput.value = "";
        const group = subInput.closest(".floating-group");
        if (group) {
            const label = group.querySelector("label");
            if (label) {
                label.style.top = "50%";
                label.style.fontSize = "14px";
                label.style.color = "var(--text-muted)";
            }
            group.classList.remove('has-value');
        }
    }

    // Display modal
    overlay.classList.add("active");
};
