// --- AURA LUXE BAGS - CORE APPLICATION SCRIPT ---

// Global state
let selectedCategories = [];
let searchQuery = "";

// Color HEX mapping for luxury colors
const COLOR_HEX_MAP = {
  'Classic Black': '#111111',
  'Ivory White': '#F8F6F1',
  'Caramel Tan': '#A57134',
  'Luxury Gold': '#C8A24C',
  'Soft Beige': '#D8D1C4',
  'Blush Pink': '#E3C1B4',
  'Royal Blue': '#1A365D',
  'Emerald Green': '#1A4D3B',
  'Textured Red': '#8E1B1B',
  'Monogram Canvas': '#4A3425'
};

// At the very top of app.js
if (typeof logDebug === 'function') logDebug('app.js script evaluated.');

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
  if (typeof logDebug === 'function') logDebug('DOMContentLoaded event listener triggered.');
  
  // Preloader fade-out
  const preloader = document.getElementById('preloader');
  if (preloader) {
    if (document.readyState === 'complete') {
      if (typeof logDebug === 'function') logDebug('document.readyState is complete. Hiding preloader.');
      hidePreloader();
    } else {
      if (typeof logDebug === 'function') logDebug('document.readyState is not complete. Waiting for window load event.');
      window.addEventListener('load', () => {
        if (typeof logDebug === 'function') logDebug('Window load event fired. Hiding preloader.');
        hidePreloader();
      });
    }
  }

  // Initial render
  try {
    if (typeof logDebug === 'function') {
      const prodLen = window.PRODUCTS_DATA ? window.PRODUCTS_DATA.length : 'undefined';
      logDebug('PRODUCTS_DATA status: ' + (window.PRODUCTS_DATA ? 'exists' : 'missing') + ' (length: ' + prodLen + ')');
    }
    
    renderProducts();
    if (typeof logDebug === 'function') logDebug('renderProducts() successfully executed.');
    
    setupScrollAnimations();
    if (typeof logDebug === 'function') logDebug('setupScrollAnimations() successfully executed.');
    
    setupHeaderScroll();
    if (typeof logDebug === 'function') logDebug('setupHeaderScroll() successfully executed.');
    
    setupHamburgerMenu();
    if (typeof logDebug === 'function') logDebug('setupHamburgerMenu() successfully executed.');
  } catch (err) {
    if (typeof logDebug === 'function') logDebug('ERROR in DomContentLoaded: ' + err.message);
  }
});

function hidePreloader() {
  const preloader = document.getElementById('preloader');
  if (preloader) {
    preloader.style.opacity = '0';
    setTimeout(() => {
      preloader.style.display = 'none';
      if (typeof logDebug === 'function') logDebug('Preloader fully hidden (display: none).');
    }, 600);
  }
}

// --- STICKY HEADER & ACTIVE LINKS ---
function setupHeaderScroll() {
  const header = document.getElementById('main-header');
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    // Header shadow & blur on scroll
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // Active link highlighting based on scroll position
    let current = "";
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (window.pageYOffset >= sectionTop - 150) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href').slice(1) === current) {
        link.classList.add('active');
      }
    });
  });
}

// --- HAMBURGER MENU ---
function setupHamburgerMenu() {
  const hamburger = document.getElementById('hamburger-btn');
  const navMenu = document.getElementById('nav-menu');

  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navMenu.classList.toggle('active');
    });
  }
}

function closeMobileMenu() {
  const hamburger = document.getElementById('hamburger-btn');
  const navMenu = document.getElementById('nav-menu');
  if (hamburger && navMenu) {
    hamburger.classList.remove('active');
    navMenu.classList.remove('active');
  }
}

// --- INTERSECTION OBSERVER FOR FADE-UP ---
function setupScrollAnimations() {
  const reveals = document.querySelectorAll('.reveal');
  
  const observerOptions = {
    root: null,
    threshold: 0.01, // Fixed: 1% visibility threshold so tall sections (like 98 products) trigger reveal immediately
    rootMargin: "0px 0px -50px 0px"
  };

  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target); // Trigger once
      }
    });
  }, observerOptions);

  reveals.forEach(reveal => {
    observer.observe(reveal);
  });
}

// --- SEARCH FUNCTIONALITY ---
function focusSearch() {
  const searchInput = document.getElementById('catalog-search');
  const productsSection = document.getElementById('products-section');
  
  if (productsSection) {
    productsSection.scrollIntoView({ behavior: 'smooth' });
  }
  
  if (searchInput) {
    setTimeout(() => {
      searchInput.focus();
    }, 800);
  }
}

function handleSearchInput() {
  const searchInput = document.getElementById('catalog-search');
  if (searchInput) {
    searchQuery = searchInput.value.toLowerCase().trim();
    renderProducts();
  }
}

