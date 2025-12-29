// Seleciona os containers
const productsList = document.getElementById('products-list');
const cartContent = document.getElementById('cart-content');

// Seletores do modal
const orderModal = document.getElementById('order-modal');
const orderModalBody = document.getElementById('order-modal-body');
const orderModalTotal = document.getElementById('order-modal-total');
const startNewOrderBtn = document.getElementById('start-new-order');

// Carrinho em memória
let cart = [];

// Carrega os produtos do JSON e monta os cards
async function loadProducts() {
  try {
    const response = await fetch('./data.json');
    const products = await response.json();

    products.forEach((product, index) => {
      const card = document.createElement('article');
      card.classList.add('product-card');
      card.dataset.index = index;

      const img = document.createElement('img');
      img.src = product.image.desktop;
      img.alt = product.name;
      img.classList.add('product-card__image');

      const category = document.createElement('p');
      category.classList.add('product-card__category');
      category.textContent = product.category;

      const name = document.createElement('h2');
      name.classList.add('product-card__name');
      name.textContent = product.name;

      const price = document.createElement('p');
      price.classList.add('product-card__price');
      price.textContent = `$${product.price.toFixed(2)}`;

      const button = document.createElement('button');
      button.classList.add('product-card__button');
      button.textContent = 'Add to Cart';

      button.addEventListener('click', () => {
        addToCart(product);
      });

      card.appendChild(img);
      card.appendChild(category);
      card.appendChild(name);
      card.appendChild(price);
      card.appendChild(button);

      productsList.appendChild(card);
    });
  } catch (error) {
    console.error('Erro ao carregar produtos:', error);
    productsList.innerHTML = '<p>Erro ao carregar produtos.</p>';
  }
}

// Adiciona produto ao carrinho
function addToCart(product) {
  const existingItem = cart.find((item) => item.name === product.name);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      name: product.name,
      price: product.price,
      quantity: 1,
    });
  }

  renderCart();
}

// Renderiza o carrinho na tela
function renderCart() {
  if (cart.length === 0) {
    cartContent.innerHTML = `
      <p class="cart__empty">
        Your added items will appear here
      </p>
    `;
    return;
  }

  let total = 0;

  let cartHTML = '<ul class="cart__items">';

  cart.forEach((item) => {
    const itemTotal = item.price * item.quantity;
    total += itemTotal;

    cartHTML += `
      <li class="cart__item" data-name="${item.name}">
        <div class="cart__item-info">
          <span class="cart__item-name">${item.name}</span>
          <div class="cart__item-controls">
            <button class="cart__btn cart__btn--minus" aria-label="Decrease quantity">−</button>
            <span class="cart__item-qty">${item.quantity}x</span>
            <button class="cart__btn cart__btn--plus" aria-label="Increase quantity">+</button>
          </div>
        </div>

        <div class="cart__item-prices">
          <span class="cart__item-price">$${item.price.toFixed(2)}</span>
          <span class="cart__item-total">$${itemTotal.toFixed(2)}</span>
          <button class="cart__btn cart__btn--remove" aria-label="Remove item">
            Remove
          </button>
        </div>
      </li>
    `;
  });

  cartHTML += `
    </ul>
    <div class="cart__summary">
      <span>Total</span>
      <strong>$${total.toFixed(2)}</strong>
    </div>
    <button class="cart__confirm-btn" id="confirm-order-btn">
      Confirm Order
    </button>
  `;

  cartContent.innerHTML = cartHTML;

  // Liga o botão de confirmar pedido
  const confirmOrderBtn = document.getElementById('confirm-order-btn');
  if (confirmOrderBtn) {
    confirmOrderBtn.addEventListener('click', openOrderModal);
  }
}

// Delegação de eventos para + / − / remover no carrinho
cartContent.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;

  const itemElement = button.closest('.cart__item');
  if (!itemElement) return;

  const itemName = itemElement.dataset.name;
  const itemIndex = cart.findIndex((item) => item.name === itemName);
  if (itemIndex === -1) return;

  if (button.classList.contains('cart__btn--plus')) {
    cart[itemIndex].quantity += 1;
  }

  if (button.classList.contains('cart__btn--minus')) {
    cart[itemIndex].quantity -= 1;
    if (cart[itemIndex].quantity <= 0) {
      cart.splice(itemIndex, 1);
    }
  }

  if (button.classList.contains('cart__btn--remove')) {
    cart.splice(itemIndex, 1);
  }

  renderCart();
});

// Abre o modal com o resumo do pedido
function openOrderModal() {
  if (cart.length === 0) return;

  let total = 0;
  let html = '<ul class="modal__items">';

  cart.forEach((item) => {
    const itemTotal = item.price * item.quantity;
    total += itemTotal;

    html += `
      <li class="modal__item">
        <div class="modal__item-info">
          <span class="modal__item-name">${item.name}</span>
          <span class="modal__item-qty">${item.quantity}x</span>
        </div>
        <span class="modal__item-total">$${itemTotal.toFixed(2)}</span>
      </li>
    `;
  });

  html += '</ul>';

  orderModalBody.innerHTML = html;
  orderModalTotal.textContent = `$${total.toFixed(2)}`;

  orderModal.classList.remove('modal--hidden');
}

// Fecha o modal (sem limpar o carrinho)
function closeOrderModal() {
  orderModal.classList.add('modal--hidden');
}

// Botão "Start New Order" – limpa carrinho e fecha modal
startNewOrderBtn.addEventListener('click', () => {
  cart = [];
  renderCart();
  closeOrderModal();
});

// Clicar no fundo fecha o modal 
orderModal.addEventListener('click', (event) => {
  if (event.target.classList.contains('modal__backdrop')) {
    closeOrderModal();
  }
});

// Inicia
loadProducts();
