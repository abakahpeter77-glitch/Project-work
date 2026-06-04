const products = [
    { id: 1, name: 'Minimal Everyday Bag', price: 42, image: 'product1.png' },
    { id: 2, name: 'Wireless Earbuds', price: 69, image: 'product2.png' },
    { id: 3, name: 'Smart Notebook', price: 28, image: 'product3.png' },
    { id: 4, name: 'Compact Speaker', price: 55, image: 'product4.png' },
    { id: 5, name: 'Daily Journal', price: 25, image: 'product5.png' },
    { id: 6, name: 'Travel Tech Kit', price: 78, image: 'product6.png' },
];

let cart = [];
let user = { name: '', email: '', phone: '' };

const cartCountEl = document.querySelector('.cart-count');
const cartButton = document.querySelector('.cart-button');
const cartPreviewEl = document.querySelector('.cart-preview');
const cartModal = document.getElementById('cart-modal');
const summaryModal = document.getElementById('summary-modal');
const cartItemsEl = document.querySelector('.cart-items');
const totalAmountEl = document.querySelector('.total-amount');
const closeCartButton = document.querySelector('.modal-close');
const continueShoppingButton = document.querySelector('.continue-shopping');
const checkoutButton = document.querySelector('.checkout-button');
const summaryMessage = document.querySelector('.summary-message');
const orderSummaryEl = document.querySelector('.order-summary');
const closeSummaryButton = document.querySelector('.close-summary');

const nameInput = document.getElementById('customer-name');
const emailInput = document.getElementById('customer-email');
const phoneInput = document.getElementById('customer-phone');
const nameError = document.getElementById('name-error');
const emailError = document.getElementById('email-error');
const phoneError = document.getElementById('phone-error');

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\d{10,15}$/;

function formatCurrency(value) {
    return `₵${value.toFixed(2)}`;
}

function updateCartCount() {
    cartCountEl.textContent = cart.length;
}

function findProductById(id) {
    return products.find((product) => product.id === id);
}

function isInCart(id) {
    return cart.some((item) => item.id === id);
}

function updateProductButtons() {
    document.querySelectorAll('.cart-action-button').forEach((button) => {
        const id = Number(button.dataset.productId);
        const inCart = isInCart(id);
        button.textContent = inCart ? 'Remove from Cart' : 'Add to cart';
        button.classList.toggle('button-primary', inCart);
        button.classList.toggle('button-secondary', !inCart);
    });
}

function updateTotal() {
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    totalAmountEl.textContent = formatCurrency(total);
    return total;
}

function renderCartItems() {
    if (cart.length === 0) {
        cartItemsEl.innerHTML = '<p class="empty-cart">Your cart is empty.</p>';
        return;
    }

    cartItemsEl.innerHTML = cart
        .map((item) => {
            return `
                <div class="cart-item" data-cart-id="${item.id}">
                    <img src="${item.image}" alt="${item.name}" />
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p>Unit price: ${formatCurrency(item.price)}</p>
                        <div class="quantity-controls">
                            <button class="quantity-control quantity-decrease" type="button" aria-label="Decrease quantity">−</button>
                            <span>${item.quantity}</span>
                            <button class="quantity-control quantity-increase" type="button" aria-label="Increase quantity">+</button>
                        </div>
                        <p class="item-total">Total: ${formatCurrency(item.price * item.quantity)}</p>
                        <button class="remove-item" type="button">Remove</button>
                    </div>
                </div>
            `;
        })
        .join('');
}

function addItemToCart(id) {
    const product = findProductById(id);
    if (!product) return;

    const existing = cart.find((item) => item.id === id);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCartState();
}

function removeItemFromCart(id) {
    cart = cart.filter((item) => item.id !== id);
    updateCartState();
}

function changeItemQuantity(id, delta) {
    const item = cart.find((product) => product.id === id);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity < 1) {
        removeItemFromCart(id);
        return;
    }

    updateCartState();
}

function updateCartState() {
    updateCartCount();
    updateTotal();
    renderCartItems();
    updateProductButtons();
    renderCartPreview();
}

function renderCartPreview() {
    if (!cartPreviewEl) return;
    if (cart.length === 0) {
        cartPreviewEl.innerHTML = '<p class="empty-preview" style="margin:0;padding:0.5rem;color:var(--muted)">Your cart is empty.</p>';
        return;
    }

    cartPreviewEl.innerHTML = cart
        .map((item) => {
            return `
                <div class="preview-item">
                    <img src="${item.image}" alt="${item.name}" />
                    <div class="name">${item.name}</div>
                    <div class="qty">x${item.quantity}</div>
                </div>
            `;
        })
        .join('');
}

function showCartPreview() {
    if (!cartPreviewEl) return;
    cartPreviewEl.classList.remove('hidden');
    cartPreviewEl.classList.add('visible');
    cartPreviewEl.setAttribute('aria-hidden', 'false');
}

function hideCartPreview() {
    if (!cartPreviewEl) return;
    cartPreviewEl.classList.add('hidden');
    cartPreviewEl.classList.remove('visible');
    cartPreviewEl.setAttribute('aria-hidden', 'true');
}

function openCart() {
    cartModal.classList.remove('hidden');
}

