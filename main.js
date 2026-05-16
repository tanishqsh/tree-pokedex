// Tree Pokédex - Main Application Logic

class TreePokedex {
  constructor() {
    this.trees = this.loadTrees();
    this.currentView = 'capture';
    this.init();
  }

  init() {
    this.updateStats();
    this.renderCollection();
    this.attachEventListeners();
  }

  attachEventListeners() {
    // Capture button
    document.getElementById('capture-btn').addEventListener('click', () => {
      document.getElementById('camera-input').click();
    });

    // Camera input
    document.getElementById('camera-input').addEventListener('change', (e) => {
      this.handleImageCapture(e);
    });

    // View switching
    document.getElementById('view-collection-btn').addEventListener('click', () => {
      this.showView('collection');
    });

    document.getElementById('back-to-capture-btn').addEventListener('click', () => {
      this.showView('capture');
    });

    document.getElementById('back-to-collection-btn').addEventListener('click', () => {
      this.showView('collection');
    });

    // Close discovery overlay on click
    document.getElementById('discovery-overlay').addEventListener('click', () => {
      this.closeDiscoveryOverlay();
    });
  }

  async handleImageCapture(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Show loading view
    this.showView('loading');

    // Convert image to base64
    const imageData = await this.fileToBase64(file);

    // Identify tree using Claude Vision API
    const treeData = await this.identifyTree(imageData);

    if (treeData) {
      // Save tree to collection
      const tree = {
        id: Date.now(),
        ...treeData,
        image: imageData,
        discoveredAt: new Date().toISOString(),
        location: await this.getLocation()
      };

      this.trees.push(tree);
      this.saveTrees();
      this.updateStats();
      this.renderCollection();

      // Show discovery animation
      this.showDiscoveryAnimation(tree);
    } else {
      alert('Could not identify tree. Please try again.');
      this.showView('capture');
    }

    // Reset input
    event.target.value = '';
  }

  async fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async identifyTree(imageData) {
    try {
      // Extract base64 data (remove data:image/...;base64, prefix)
      const base64Data = imageData.split(',')[1];
      const mediaType = imageData.split(';')[0].split(':')[1];

      // Call Claude Vision API
      const response = await fetch('/api/identify-tree', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          image: base64Data,
          mediaType: mediaType
        })
      });

      if (!response.ok) {
        throw new Error('API request failed');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error identifying tree:', error);
      return null;
    }
  }

  async getLocation() {
    if (!navigator.geolocation) return null;

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        () => resolve(null)
      );
    });
  }

  showView(viewName) {
    // Hide all views
    document.querySelectorAll('.view').forEach(view => {
      view.classList.remove('active');
    });

    // Show target view
    const targetView = document.getElementById(`${viewName}-view`);
    if (targetView) {
      targetView.classList.add('active');
      this.currentView = viewName;
    }
  }

  showDiscoveryAnimation(tree) {
    const overlay = document.getElementById('discovery-overlay');
    const card = document.getElementById('discovery-card');

    card.innerHTML = this.renderTreeCard(tree);
    overlay.classList.add('active');
  }

  closeDiscoveryOverlay() {
    const overlay = document.getElementById('discovery-overlay');
    overlay.classList.remove('active');
    this.showView('collection');
  }

  renderTreeCard(tree, mini = false) {
    const date = new Date(tree.discoveredAt).toLocaleDateString();

    if (mini) {
      return `
        <div class="tree-card-mini" data-id="${tree.id}">
          <img src="${tree.image}" alt="${tree.commonName}">
          <h3>${tree.commonName}</h3>
          <div class="date">${date}</div>
        </div>
      `;
    }

    const badges = tree.characteristics ? tree.characteristics.map(c => 
      `<span class="badge">${c}</span>`
    ).join('') : '';

    return `
      <img src="${tree.image}" alt="${tree.commonName}">
      <h2>${tree.commonName}</h2>
      <div class="scientific-name">${tree.scientificName}</div>
      <div class="meta">
        <span>📅 ${date}</span>
        ${tree.location ? '<span>📍 Location saved</span>' : ''}
      </div>
      <div class="description">${tree.description}</div>
      <div class="badges">${badges}</div>
    `;
  }

  renderCollection() {
    const grid = document.getElementById('collection-grid');
    
    if (this.trees.length === 0) {
      grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-dim);">No trees discovered yet. Start your collection!</p>';
      return;
    }

    grid.innerHTML = this.trees
      .sort((a, b) => b.discoveredAt.localeCompare(a.discoveredAt))
      .map(tree => this.renderTreeCard(tree, true))
      .join('');

    // Attach click handlers to tree cards
    grid.querySelectorAll('.tree-card-mini').forEach(card => {
      card.addEventListener('click', () => {
        const treeId = parseInt(card.dataset.id);
        this.showTreeDetail(treeId);
      });
    });
  }

  showTreeDetail(treeId) {
    const tree = this.trees.find(t => t.id === treeId);
    if (!tree) return;

    const detailCard = document.getElementById('tree-detail-card');
    detailCard.innerHTML = this.renderTreeCard(tree, false);
    this.showView('detail');
  }

  updateStats() {
    document.getElementById('tree-count').textContent = this.trees.length;
  }

  saveTrees() {
    try {
      localStorage.setItem('tree-pokedex-data', JSON.stringify(this.trees));
    } catch (error) {
      console.error('Error saving trees:', error);
    }
  }

  loadTrees() {
    try {
      const data = localStorage.getItem('tree-pokedex-data');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading trees:', error);
      return [];
    }
  }
}

// Initialize app
const app = new TreePokedex();