// --- FILTER & CATEGORY FUNCTIONALITY ---
function handleCategoryFilterChange() {
  const checkboxes = document.querySelectorAll('.filter-checkbox');
  selectedCategories = [];
  
  checkboxes.forEach(box => {
    if (box.checked) {
      selectedCategories.push(box.value);
    }
  });

  renderActiveFilterTags();
  renderProducts();
}

function selectCategory(categoryName) {
  // Reset checkboxes
  const checkboxes = document.querySelectorAll('.filter-checkbox');
  checkboxes.forEach(box => {
    if (box.value === categoryName) {
      box.checked = true;
      selectedCategories = [categoryName];
    } else {
      box.checked = false;
    }
  });

  closeMobileMenu();
  renderActiveFilterTags();
  renderProducts();

  // Scroll to products section
  const productsSection = document.getElementById('products-section');
  if (productsSection) {
    productsSection.scrollIntoView({ behavior: 'smooth' });
  }
}

function removeCategoryTag(categoryName) {
  const checkboxes = document.querySelectorAll('.filter-checkbox');
  checkboxes.forEach(box => {
    if (box.value === categoryName) {
      box.checked = false;
    }
  });

  selectedCategories = selectedCategories.filter(cat => cat !== categoryName);
  renderActiveFilterTags();
  renderProducts();
}

function renderActiveFilterTags() {
  const container = document.getElementById('active-filters-container');
  if (!container) return;

  if (selectedCategories.length === 0) {
    container.innerHTML = "";
    return;
  }

  container.innerHTML = selectedCategories.map(cat => `
    <span class="filter-tag">
      ${cat}
      <i class="fa-solid fa-xmark" onclick="removeCategoryTag('${cat}')"></i>
    </span>
  `).join('');
}

