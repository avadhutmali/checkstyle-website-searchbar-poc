/**
 * Checkstyle POC Application
 * Main UI logic and event handlers
 */

document.addEventListener('DOMContentLoaded', function() {
  console.log("=== Application DOM Ready ===");

  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');
  const checksSection = document.getElementById('checks-section');

  if (!searchInput || !searchResults || !checksSection) {
    console.error("ERROR: Missing required HTML elements!");
    return;
  }

  console.log("✓ All HTML elements found");

  let searchInitialized = false;
  const searchEngine = window.searchEngine;

  if (!searchEngine) {
    console.error("❌ ERROR: searchEngine not initialized. Check data.js and search.js are loaded.");
    checksSection.innerHTML = '<p style="color: red;">❌ Error: Search engine not initialized. Check browser console.</p>';
    return;
  }

  console.log("✓ Search engine available");

  // Function to render search results
  function renderSearchResults(results) {
    searchResults.innerHTML = '';

    if (results.length === 0) {
      const li = document.createElement('li');
      li.innerHTML = '<span style="padding: 12px 16px; color: #999;">No results found</span>';
      searchResults.appendChild(li);
      return;
    }

    results.forEach(result => {
      const li = document.createElement('li');
      const url = result.url.startsWith('#') ? result.url : `#${result.check.toLowerCase()}`;

      const title = result.type === 'check'
        ? `<strong>${result.check}</strong>`
        : `<strong>${result.check}</strong> <span class="search-result-property">→ ${result.property}</span>`;

      li.innerHTML = `
        <a href="${url}" onclick="handleResultClick(event)">
          ${title}
          <small>${result.description.substring(0, 70)}...</small>
        </a>
      `;
      searchResults.appendChild(li);
    });
  }

  // Lazy-load search index on input focus
  searchInput.addEventListener('focus', async function() {
    if (!searchInitialized && searchEngine) {
      console.log("→ Focus event: Lazy-loading search index...");
      try {
        await searchEngine.initialize();
        searchInitialized = true;
        console.log("✓ Search index loaded successfully on focus");
        searchInput.style.borderColor = '#667eea';
      } catch (error) {
        console.error("❌ Failed to initialize search on focus:", error);
        searchInput.style.borderColor = '#ff6b6b';
      }
    } else if (searchInitialized) {
      console.log("Search already initialized");
    } else {
      console.error("searchEngine not available");
    }
  });

  // Search on input change
  searchInput.addEventListener('input', async function(e) {
    const query = e.target.value;
    console.log(`Input event: "${query}" (length: ${query.length})`);

    if (!searchInitialized && searchEngine && query.length > 0) {
      console.log("Auto-initializing search on first input...");
      try {
        await searchEngine.initialize();
        searchInitialized = true;
        console.log("✓ Search auto-initialized");
      } catch (error) {
        console.error("Failed to auto-initialize:", error);
      }
    }

    if (searchEngine && searchInitialized) {
      const results = await searchEngine.search(query);
      console.log(`Rendering ${results.length} results`);
      renderSearchResults(results);
    } else if (!searchInitialized) {
      console.log("Search not yet initialized");
    }
  });

  // Hide results on blur
  searchInput.addEventListener('blur', function() {
    setTimeout(() => {
      searchResults.innerHTML = '';
    }, 200);
  });

  // Render all checks in the grid
  function renderChecksGrid() {
    console.log("Rendering checks grid...");

    if (!searchEngine) {
      checksSection.innerHTML = '<p class="loading">Error: Search engine not available</p>';
      console.error("searchEngine not available for checks grid");
      return;
    }

    try {
      const checks = searchEngine.getChecks();
      console.log(`Got ${checks.length} checks to render`);
      checksSection.innerHTML = '';

      checks.forEach(check => {
        const card = document.createElement('article');
        card.className = 'check-card';
        card.id = check.check.toLowerCase();

        const propertiesHtml = check.properties
          .map(prop => `
            <div class="property-item">
              <div class="property-name">${prop.property}</div>
              <div class="property-desc">${prop.description}</div>
            </div>
          `).join('');

        card.innerHTML = `
          <h3>${check.check}</h3>
          <span class="check-category">${check.category}</span>
          <p class="check-description">${check.description}</p>
          ${propertiesHtml ? `
            <div class="properties-section">
              <h4>Properties (${check.properties.length})</h4>
              ${propertiesHtml}
            </div>
          ` : ''}
        `;

        checksSection.appendChild(card);
      });

      console.log(`✓ Rendered ${checks.length} check cards`);
    } catch (error) {
      console.error("Error rendering checks grid:", error);
      checksSection.innerHTML = '<p class="loading" style="color: red;">Error rendering checks. Check console.</p>';
    }
  }

  // Initialize checks grid
  renderChecksGrid();

  // Handle result click navigation
  window.handleResultClick = function(event) {
    event.preventDefault();
    const target = event.currentTarget.getAttribute('href');
    const element = document.querySelector(target);

    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      element.style.background = '#fffbea';
      setTimeout(() => {
        element.style.background = '';
      }, 2000);
    }

    searchInput.value = '';
    searchResults.innerHTML = '';
  };

  // Performance monitoring
  console.log("=== Application Ready ===");
  console.log("Features:");
  console.log("  ✓ 4 Checkstyle checks with properties");
  console.log("  ✓ Search bar with Lunr.js");
  console.log("  ✓ Lazy-loaded search index");
  console.log("  ✓ Smooth navigation between checks");
  console.log("Try typing in the search box!");
});

// Add smooth scroll for better UX
document.addEventListener('DOMContentLoaded', function() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      if (!this.onclick) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  });
});

