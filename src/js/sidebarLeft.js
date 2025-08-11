// sidebarLeft.js
export const createSidebarLeft = (polygonManager) => {
  let polygons = [];
  let hiddenPolygons = new Set();

  // Create sidebar HTML structure
  const createSidebarHTML = () => {
    return `
          <div class="w-80 h-full bg-white border-r border-gray-200 shadow-lg flex flex-col">
            <!-- Header -->
            <div class="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4">
              <div class="flex items-center">
                <h2 class="text-lg font-semibold flex items-center">
                  <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-1.447-.894L15 4m0 13V4m-6 3l6-3"></path>
                  </svg>
                  Layer Polygon
                </h2>
              </div>
              <div class="mt-2 text-sm opacity-90">
                <span id="polygon-count">0 Polygon</span> | 
                <span id="visible-count">0 Terlihat</span>
              </div>
            </div>
    
            <!-- Controls -->
            <div class="p-3 bg-gray-50 border-b border-gray-200">
              <!-- Search -->
              <div class="relative">
                <input 
                  id="search-polygon" 
                  type="text" 
                  placeholder="Cari polygon..."
                  class="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                <svg class="absolute left-2 top-2.5 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                </svg>
              </div>
            </div>
    
            <!-- Polygon List -->
            <div class="flex-1 overflow-y-auto">
              <div id="polygon-list" class="divide-y divide-gray-100">
                <!-- Polygon items will be inserted here -->
              </div>
            </div>
    
            <!-- Footer -->
            <div class="p-3 bg-gray-50 border-t border-gray-200 text-xs text-gray-500 text-center">
              Klik polygon untuk melihat detail
            </div>
          </div>
        `;
  };

  // Update polygon list display
  const updatePolygonList = (searchTerm = "") => {
    const polygonList = document.getElementById("polygon-list");
    const polygonCount = document.getElementById("polygon-count");
    const visibleCount = document.getElementById("visible-count");

    if (!polygonList) return;

    // Filter polygons based on search term
    const filteredPolygons = polygons.filter((polygon) =>
      polygon.data.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Update counters
    const visiblePolygonsCount = polygons.filter(
      (p) => !hiddenPolygons.has(p.data.polygonId)
    ).length;
    polygonCount.textContent = `${polygons.length} Polygon`;
    visibleCount.textContent = `${visiblePolygonsCount} Terlihat`;

    if (filteredPolygons.length === 0) {
      polygonList.innerHTML = `
            <div class="p-6 text-center text-gray-500">
              <svg class="w-12 h-12 mx-auto mb-2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-1.447-.894L15 4m0 13V4m-6 3l6-3"></path>
              </svg>
              <p class="text-sm">
                ${
                  searchTerm
                    ? "Tidak ada polygon yang cocok"
                    : "Belum ada polygon"
                }
              </p>
            </div>
          `;
      return;
    }

    polygonList.innerHTML = filteredPolygons
      .map((polygonItem) => {
        const { polygon, data } = polygonItem;
        const isHidden = hiddenPolygons.has(data.polygonId);

        return `
              <div class="polygon-item p-3 hover:bg-gray-50 transition-colors ${
                isHidden ? "bg-gray-50" : ""
              }">
                <div class="flex items-center justify-between mb-2">
                  <div class="flex items-center flex-1 min-w-0">
                    <button 
                      onclick="sidebarLeft.togglePolygonVisibility('${
                        data.polygonId
                      }')"
                      class="mr-3 p-1.5 rounded-md transition-all duration-200 ${
                        isHidden
                          ? "bg-red-100 text-red-600 hover:bg-red-200"
                          : "bg-green-100 text-green-600 hover:bg-green-200"
                      }"
                      title="${
                        isHidden ? "Tampilkan polygon" : "Sembunyikan polygon"
                      }"
                    >
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        ${
                          isHidden
                            ? '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />'
                            : '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />'
                        }
                      </svg>
                    </button>
                    
                    <div class="flex-1 min-w-0">
                      <h3 class="font-medium text-gray-900 truncate ${
                        isHidden ? "text-gray-400 line-through" : ""
                      }">
                        ${data.name}
                      </h3>
                      <p class="text-xs text-gray-500 mt-1">
                        Layer ${data.layer || 1} • ${data.luas || "N/A"}
                      </p>
                    </div>
                  </div>
                  
                  <div class="flex items-center ml-2">
                    <div 
                      class="w-4 h-4 rounded border-2 border-white shadow-sm"
                      style="background-color: ${data.fillColor || "#ccc"}"
                      title="Warna polygon"
                    ></div>
                  </div>
                </div>
              </div>
            `;
      })
      .join("");
  };

  // Initialize sidebar
  const init = (container) => {
    const sidebarHTML = createSidebarHTML();
    container.innerHTML = sidebarHTML;

    // Setup event listeners
    setupEventListeners();
  };

  // Setup event listeners
  const setupEventListeners = () => {
    // Search functionality
    document
      .getElementById("search-polygon")
      ?.addEventListener("input", (e) => {
        updatePolygonList(e.target.value);
      });
  };

  // Public methods
  const updatePolygons = (newPolygons) => {
    polygons = newPolygons;
    updatePolygonList();
  };

  const togglePolygonVisibility = (polygonId) => {
    if (hiddenPolygons.has(polygonId)) {
      hiddenPolygons.delete(polygonId);
    } else {
      hiddenPolygons.add(polygonId);
    }
    polygonManager.togglePolygonVisibility(polygonId);
    updatePolygonList();
  };

  return {
    init,
    updatePolygons,
    togglePolygonVisibility,
  };
};
