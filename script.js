
document.addEventListener("DOMContentLoaded", () => {
    // ==========================================
    // ANYORDERS - MAIN JAVASCRIPT
    // ==========================================

    const CART_KEY = "orderallCart";
    const ORDERS_KEY = "orderallOrders";
    const USERS_KEY = "orderallUsers";
    const USER_KEY = "orderallUser";

    const $ = (selector) => document.querySelector(selector);
    const $$ = (selector) => document.querySelectorAll(selector);

    let cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];
    let orders = JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
    let users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    let currentUser = JSON.parse(localStorage.getItem(USER_KEY)) || null;

    // ==========================================
    // HELPER FUNCTIONS
    // ==========================================

    function saveCart() {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        updateCartCount();
    }

    function saveOrders() {
        localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    }

    function saveUsers() {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    function formatPrice(amount) {
        return "₹" + Number(amount).toLocaleString("en-IN");
    }

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    function getImage(card) {
        const image = card.querySelector("img");
        return image ? image.src : "";
    }

    function getCartTotal() {
        return cart.reduce(
            (total, item) => total + item.price * item.quantity,
            0
        );
    }

    function getCartQuantity() {
        return cart.reduce((total, item) => total + item.quantity, 0);
    }

    function updateCartCount() {
        const count = $("#cartCount");
        if (count) count.textContent = getCartQuantity();
    }

    // ==========================================
    // PAGE NAVIGATION
    // ==========================================

    const homeElements = [
        ".hero",
        ".service-shortcuts",
        "#categories",
        "#shopping",
        "#food",
        ".promo-banner"
    ];

    function showHome() {
        homeElements.forEach(selector => {
            const element = $(selector);
            if (element) element.style.display = "";
        });

        [
            "#cartSection",
            "#checkoutSection",
            "#orderConfirmation",
            "#accountSection"
        ].forEach(selector => {
            const element = $(selector);
            if (element) element.style.display = "none";
        });

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function hideHome() {
        homeElements.forEach(selector => {
            const element = $(selector);
            if (element) element.style.display = "none";
        });
    }

    function showPage(pageSelector) {
        hideHome();

        [
            "#cartSection",
            "#checkoutSection",
            "#orderConfirmation",
            "#accountSection"
        ].forEach(selector => {
            const element = $(selector);
            if (element) element.style.display = "none";
        });

        const page = $(pageSelector);
        if (page) {
            page.style.display = "block";
            page.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }

    function scrollToSection(selector) {
        showHome();

        setTimeout(() => {
            const section = $(selector);
            if (section) {
                section.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }
        }, 100);
    }

    // ==========================================
    // ADD PRODUCTS TO CART
    // ==========================================

    function addToCart(item) {
        const existingItem = cart.find(cartItem => cartItem.id === item.id);

        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({
                ...item,
                quantity: 1
            });
        }

        saveCart();
        renderCart();

        alert(item.name + " added to your cart!");
    }

    $$(".product-card").forEach((card, index) => {
        const button = card.querySelector(".add-cart-btn");

        if (!button) return;

        button.addEventListener("click", () => {
            const name = card.querySelector("h3")?.textContent.trim();
            const priceText = card.querySelector(".price strong")?.textContent;
            const price = Number((priceText || "").replace(/[^\d.]/g, ""));

            if (!name || !Number.isFinite(price)) return;

            addToCart({
                id: "product-" + index,
                name,
                price,
                image: getImage(card),
                type: "product"
            });
        });
    });

    // ==========================================
    // ADD FOOD TO CART
    // ==========================================

    $$(".restaurant-card").forEach((card, index) => {
        const button = card.querySelector(".food-cart-btn");

        if (!button) return;

        button.addEventListener("click", () => {
            const name = card.querySelector(".food-name")?.textContent.trim();
            const priceText = card.querySelector(".food-price strong")?.textContent;
            const price = Number((priceText || "").replace(/[^\d.]/g, ""));

            if (!name || !Number.isFinite(price)) return;

            addToCart({
                id: "food-" + index,
                name,
                price,
                image: getImage(card),
                type: "food"
            });
        });
    });

    // ==========================================
    // CART DISPLAY
    // ==========================================

    function renderCart() {
        const cartItems = $("#cartItems");
        const totalItems = $("#cartTotalItems");
        const subtotal = $("#cartSubtotal");
        const total = $("#cartTotal");

        updateCartCount();

        if (!cartItems) return;

        if (cart.length === 0) {
            cartItems.innerHTML = `
                <div class="empty-cart">
                    <h3>Your cart is empty</h3>
                    <p>Add products or food items to get started.</p>
                </div>
            `;
        } else {
            cartItems.innerHTML = cart.map(item => `
                <div class="cart-item">
                    <img
                        src="${escapeHTML(item.image)}"
                        alt="${escapeHTML(item.name)}"
                        class="cart-item-image"
                    >

                    <div class="cart-item-details">
                        <h3>${escapeHTML(item.name)}</h3>
                        <p>${formatPrice(item.price)}</p>

                        <div class="cart-quantity">
                            <button data-action="decrease"
                                data-id="${escapeHTML(item.id)}">−</button>

                            <span>${item.quantity}</span>

                            <button data-action="increase"
                                data-id="${escapeHTML(item.id)}">+</button>
                        </div>
                    </div>

                    <div class="cart-item-right">
                        <strong>
                            ${formatPrice(item.price * item.quantity)}
                        </strong>

                        <button
                            class="remove-cart-item"
                            data-action="remove"
                            data-id="${escapeHTML(item.id)}">
                            Remove
                        </button>
                    </div>
                </div>
            `).join("");
        }

        const amount = getCartTotal();

        if (totalItems) totalItems.textContent = getCartQuantity();
        if (subtotal) subtotal.textContent = formatPrice(amount);
        if (total) total.textContent = formatPrice(amount);
    }

    // Cart quantity and remove buttons
    $("#cartItems")?.addEventListener("click", event => {
        const button = event.target.closest("[data-action]");
        if (!button) return;

        const id = button.dataset.id;
        const action = button.dataset.action;

        const item = cart.find(cartItem => cartItem.id === id);
        if (!item) return;

        if (action === "increase") {
            item.quantity++;
        }

        if (action === "decrease") {
            item.quantity--;

            if (item.quantity <= 0) {
                cart = cart.filter(cartItem => cartItem.id !== id);
            }
        }

        if (action === "remove") {
            cart = cart.filter(cartItem => cartItem.id !== id);
        }

        saveCart();
        renderCart();
    });

    // ==========================================
    // OPEN CART
    // ==========================================

    function openCart() {
        renderCart();
        showPage("#cartSection");
    }

    $("#cartLink")?.addEventListener("click", event => {
        event.preventDefault();
        openCart();
    });

    $("#footerCartLink")?.addEventListener("click", event => {
        event.preventDefault();
        openCart();
    });

    $("#closeCartBtn")?.addEventListener("click", showHome);

    $("#clearCartBtn")?.addEventListener("click", () => {
        if (!cart.length) return;

        if (confirm("Are you sure you want to clear your cart?")) {
            cart = [];
            saveCart();
            renderCart();
        }
    });

    // ==========================================
    // CHECKOUT
    // ==========================================

    $("#checkoutBtn")?.addEventListener("click", () => {
        if (cart.length === 0) {
            alert("Your cart is empty!");
            return;
        }

        const checkoutItems = $("#checkoutOrderItems");
        const checkoutTotal = $("#checkoutTotal");

        if (checkoutItems) {
            checkoutItems.innerHTML = cart.map(item => `
                <div class="checkout-item">
                    <span>${escapeHTML(item.name)} × ${item.quantity}</span>
                    <strong>${formatPrice(item.price * item.quantity)}</strong>
                </div>
            `).join("");
        }

        if (checkoutTotal) {
            checkoutTotal.textContent = formatPrice(getCartTotal());
        }

        showPage("#checkoutSection");
    });

    $("#cancelCheckoutBtn")?.addEventListener("click", openCart);

    $("#checkoutForm")?.addEventListener("submit", event => {
        event.preventDefault();

        if (cart.length === 0) {
            alert("Your cart is empty!");
            openCart();
            return;
        }

        const name = $("#customerName")?.value.trim();
        const phone = $("#customerPhone")?.value.trim();
        const address = $("#customerAddress")?.value.trim();
        const city = $("#customerCity")?.value.trim();
        const state = $("#customerState")?.value.trim();
        const pincode = $("#customerPincode")?.value.trim();
        const payment = $("#paymentMethod")?.value;

        if (!name || !phone || !address || !city || !state || !pincode) {
            alert("Please fill in all delivery details.");
            return;
        }

        if (!/^[6-9]\d{9}$/.test(phone)) {
            alert("Please enter a valid 10-digit Indian mobile number.");
            return;
        }

        if (!/^\d{6}$/.test(pincode)) {
            alert("Please enter a valid 6-digit PIN code.");
            return;
        }

        if (!payment) {
            alert("Please select a payment method.");
            return;
        }

        const order = {
            id: "ORD" + Date.now(),
            email: currentUser?.email || "",
            customerName: name,
            phone,
            address,
            city,
            state,
            pincode,
            date: new Date().toLocaleString("en-IN"),
            items: [...cart],
            total: getCartTotal(),
            payment,
            status: "Order Placed"
        };

        orders.push(order);
        saveOrders();

        $("#orderId").textContent = order.id;
        $("#confirmationCustomer").textContent = name;
        $("#confirmationTotal").textContent = formatPrice(order.total);
        $("#confirmationPayment").textContent = payment;

        cart = [];
        saveCart();
        renderCart();

        $("#checkoutForm").reset();

        showPage("#orderConfirmation");
    });

    // ==========================================
    // ORDER CONFIRMATION
    // ==========================================

    $("#continueShoppingBtn")?.addEventListener("click", showHome);

    $("#viewMyOrdersBtn")?.addEventListener("click", () => {
        if (!currentUser) {
            alert("Please login to view your orders.");
            openAuthModal();
            return;
        }

        openAccount("orders");
    });

    // ==========================================
    // PRODUCT FILTERS
    // ==========================================

    $$(".filter-btn").forEach(button => {
        button.addEventListener("click", () => {
            const category = button.dataset.category;

            $$(".filter-btn").forEach(btn => btn.classList.remove("active"));
            button.classList.add("active");

            $$(".product-card").forEach(card => {
                const dataCategory = card.dataset.category;
                const textCategory = card.querySelector(".product-category")
                    ?.textContent.trim().toLowerCase();

                const matches =
                    category === "all" ||
                    dataCategory === category ||
                    (category === "fashion" && textCategory?.includes("fashion")) ||
                    (category === "home" && textCategory?.includes("home"));

                card.style.display = matches ? "" : "none";
            });
        });
    });

    // ==========================================
    // FOOD FILTERS
    // ==========================================

    $$(".food-filter").forEach(button => {
        button.addEventListener("click", () => {
            const category = button.dataset.foodCategory;

            $$(".food-filter").forEach(btn => btn.classList.remove("active"));
            button.classList.add("active");

            $$(".restaurant-card").forEach(card => {
                const cardCategory = card.dataset.foodCategory;

                card.style.display =
                    category === "all" || category === cardCategory
                        ? ""
                        : "none";
            });
        });
    });

    // ==========================================
    // SEARCH
    // ==========================================

    function performSearch() {
        const input = $("#searchInput");
        if (!input) return;

        const query = input.value.trim().toLowerCase();

        if (!query) {
            alert("Please enter something to search.");
            return;
        }

        showHome();

        let productMatches = 0;
        let foodMatches = 0;

        $$(".product-card").forEach(card => {
            const matches = card.textContent.toLowerCase().includes(query);
            card.style.display = matches ? "" : "none";
            if (matches) productMatches++;
        });

        $$(".restaurant-card").forEach(card => {
            const matches = card.textContent.toLowerCase().includes(query);
            card.style.display = matches ? "" : "none";
            if (matches) foodMatches++;
        });

        if (productMatches > 0) {
            $("#shopping")?.scrollIntoView({ behavior: "smooth" });
        } else if (foodMatches > 0) {
            $("#food")?.scrollIntoView({ behavior: "smooth" });
        } else {
            alert("No products or food items found for: " + query);
        }
    }

    $("#searchButton")?.addEventListener("click", performSearch);

    $("#searchInput")?.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            performSearch();
        }
    });

    // ==========================================
    // HERO BUTTONS
    // ==========================================

    $(".shop-btn")?.addEventListener("click", () => {
        scrollToSection("#shopping");
    });

    $(".food-btn")?.addEventListener("click", () => {
        scrollToSection("#food");
    });

    // ==========================================
    // CATEGORY SHORTCUTS
    // ==========================================

    $$(".category-card").forEach(card => {
        card.addEventListener("click", () => {
            const category = card.textContent.toLowerCase();

            if (category.includes("pizza")) {
                scrollToSection("#food");
                setTimeout(() => {
                    $('.food-filter[data-food-category="pizza"]')?.click();
                }, 200);
            } else if (category.includes("burger")) {
                scrollToSection("#food");
                setTimeout(() => {
                    $('.food-filter[data-food-category="burger"]')?.click();
                }, 200);
            } else {
                scrollToSection("#shopping");

                if (category.includes("fashion")) {
                    $('.filter-btn[data-category="fashion"]')?.click();
                } else if (category.includes("home")) {
                    $('.filter-btn[data-category="home"]')?.click();
                } else if (
                    category.includes("electronic") ||
                    category.includes("computer")
                ) {
                    $('.filter-btn[data-category="electronics"]')?.click();
                }
            }
        });
    });

    // ==========================================
    // LOGIN AND REGISTRATION MODAL
    // ==========================================

    function openAuthModal() {
        const modal = $("#authModal");
        if (!modal) return;

        modal.style.display = "flex";

        if ($("#loginFormContainer")) {
            $("#loginFormContainer").style.display = "block";
        }

        if ($("#registerFormContainer")) {
            $("#registerFormContainer").style.display = "none";
        }
    }

    function closeAuthModal() {
        const modal = $("#authModal");
        if (modal) modal.style.display = "none";
    }

    $("#loginLink")?.addEventListener("click", event => {
        event.preventDefault();
        openAuthModal();
    });

    $("#footerLoginLink")?.addEventListener("click", event => {
        event.preventDefault();
        openAuthModal();
    });

    $("#closeAuthBtn")?.addEventListener("click", closeAuthModal);

    $("#authModal")?.addEventListener("click", event => {
        if (event.target.id === "authModal") {
            closeAuthModal();
        }
    });

    $("#showRegisterBtn")?.addEventListener("click", () => {
        $("#loginFormContainer").style.display = "none";
        $("#registerFormContainer").style.display = "block";
    });

    $("#showLoginBtn")?.addEventListener("click", () => {
        $("#registerFormContainer").style.display = "none";
        $("#loginFormContainer").style.display = "block";
    });

    // ==========================================
    // REGISTER
    // ==========================================

    $("#registerForm")?.addEventListener("submit", event => {
        event.preventDefault();

        const name = $("#registerName").value.trim();
        const email = $("#registerEmail").value.trim().toLowerCase();
        const password = $("#registerPassword").value;
        const confirmPassword = $("#confirmPassword").value;

        if (!name || !email || !password || !confirmPassword) {
            alert("Please complete all registration fields.");
            return;
        }

        if (password.length < 6) {
            alert("Password must contain at least 6 characters.");
            return;
        }

        if (password !== confirmPassword) {
            alert("Passwords do not match.");
            return;
        }

        if (users.some(user => user.email === email)) {
            alert("This email is already registered. Please login.");
            return;
        }

        users.push({ name, email, password });
        saveUsers();

        alert("Registration successful! Please login.");

        $("#registerForm").reset();
        $("#registerFormContainer").style.display = "none";
        $("#loginFormContainer").style.display = "block";

        $("#loginEmail").value = email;
    });

    // ==========================================
    // LOGIN
    // ==========================================

    $("#loginForm")?.addEventListener("submit", event => {
        event.preventDefault();

        const email = $("#loginEmail").value.trim().toLowerCase();
        const password = $("#loginPassword").value;

        const user = users.find(
            registeredUser =>
                registeredUser.email === email &&
                registeredUser.password === password
        );

        if (!user) {
            alert("Incorrect email or password.");
            return;
        }

        currentUser = {
            name: user.name,
            email: user.email
        };

        localStorage.setItem(USER_KEY, JSON.stringify(currentUser));

        closeAuthModal();
        updateProfile();

        alert("Welcome, " + currentUser.name + "!");
    });

    // ==========================================
    // USER PROFILE
    // ==========================================

    function updateProfile() {
        const profileName = $("#profileName");
        const profileEmail = $("#profileEmail");
        const profileAvatar = $("#profileAvatar");
        const profileNameDetails = $("#profileNameDetails");
        const profileEmailDetails = $("#profileEmailDetails");

        if (!currentUser) return;

        if (profileName) profileName.textContent = currentUser.name;
        if (profileEmail) profileEmail.textContent = currentUser.email;

        if (profileAvatar) {
            profileAvatar.textContent = currentUser.name.charAt(0).toUpperCase();
        }

        if (profileNameDetails) {
            profileNameDetails.textContent = currentUser.name;
        }

        if (profileEmailDetails) {
            profileEmailDetails.textContent = currentUser.email;
        }
    }

    function openAccount(tab = "profile") {
        if (!currentUser) {
            alert("Please login to access your account.");
            openAuthModal();
            return;
        }

        updateProfile();
        renderOrders();
        showPage("#accountSection");

        $$(".account-tab").forEach(button => {
            button.classList.toggle("active", button.dataset.tab === tab);
        });

        $$(".account-panel").forEach(panel => {
            panel.style.display =
                panel.id === (tab === "orders" ? "ordersTab" : "profileTab")
                    ? "block"
                    : "none";
        });
    }

    $("#profileLink")?.addEventListener("click", event => {
        event.preventDefault();
        openAccount("profile");
    });

    $("#ordersLink")?.addEventListener("click", event => {
        event.preventDefault();
        openAccount("orders");
    });

    $("#footerOrdersLink")?.addEventListener("click", event => {
        event.preventDefault();
        openAccount("orders");
    });

    // Account tabs
    $$(".account-tab").forEach(button => {
        button.addEventListener("click", () => {
            openAccount(button.dataset.tab);
        });
    });

    // ==========================================
    // MY ORDERS
    // ==========================================

    function renderOrders() {
        const container = $("#myOrdersList");
        if (!container) return;

        const userOrders = currentUser
            ? orders.filter(order => order.email === currentUser.email)
            : [];

        if (userOrders.length === 0) {
            container.innerHTML = `
                <div class="empty-orders">
                    <h3>No orders yet</h3>
                    <p>Your orders will appear here after checkout.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = userOrders.slice().reverse().map(order => `
            <div class="order-card">
                <h3>Order #${escapeHTML(order.id)}</h3>
                <p>Date: ${escapeHTML(order.date)}</p>
                <p>Status: <strong>${escapeHTML(order.status)}</strong></p>
                <p>Total: <strong>${formatPrice(order.total)}</strong></p>

                <div class="order-products">
                    ${order.items.map(item => `
                        <p>
                            ${escapeHTML(item.name)} × ${item.quantity}
                        </p>
                    `).join("")}
                </div>
            </div>
        `).join("");
    }

    // ==========================================
    // LOGOUT
    // ==========================================

    $("#accountLogoutBtn")?.addEventListener("click", () => {
        if (!confirm("Are you sure you want to logout?")) return;

        currentUser = null;
        localStorage.removeItem(USER_KEY);

        alert("You have been logged out.");
        showHome();
    });

    $("#backToHomeBtn")?.addEventListener("click", showHome);


    // Graceful image fallback for unavailable remote images.
    document.querySelectorAll("img").forEach(image => {
        image.addEventListener("error", () => {
            if (image.dataset.fallbackApplied) return;
            image.dataset.fallbackApplied = "true";
            image.src = "https://placehold.co/900x650/f3f4f6/6b7280?text=ANYORDERS";
            image.alt = image.alt || "ANYORDERS item";
        });
    });

    // ==========================================
    // INITIALIZE WEBSITE
    // ==========================================

    updateCartCount();
    renderCart();

    if (currentUser) {
        updateProfile();
    }

    console.log("ANYORDERS website initialized successfully!");
});
