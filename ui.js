const formatPrice = (price) => {
  return new Intl.NumberFormat("ru-RU").format(price) + " ₽";
};

export function renderCategories(selectElement, items) {
  const categories = [...new Set(items.map((item) => item.category))];

  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    selectElement.appendChild(option);
  });
}

export function openProductModal(modal, modalBody, product) {
  let activeIndex = 0;

  const renderModalContent = () => {
    modalBody.innerHTML = `
      <div class="modal-grid">
        <div class="modal-gallery">
          <img src="${product.images[activeIndex]}" alt="${product.name}" class="modal-main-img">
          <div class="modal-thumbs">
            ${product.images
              .map(
                (img, idx) => `
              <img 
                src="${img}" 
                alt="Ракурс ${idx + 1}" 
                class="modal-thumb ${idx === activeIndex ? "active" : ""}" 
                data-thumb-idx="${idx}"
              >
            `
              )
              .join("")}
          </div>
        </div>
        <div class="modal-info">
          <button type="button" class="modal-close" aria-label="Закрыть">&times;</button>
          <span class="product-category">${product.category}</span>
          <h2 class="modal-title">${product.name}</h2>
          <p class="modal-full-desc">${product.description}</p>
          <p class="modal-price">${formatPrice(product.price)}</p>
        </div>
      </div>
    `;

    modalBody.querySelector(".modal-close").addEventListener("click", () => modal.close());

    modalBody.querySelectorAll(".modal-thumb").forEach((thumb) => {
      thumb.addEventListener("click", () => {
        activeIndex = Number(thumb.dataset.thumbIdx);
        renderModalContent();
      });
    });
  };

  renderModalContent();
  modal.showModal();
}

export function renderProducts(container, items, onOpenDetails) {
  container.innerHTML = "";

  if (items.length === 0) {
    const emptyState = document.createElement("div");
    emptyState.className = "empty-message";
    emptyState.textContent = "Товары не найдены";
    container.appendChild(emptyState);
    return;
  }

  const fragment = document.createDocumentFragment();

  items.forEach((product) => {
    let currentImgIndex = 0;
    const totalImages = product.images.length;

    const card = document.createElement("article");
    card.className = "product-card";

    card.innerHTML = `
      <div class="card-gallery">
        <img src="${product.images[0]}" alt="${product.name}" class="card-image" loading="lazy">
        ${
          totalImages > 1
            ? `
          <button type="button" class="gallery-nav gallery-prev" aria-label="Предыдущее фото">&#8249;</button>
          <button type="button" class="gallery-nav gallery-next" aria-label="Следующее фото">&#8250;</button>
          <div class="gallery-dots">
            ${product.images
              .map(
                (_, idx) =>
                  `<button type="button" class="gallery-dot ${idx === 0 ? "active" : ""}" data-idx="${idx}" aria-label="Фото ${idx + 1}"></button>`
              )
              .join("")}
          </div>
        `
            : ""
        }
      </div>
      <div class="card-body">
        <span class="product-category">${product.category}</span>
        <h2 class="product-title">${product.name}</h2>
        <p class="product-desc">${product.description}</p>
        <div class="card-footer">
          <span class="product-price">${formatPrice(product.price)}</span>
          <button type="button" class="btn-details">Подробнее</button>
        </div>
      </div>
    `;

    // Переключение фотографий внутри карточки
    if (totalImages > 1) {
      const imgEl = card.querySelector(".card-image");
      const dots = card.querySelectorAll(".gallery-dot");
      const prevBtn = card.querySelector(".gallery-prev");
      const nextBtn = card.querySelector(".gallery-next");

      const updateSlide = (newIndex) => {
        currentImgIndex = (newIndex + totalImages) % totalImages;
        imgEl.src = product.images[currentImgIndex];
        dots.forEach((dot, idx) => {
          dot.classList.toggle("active", idx === currentImgIndex);
        });
      };

      prevBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        updateSlide(currentImgIndex - 1);
      });

      nextBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        updateSlide(currentImgIndex + 1);
      });

      dots.forEach((dot) => {
        dot.addEventListener("click", (e) => {
          e.stopPropagation();
          updateSlide(Number(dot.dataset.idx));
        });
      });
    }

    card.querySelector(".btn-details").addEventListener("click", () => {
      onOpenDetails(product);
    });

    fragment.appendChild(card);
  });

  container.appendChild(fragment);
}