function closeCart() {
    cartModal.classList.add('hidden');
}

function openSummary() {
    summaryModal.classList.remove('hidden');
}

function closeSummary() {
    summaryModal.classList.add('hidden');
}

function validateField(input, errorElement) {
    const value = input.value.trim();
    let message = '';

    if (!value) {
        message = 'This field is required.';
    } else if (input === emailInput && !emailPattern.test(value)) {
        message = 'Enter a valid email address.';
    } else if (input === phoneInput && !phonePattern.test(value)) {
        message = 'Enter a valid phone number (10-15 digits).';
    }

    if (message) {
        input.classList.add('invalid');
        errorElement.textContent = message;
        return false;
    }

    input.classList.remove('invalid');
    errorElement.textContent = '';
    return true;
}

function validateForm() {
    const validName = validateField(nameInput, nameError);
    const validEmail = validateField(emailInput, emailError);
    const validPhone = validateField(phoneInput, phoneError);

    if (validName && validEmail && validPhone) {
        user = {
            name: nameInput.value.trim(),
            email: emailInput.value.trim(),
            phone: phoneInput.value.trim(),
        };
        return true;
    }

    return false;
}

function handlePaymentSuccess(reference) {
    const orderSummary = [...cart];
    const orderUser = { ...user };

    summaryMessage.textContent = `Thank you, ${orderUser.name || 'customer'}! Your payment was successful.`;

    if (!orderSummary.length) {
        orderSummaryEl.innerHTML = '<li>No items were found in this order.</li>';
    } else {
        orderSummaryEl.innerHTML = orderSummary
            .map((item) => `<li><strong>${item.quantity} x</strong> ${item.name}</li>`)
            .join('');
    }

    cart = [];
    updateCartState();
    closeCart();
    openSummary();
}

function startCheckout() {
    if (cart.length === 0) {
        alert('Add products to your cart before checking out.');
        return;
    }

    if (!validateForm()) {
        return;
    }

    const total = updateTotal();
    const amountInKobo = Math.round(total * 100);
    const paystackPublicKey = 'pk_test_97fc2d90a663f8ee6a7c20ebfa608c1b4e89ce2c';

    if (typeof PaystackPop === 'undefined') {
        alert('Paystack is not available. Your purchase will be simulated.');
        handlePaymentSuccess({ reference: `SIMULATED-${Date.now()}` });
        return;
    }

    try {
        const handler = PaystackPop.setup({
            key: paystackPublicKey,
            email: user.email,
            amount: amountInKobo,
            currency: 'GHS',
            metadata: {
                custom_fields: [
                    { display_name: 'Name', value: user.name },
                    { display_name: 'Phone', value: user.phone },
                ],
            },
            callback(response) {
                handlePaymentSuccess(response?.reference || `PAYSTACK-${Date.now()}`);
            },
            onClose() {
                console.log('Payment window closed.');
            },
        });

        if (!handler || typeof handler.openIframe !== 'function') {
            throw new Error('Paystack iframe handler is unavailable.');
        }

        handler.openIframe();
    } catch (error) {
        console.error('Paystack checkout failed:', error);
        alert('Paystack could not be opened. Please refresh and try again.');
    }
}

document.querySelectorAll('.cart-action-button').forEach((button) => {
    button.addEventListener('click', () => {
        const productId = Number(button.dataset.productId);
        if (isInCart(productId)) {
            removeItemFromCart(productId);
        } else {
            addItemToCart(productId);
        }
    });
});

cartButton.addEventListener('click', () => {
    openCart();
});

 //show preview on hover, keep visible when pointer over preview
cartButton.addEventListener('mouseenter', showCartPreview);
cartButton.addEventListener('mouseleave', () => {
    setTimeout(() => {
        if (!cartPreviewEl || !cartPreviewEl.matches(':hover')) hideCartPreview();
    }, 150);
});

if (cartPreviewEl) {
    cartPreviewEl.addEventListener('mouseenter', showCartPreview);
    cartPreviewEl.addEventListener('mouseleave', hideCartPreview);
}

closeCartButton.addEventListener('click', closeCart);
continueShoppingButton.addEventListener('click', closeCart);
checkoutButton.addEventListener('click', startCheckout);
closeSummaryButton.addEventListener('click', () => {
    closeSummary();
    window.location.reload();
});

cartModal.addEventListener('click', (event) => {
    if (event.target === cartModal) {
        closeCart();
    }
});

cartItemsEl.addEventListener('click', (event) => {
    const cartItemElement = event.target.closest('[data-cart-id]');
    if (!cartItemElement) return;

    const productId = Number(cartItemElement.dataset.cartId);

    if (event.target.classList.contains('quantity-increase')) {
        changeItemQuantity(productId, 1);
    }

    if (event.target.classList.contains('quantity-decrease')) {
        changeItemQuantity(productId, -1);
    }

    if (event.target.classList.contains('remove-item')) {
        removeItemFromCart(productId);
    }
});

[nameInput, emailInput, phoneInput].forEach((input) => {
    const errorElement = input === nameInput ? nameError : input === emailInput ? emailError : phoneError;
    input.addEventListener('blur', () => validateField(input, errorElement));
});

updateCartState();
