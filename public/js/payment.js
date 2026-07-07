        // Cart is already declared in home.js
        let appliedDiscount = 0;
        let baseSubtotal = 0;

        document.addEventListener("DOMContentLoaded", () => {
            if (cart.length === 0) {
                showToast("Your cart is empty. Redirecting to home.");
                setTimeout(() => {
                    window.location.href = "/";
                }, 1500);
                return;
            }

            // Populate User Mobile
            const userMobile = sessionStorage.getItem('userMobile');
            if (userMobile) {
                document.getElementById('display-user-mobile').value = userMobile; // Note it's an input now
            } else {
                document.getElementById('display-user-mobile').value = "aryanverma@email.com";
            }

            // Dynamically populate coupon list select from localStorage
            const couponSelect = document.getElementById("couponInput");
            if (couponSelect) {
                let promoList = [];
                const STORAGE_KEY = 'softhub_promoList';
                try {
                    const stored = localStorage.getItem(STORAGE_KEY);
                    if (stored) {
                        promoList = JSON.parse(stored);
                    } else {
                        const DEFAULT_PROMOS = [
                            { code: "NEWUSER20",  discount: "20%",   status: "Active",   expiry: "31 Dec, 2026" },
                            { code: "SUMMER10",   discount: "10%",   status: "Active",   expiry: "30 Sep, 2026" },
                            { code: "FESTIVAL50", discount: "50%",   status: "Inactive", expiry: "01 Jan, 2026" },
                            { code: "FLAT500",    discount: "₹500",  status: "Active",   expiry: "15 Aug, 2026" }
                        ];
                        localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_PROMOS));
                        promoList = DEFAULT_PROMOS;
                    }
                } catch(e) {}

                // Clear existing except first option
                couponSelect.innerHTML = '<option value="">Select a coupon code</option>';
                promoList.forEach(promo => {
                    if (promo.status === "Active") {
                        const option = document.createElement("option");
                        option.value = promo.code;
                        option.textContent = `${promo.code} (${promo.discount} Off)`;
                        couponSelect.appendChild(option);
                    }
                });
            }

            renderSummary();

            // Auto apply the first active coupon code for demo
            setTimeout(() => {
                if (couponSelect && couponSelect.options.length > 1) {
                    couponSelect.selectedIndex = 1;
                    applyCoupon();
                }
            }, 500);
        });

        function renderSummary() {
            const itemsContainer = document.getElementById("checkout-items");
            baseSubtotal = 0;
            let html = "";

            cart.forEach(item => {
                baseSubtotal += item.price;
                
                const { hasIcon, iconHtml: iconStr } = getSoftwareIconHtml(item);

                html += `
                    <div class="s-item">
                        <div class="s-item-icon" style="background:${item.iconColor || '#f8fafc'}; overflow:hidden; ${hasIcon ? 'padding: 0;' : ''}">
                            ${iconStr}
                        </div>
                        <div class="s-item-details">
                            <div class="s-item-header">
                                <div class="s-item-name">${item.name}</div>
                                <div class="s-item-price">₹${item.price}</div>
                            </div>
                            <div class="s-item-desc">1 PC / Lifetime License</div>
                        </div>
                    </div>
                `;
            });

            itemsContainer.innerHTML = html;
            updateTotals();
        }

        function updateTotals() {
            const tax = Math.round((baseSubtotal - appliedDiscount) * 0.18);
            const total = (baseSubtotal - appliedDiscount) + tax;

            document.getElementById("summary-subtotal").textContent = `₹${baseSubtotal}`;
            document.getElementById("summary-tax").textContent = `₹${tax}`;
            document.getElementById("summary-total").textContent = `₹${total}`;
            document.getElementById("btn-pay-text").textContent = `Pay Securely ₹${total}`;

            if (appliedDiscount > 0) {
                document.getElementById("discount-row").style.display = "flex";
                document.getElementById("savings-badge").style.display = "inline-block";
                document.getElementById("summary-discount").textContent = `-₹${appliedDiscount}`;
                document.getElementById("saved-amount").textContent = `₹${appliedDiscount}`;
            } else {
                document.getElementById("discount-row").style.display = "none";
                document.getElementById("savings-badge").style.display = "none";
            }
        }

        function applyCoupon() {
            const input = document.getElementById("couponInput").value.trim().toUpperCase();
            
            if (!input) {
                appliedDiscount = 0;
                updateTotals();
                return;
            }

            // Get promos from local storage
            let promoList = [];
            const STORAGE_KEY = 'softhub_promoList';
            try {
                const stored = localStorage.getItem(STORAGE_KEY);
                if (stored) {
                    promoList = JSON.parse(stored);
                }
            } catch(e) {}

            // Find matching promo code
            const matchedPromo = promoList.find(p => p.code.toUpperCase() === input);

            if (matchedPromo) {
                if (matchedPromo.status !== "Active") {
                    showToast("This coupon code is inactive.", "error");
                    return;
                }

                const discountStr = matchedPromo.discount;
                if (discountStr.endsWith('%')) {
                    const pct = parseInt(discountStr) / 100;
                    appliedDiscount = Math.round(baseSubtotal * pct);
                } else {
                    const val = parseInt(discountStr.replace(/[^0-9]/g, ''));
                    appliedDiscount = isNaN(val) ? 0 : val;
                }

                document.getElementById("discount-code").textContent = matchedPromo.code;
                showToast(`Coupon '${matchedPromo.code}' applied successfully! You saved ₹${appliedDiscount}.`, "success");
            } else {
                showToast("Invalid coupon code.", "error");
                return;
            }
            
            updateTotals();
        }

        function enablePaymentSection() {
            const emailInput = document.getElementById('user-email-input');
            const email = emailInput.value.trim();
            if(!email || !email.includes('@')) {
                showToast("Please enter a valid email address.");
                emailInput.focus();
                return;
            }
            
            emailInput.readOnly = true;
            emailInput.style.background = '#f8fafc';
            emailInput.style.color = 'var(--text-muted)';
            emailInput.style.cursor = 'not-allowed';
            
            document.getElementById('continue-btn-container').innerHTML = '<span style="color:var(--primary); font-weight:700; font-size:14px;"><i class="fa-solid fa-circle-check"></i> Email Verified</span>';
            
            const pmContainer = document.getElementById('payment-method-container');
            pmContainer.style.opacity = '1';
            pmContainer.style.pointerEvents = 'auto';
        }

        // Accordion selection logic
        function selectPayment(element, method) {
            const e = window.event;
            if (e && e.target.closest('.pm-body')) {
                return; // Ignore clicks inside the body (like inputs)
            }

            if (element.classList.contains('active')) {
                element.classList.remove('active');
                document.querySelector('.payment-container').dataset.selectedMethod = '';
                document.getElementById('summary-tax-row').style.display = 'none';
                document.getElementById('summary-total-row').style.display = 'none';
                document.getElementById('pay-button-container').style.display = 'none';
                return;
            }

            document.querySelectorAll('.pm-option').forEach(el => {
                el.classList.remove('active');
            });
            element.classList.add('active');
            // Store selected method in dataset
            document.querySelector('.payment-container').dataset.selectedMethod = method;
            
            // Show Order Summary Totals & Pay button
            document.getElementById('summary-tax-row').style.display = 'flex';
            document.getElementById('summary-total-row').style.display = 'flex';
            document.getElementById('pay-button-container').style.display = 'flex';
        }

        // Process payment mock
        function processPayment(btn) {
            const emailInput = document.getElementById('user-email-input').value.trim();
            const methodStr = document.querySelector('.payment-container').dataset.selectedMethod;

            if (!emailInput) {
                showToast("Please enter your email address to continue.");
                return;
            }

            if (!methodStr) {
                showToast("Please select a payment method.");
                return;
            }

            btn.classList.add("loading");
            btn.disabled = true;

            setTimeout(() => {
                btn.classList.add("loaded");
                setTimeout(() => {
                    btn.classList.add("finished");
                    setTimeout(() => {
                let paymentIcon = '<i class="fa-brands fa-google-pay"></i>';

                if (methodStr.includes('Card')) paymentIcon = '<i class="fa-brands fa-cc-mastercard"></i>';
                else if (methodStr.includes('Net')) paymentIcon = '<i class="fa-solid fa-building-columns"></i>';
                else if (methodStr.includes('Wallet')) paymentIcon = '<i class="fa-solid fa-wallet"></i>';

                // Get the value from the new input field instead of localstorage directly just in case user edited it
                const userMobile = document.getElementById('display-user-mobile').value || sessionStorage.getItem('userMobile');

                // Format Date like: 20 May 2024\n11:25 AM
                const now = new Date();
                const day = now.getDate().toString().padStart(2, '0');
                const month = now.toLocaleString('default', { month: 'short' });
                const year = now.getFullYear();
                let hours = now.getHours();
                const minutes = now.getMinutes().toString().padStart(2, '0');
                const ampm = hours >= 12 ? 'PM' : 'AM';
                hours = hours % 12;
                hours = hours ? hours : 12;
                const dateStr = `${day} ${month} ${year}`;
                const timeStr = `${hours.toString().padStart(2, '0')}:${minutes} ${ampm}`;

                // Calculate final amount after distributed discount
                const tax = Math.round((baseSubtotal - appliedDiscount) * 0.18);
                const finalTotal = (baseSubtotal - appliedDiscount) + tax;

                // For simplicity, assign total to first item
                const newOrders = cart.map((item, index) => {
                    const orderId = '#SH-ORD-' + year + '-' + Math.floor(10000 + Math.random() * 90000);
                    const statuses = ['Completed', 'Processing'];
                    const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];

                    return {
                        ...item,
                        userMobile: userMobile,
                        orderId: orderId,
                        orderDate: dateStr,
                        orderTime: timeStr,
                        status: randomStatus,
                        paymentMethod: methodStr,
                        paymentIcon: paymentIcon,
                        itemCount: 1,
                        amount: index === 0 ? finalTotal : 0 // attach total bill to first order item for now
                    };
                });

                let orders = JSON.parse(localStorage.getItem("orders")) || [];
                orders = orders.concat(newOrders);
                localStorage.setItem("orders", JSON.stringify(orders));

                localStorage.setItem("cart", JSON.stringify([]));

                showToast("Payment Successful! Your order has been placed.");
                setTimeout(() => {
                    window.location.href = "/orders";
                }, 1000);
                    }, 500); // Wait 0.5s after showing tick mark to redirect
                }, 700); // 0.7s to show tick
            }, 1500); // 1.5s spinning
        }