const productState = {
    basePrice: 79.99,
    quantity: 1,
    selectedColor: 'red',
    selectedSize: null,
    productName: "Airforce Running Shoes",
    stock: 3,
    images: {
        red: 'images/red.png',
        blue: 'images/blue.png',
        black: 'images/black.png'
    },
    outOfStock: {
        blue: ['L']
    }
};
console.log(productState)

const elements = {
    mainImage: document.getElementById('mainImage'),
    productName: document.getElementsByClassName('product-name'),
    mainImageContainer: document.querySelector('.main-image-container'),
    thumbnails: document.querySelectorAll('.thumbnail'),
    colorSwatches: document.querySelectorAll('.color-swatch'),
    sizeBtns: document.querySelectorAll('.size-btn'),
    decreaseBtn: document.getElementById('decreaseBtn'),
    increaseBtn: document.getElementById('increaseBtn'),
    quantityDisplay: document.getElementById('quantityDisplay'),
    displayPrice: document.getElementById('displayPrice'),
    totalPrice: document.getElementById('totalPrice'),
    addToCartBtn: document.getElementById('addToCartBtn'),
    cartNotification: document.getElementById('cartNotification'),
    cartPopupOverlay: document.getElementById('cartPopupOverlay'),
    cartPopupContent: document.getElementById('cartPopupContent'),
    cartPopupClose: document.getElementById('cartPopupClose'),
    continueShoppingBtn: document.getElementById('continueShoppingBtn')
};

function updateProductName() {
    for (const el of elements.productName) {
        el.textContent = productState.productName;
    }
}

function loadFromLocalStorage() {
    const saved = localStorage.getItem('airflowProductState');
    if (saved) {
        const savedState = JSON.parse(saved);
        productState.quantity = savedState.quantity || 1;
        productState.selectedColor = savedState.selectedColor || 'red';
        productState.selectedSize = savedState.selectedSize || null;
    }
}

function saveToLocalStorage() {
    const stateToSave = {
        quantity: productState.quantity,
        selectedColor: productState.selectedColor,
        selectedSize: productState.selectedSize
    };
    localStorage.setItem('airflowProductState', JSON.stringify(stateToSave));
}

function isOutOfStock(color, size) {
    return productState.outOfStock[color]?.includes(size) || false;
}

function updateBackgroundColor(color) {
    const bgColor = productState.backgroundColors?.[color];
    if (bgColor) {
        elements.mainImageContainer.style.backgroundColor = bgColor;
    }
}

function updatePrice() {
    const total = (productState.basePrice * productState.quantity).toFixed(2);
    elements.totalPrice.textContent = `$${total}`;
}

function updateAddToCartButton() {
    const isStockAvailable = !isOutOfStock(productState.selectedColor, productState.selectedSize);
    elements.addToCartBtn.disabled = !(productState.selectedColor && productState.selectedSize && isStockAvailable);
}

function updateQuantityButtons() {
    elements.decreaseBtn.disabled = productState.quantity <= 1;
    elements.increaseBtn.disabled = productState.quantity >= productState.stock;
}

function updateOutOfStockUI() {
    elements.sizeBtns.forEach(btn => {
        const size = btn.dataset.size;
        const outOfStock = isOutOfStock(productState.selectedColor, size);

        if (outOfStock) {
            btn.classList.add('out-of-stock');
            btn.disabled = true;
            if (productState.selectedSize === size) {
                productState.selectedSize = null;
                btn.classList.remove('active');
            }
        } else {
            btn.classList.remove('out-of-stock');
            btn.disabled = false;
        }
    });
}

function updateThumbnailActive(color) {
    const colorImage = productState.images[color];
    elements.thumbnails.forEach(thumbnail => {
        if (thumbnail.src.includes(colorImage) || thumbnail.src === colorImage) {
            thumbnail.classList.add('active');
        } else {
            thumbnail.classList.remove('active');
        }
    });
}

function showCartNotification() {
    elements.cartNotification.classList.add('show');
    setTimeout(() => {
        elements.cartNotification.classList.remove('show');
    }, 2000);
}

function showCartPopup() {
    const cartItem = {
        name: productState.productName,
        color: productState.selectedColor,
        size: productState.selectedSize,
        quantity: productState.quantity,
        price: productState.basePrice,
        total: (productState.basePrice * productState.quantity).toFixed(2),
        image: productState.images[productState.selectedColor]
    };

    elements.cartPopupContent.innerHTML = `
        <div class="cart-item-details">
            <div class="cart-item-image">
                <img src="${cartItem.image}" alt="${cartItem.name}">
            </div>
            <div class="cart-item-info">
                <h4>${cartItem.name}</h4>
                <p><strong>Color:</strong> ${cartItem.color.charAt(0).toUpperCase() + cartItem.color.slice(1)}</p>
                <p><strong>Size:</strong> ${cartItem.size}</p>
                <p><strong>Quantity:</strong> ${cartItem.quantity}</p>
                <div class="cart-item-price">$${cartItem.total}</div>
            </div>
        </div>
    `;

    elements.cartPopupOverlay.classList.add('show');
}

