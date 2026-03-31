/**
 * Checkstyle Search Engine
 * Powered by Lunr.js - client-side full-text search
 *
 * This demonstrates the search feature for GSoC 2026 Website Enhancement proposal
 */

class CheckstyleSearch {
  constructor(data) {
    this.data = data;
    this.index = null;
    this.initialized = false;
    this.initPromise = null;
  }

  /**
   * Initialize the search index (called once on demand)
   */
  async initialize() {
    if (this.initialized) {
      console.log("Search already initialized");
      return;
    }

    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = (async () => {
      try {
        console.log("Initializing search index with Lunr.js...");
        console.log("Data available:", this.data ? `${this.data.docs.length} items` : "NO DATA");

        if (!window.lunr) {
          console.error("ERROR: Lunr.js not loaded!");
          throw new Error("Lunr.js library not available");
        }

        if (!this.data || !this.data.docs || this.data.docs.length === 0) {
          console.error("ERROR: No search data available!");
          throw new Error("Search data not loaded");
        }

        // Build Lunr index
        const docsArray = this.data.docs;
        console.log(`Building Lunr index with ${docsArray.length} documents...`);

        this.index = lunr(function() {
          // Define searchable fields with boost
          this.field('check', { boost: 10 });
          this.field('property', { boost: 8 });
          this.field('category', { boost: 5 });
          this.field('description', { boost: 1 });

          // Set reference field
          this.ref('id');

          // Add all documents to index
          docsArray.forEach((doc, idx) => {
            if (idx < 3) console.log(`  Adding doc ${idx}:`, doc.check, doc.property || '');
            this.add(doc);
          });
        });

        this.initialized = true;
        console.log(`✓ Search index ready! Indexed ${docsArray.length} items.`);
        console.log("Sample index query test: searching for 'lineLength'...");
        const testResults = this.index.search('lineLength');
        console.log(`Test search returned: ${testResults.length} results`);
      } catch (error) {
        console.error("❌ Error initializing search index:", error);
        throw error;
      }
    })();

    return this.initPromise;
  }

  /**
   * Search the index
   * @param {string} query - Search query
   * @returns {Promise<Array>} - Array of search results with metadata
   */
  async search(query) {
    if (!query || query.trim() === '') {
      return [];
    }

    // Ensure index is initialized
    if (!this.initialized) {
      try {
        await this.initialize();
      } catch (error) {
        console.error("Failed to initialize search:", error);
        return [];
      }
    }

    try {
      // Clean query
      const cleanQuery = query.trim().toLowerCase();
      console.log(`Searching for: "${cleanQuery}"`);

      // Perform search with Lunr
      const results = this.index.search(cleanQuery);
      console.log(`Found ${results.length} results for "${cleanQuery}"`);

      // Map results back to original data with enrichment
      return results.slice(0, 10).map(result => {
        const doc = this.data.docs.find(d => d.id === result.ref);
        return {
          ...doc,
          score: result.score,
          matchedFields: result.matchData.metadata ? Object.keys(result.matchData.metadata) : []
        };
      });
    } catch (error) {
      console.warn("Search error (partial match fallback):", error);

      // Fallback: simple substring matching if Lunr query fails
      const cleanQuery = query.trim().toLowerCase();
      return this.data.docs
        .filter(doc => {
          return (
            (doc.check && doc.check.toLowerCase().includes(cleanQuery)) ||
            (doc.property && doc.property.toLowerCase().includes(cleanQuery)) ||
            (doc.description && doc.description.toLowerCase().includes(cleanQuery))
          );
        })
        .slice(0, 10)
        .map(doc => ({ ...doc, score: 0.5 }));
    }
  }

  /**
   * Get all checks (for populating the checks grid)
   */
  getChecks() {
    return this.data.docs
      .filter(doc => doc.type === 'check')
      .map(doc => {
        const properties = this.data.docs.filter(
          d => d.type === 'property' && d.check === doc.check
        );
        return { ...doc, properties };
      });
  }
}

// Create global search instance when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
  console.log("=== DOM Content Loaded ===");

  if (typeof searchIndexData !== 'undefined') {
    console.log("✓ searchIndexData found:", searchIndexData.docs.length, "items");
    window.searchEngine = new CheckstyleSearch(searchIndexData);
    console.log("✓ Search engine created and ready for initialization");
  } else {
    console.error("❌ ERROR: searchIndexData not found. Make sure data.js is loaded first.");
  }
});