// --- PRODUCT GRID RENDERING ---
function renderProducts() {
  const grid = document.getElementById('products-grid');
  const countLabel = document.getElementById('products-count-label');
  if (!grid) return;

  // Retrieve products database (loaded from products.js)
  const allProducts = window.PRODUCTS_DATA || [];

  // Filter products
  const filteredProducts = allProducts.filter(prod => {
    // Search query match (on name, brand, description, tags)
    const matchesSearch = searchQuery === "" || 
      prod.name.toLowerCase().includes(searchQuery) ||
      prod.brand.toLowerCase().includes(searchQuery) ||
      prod.description.toLowerCase().includes(searchQuery);

    // Category match
    const matchesCategory = selectedCategories.length === 0 || 
      selectedCategories.includes(prod.category);

    return matchesSearch && matchesCategory;
  });

  // Render Grid
  if (filteredProducts.length === 0) {
    grid.innerHTML = `
      <div class="empty-grid-message">
        <i class="fa-solid fa-magnifying-glass"></i>
        <h3>No Bags Found</h3>
        <p>We couldn't find any products matching your search term. Please try search filters like "Coach", "Gucci", "Ivory", or "Tote".</p>
        <button onclick="resetFilters()" class="btn btn-primary">Reset Search</button>
      </div>
    `;
    
    if (countLabel) {
      countLabel.textContent = "Showing 0 products";
    }
    return;
  }

  // Populating grid cards
  grid.innerHTML = filteredProducts.map(prod => {
    // Dynamic WhatsApp url builder
    const waUrl = getWhatsAppOrderUrl(prod.name, prod.price, prod.image);
    
    return `
      <div class="product-card reveal active">
        <div class="product-img-wrapper" onclick="openModal('${prod.id}')" style="cursor: pointer;">
          <span class="product-card-badge">Premium</span>
          <img src="${prod.image}" alt="${prod.name}" class="product-card-img" loading="lazy">
          <div class="product-actions-overlay">
            <button class="product-btn-circle" onclick="event.stopPropagation(); openModal('${prod.id}')" title="View Details">
              <i class="fa-solid fa-eye"></i>
            </button>
            <a class="product-btn-circle" href="${waUrl}" target="_blank" onclick="event.stopPropagation();" title="Order on WhatsApp">
              <i class="fa-brands fa-whatsapp"></i>
            </a>
          </div>
        </div>
        <div class="product-info">
          <span class="product-brand">${prod.brand}</span>
          <h3 class="product-name" onclick="openModal('${prod.id}')">${prod.name}</h3>
          <p class="product-description-short">${prod.description}</p>
          <div class="product-bottom">
            <span class="product-price">₹${prod.price}</span>
            <div class="product-card-cta">
              <button onclick="openModal('${prod.id}')" class="btn btn-view">View Details</button>
              <a href="${waUrl}" target="_blank" class="btn btn-whatsapp"><i class="fa-brands fa-whatsapp"></i> Order</a>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  if (countLabel) {
    countLabel.textContent = `Showing ${filteredProducts.length} of ${allProducts.length} products`;
  }
}

function resetFilters() {
  const searchInput = document.getElementById('catalog-search');
  if (searchInput) searchInput.value = "";
  
  const checkboxes = document.querySelectorAll('.filter-checkbox');
  checkboxes.forEach(box => box.checked = false);

  searchQuery = "";
  selectedCategories = [];
  renderActiveFilterTags();
  renderProducts();
}

// --- WHATSAPP REDIRECT MESSAGE BUILDER ---
function getWhatsAppOrderUrl(productName, price, imagePath) {
  const number = "916378776847";
  
  // Construct absolute image link using the site's current origin (domain or localhost)
  const absoluteImageUrl = `${window.location.origin}/${imagePath}`;
  
  const message = `Hello Aura Luxe Bags,

I want to order this product.

Product Name: ${productName}
Price: ₹${price}
Product Image: ${absoluteImageUrl}

Please share more details.`;

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

// --- PRODUCT DETAIL MODAL CONTROLLER ---
function openModal(productId) {
  const modal = document.getElementById('product-detail-modal');
  if (!modal) return;

  const allProducts = window.PRODUCTS_DATA || [];
  const product = allProducts.find(p => p.id === productId);
  if (!product) return;

  // Populate info
  document.getElementById('modal-image').src = product.image;
  document.getElementById('modal-image').alt = product.name;
  document.getElementById('modal-brand').textContent = product.brand;
  document.getElementById('modal-title').textContent = product.name;
  document.getElementById('modal-description').textContent = product.description;

  // Populate Features Checklist
  const featuresContainer = document.getElementById('modal-features');
  featuresContainer.innerHTML = product.features.map(feat => `<li>${feat}</li>`).join('');

  // Populate Available Colors with visual dots
  const colorsContainer = document.getElementById('modal-colors');
  colorsContainer.innerHTML = product.colors.map(color => {
    const hex = COLOR_HEX_MAP[color] || '#CCCCCC';
    return `
      <div class="color-option">
        <span class="color-dot" style="background-color: ${hex};" title="${color}"></span>
        <span class="color-name">${color}</span>
      </div>
    `;
  }).join('');

  // Update WhatsApp direct checkout CTA link
  const waUrl = getWhatsAppOrderUrl(product.name, product.price, product.image);
  document.getElementById('modal-wa-btn').href = waUrl;

  // Populate Suggested Products (same category, excluding current product)
  const suggestedContainer = document.getElementById('modal-suggested-grid');
  if (suggestedContainer) {
    const related = allProducts
      .filter(p => p.category === product.category && p.id !== product.id)
      .slice(0, 4); // Take up to 4 suggested items
      
    suggestedContainer.innerHTML = related.map(rel => `
      <div class="suggested-item" onclick="openModal('${rel.id}')" style="cursor: pointer; background: var(--ivory); padding: 1rem; border-radius: 15px; text-align: center; border: 1px solid rgba(17,17,17,0.02); transition: var(--transition-smooth);">
        <img src="${rel.image}" alt="${rel.name}" style="width: 100%; aspect-ratio: 1/1; object-fit: cover; border-radius: 10px; margin-bottom: 0.8rem; box-shadow: var(--shadow-soft);">
        <h5 style="font-family: var(--font-serif); font-size: 0.9rem; margin-bottom: 0.4rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--matte-black);">${rel.name}</h5>
        <span style="font-size: 0.85rem; color: var(--luxury-gold-dark); font-weight: 500;">₹${rel.price}</span>
      </div>
    `).join('');
  }

  // Reset zoom styles on open
  resetZoomImage();

  // Open modal
  modal.classList.add('active');
  document.body.style.overflow = 'hidden'; // Lock background scroll
}

function closeModal() {
  const modal = document.getElementById('product-detail-modal');
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = ''; // Unlock scroll
  }
}

function handleOverlayClick(event) {
  // Close modal if clicked directly on the overlay backdrop
  if (event.target.id === 'product-detail-modal') {
    closeModal();
  }
}

// --- DETAIL IMAGE INTERACTIVE ZOOM ---
function zoomImage(event) {
  const img = document.getElementById('modal-image');
  if (!img) return;

  // Get dimensions & coordinates
  const wrapper = img.parentElement;
  const rect = wrapper.getBoundingClientRect();
  
  // Calculate relative positions (0 to 1)
  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;

  // Apply transform origin relative to cursor
  img.style.transformOrigin = `${x * 100}% ${y * 100}%`;
}

function resetZoomImage() {
  const img = document.getElementById('modal-image');
  if (!img) return;
  img.style.transformOrigin = 'center center';
}