function hideCartPopup() {
    elements.cartPopupOverlay.classList.remove('show');
}

elements.thumbnails.forEach((thumbnail) => {
    thumbnail.addEventListener('click', () => {
        elements.thumbnails.forEach(t => t.classList.remove('active'));
        thumbnail.classList.add('active');
        elements.mainImage.src = thumbnail.src;
    });
});

elements.colorSwatches.forEach(swatch => {
    swatch.addEventListener('click', () => {
        elements.colorSwatches.forEach(s => s.classList.remove('active'));
        swatch.classList.add('active');

        const color = swatch.dataset.color;
        productState.selectedColor = color;

        elements.mainImage.src = productState.images[color];
        updateBackgroundColor(color);
        updateThumbnailActive(color);

        updateOutOfStockUI();
        updateAddToCartButton();
        saveToLocalStorage();
    });
});

elements.sizeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        if (!btn.classList.contains('out-of-stock')) {
            elements.sizeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            productState.selectedSize = btn.dataset.size;

            updateAddToCartButton();
            saveToLocalStorage();
        }
    });
});
const stockWarning = document.createElement("p");
stockWarning.textContent = "Out of Stock — You cannot add more!";
stockWarning.style.color = "red";
stockWarning.style.fontWeight = "bold";
elements.quantityDisplay.parentElement.appendChild(stockWarning);

function checkStockWarning() {
    if (productState.quantity >= productState.stock) {
        stockWarning.style.display = "block";
        elements.increaseBtn.disabled = true;
    } else {
        stockWarning.style.display = "none";
        elements.increaseBtn.disabled = false;
    }
}
elements.decreaseBtn.addEventListener('click', () => {
    if (productState.quantity > 1) {
        productState.quantity--;
        elements.quantityDisplay.textContent = productState.quantity;
        updatePrice();
        updateQuantityButtons();
        checkStockWarning(); 
        saveToLocalStorage();
    }
});

elements.increaseBtn.addEventListener('click', () => {
    if (productState.quantity < productState.stock) {
        productState.quantity++;
        elements.quantityDisplay.textContent = productState.quantity;
        updatePrice();
        updateQuantityButtons();
        checkStockWarning();  
        saveToLocalStorage();
    }
});

elements.addToCartBtn.addEventListener('click', () => {
    if (!productState.selectedColor || !productState.selectedSize) {
        alert("Please select a color and size");
        return;
    }

    if (productState.quantity > productState.stock) {
        alert(`Cannot add more than ${productState.stock} shoes to cart`);
        productState.quantity = productState.stock;
        elements.quantityDisplay.textContent = productState.quantity;
        updateQuantityButtons();
        checkStockWarning();
        return;
    }

    console.log('Added to cart:', {
        product: productState.productName,
        color: productState.selectedColor,
        size: productState.selectedSize,
        quantity: productState.quantity,
        totalPrice: (productState.basePrice * productState.quantity).toFixed(2)
    });

    showCartNotification();
    showCartPopup();
});

elements.cartPopupClose.addEventListener('click', hideCartPopup);
elements.continueShoppingBtn.addEventListener('click', hideCartPopup);
elements.cartPopupOverlay.addEventListener('click', (e) => {
    if (e.target === elements.cartPopupOverlay) {
        hideCartPopup();
    }
});

loadFromLocalStorage();

if (productState.selectedSize) {
    elements.sizeBtns.forEach(btn => {
        if (btn.dataset.size === productState.selectedSize) {
            btn.classList.add('active');
        }
    });
}

if (productState.selectedColor) {
    elements.mainImage.src = productState.images[productState.selectedColor];

    elements.colorSwatches.forEach(swatch => {
        if (swatch.dataset.color === productState.selectedColor) {
            swatch.classList.add('active');
        } else {
            swatch.classList.remove('active');
        }
    });

    updateThumbnailActive(productState.selectedColor);
    updateBackgroundColor(productState.selectedColor);
}

elements.quantityDisplay.textContent = productState.quantity;
updatePrice();
updateQuantityButtons();
updateAddToCartButton();
updateOutOfStockUI();
updateProductName();
checkStockWarning();
