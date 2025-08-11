// sidebar left

const copyToClipboard = (text) => {
  navigator.clipboard
    .writeText(text)
    .then(() => {
      // Optional: Show a success message
      const button = document.querySelector(
        "[onclick=\"copyToClipboard('" + text + "')\"]"
      );
      const originalTitle = button.getAttribute("title");
      button.setAttribute("title", "Copied!");
      button.classList.add("bg-blue-500", "text-white");

      setTimeout(() => {
        button.setAttribute("title", originalTitle);
        button.classList.remove("bg-blue-500", "text-white");
      }, 1500);
    })
    .catch((err) => {
      console.error("Failed to copy text: ", err);
    });
};

window.copyToClipboard = copyToClipboard;

export const showPolygonDetails = (polygonData) => {
  const infoDiv = document.getElementById("polygon-info");

  // Helper function to safely format coordinates
  const formatCoordinate = (coord) => {
    if (!coord || !Array.isArray(coord)) return "Invalid coordinate";
    return `${Number(coord[0]).toFixed(6)}, ${Number(coord[1]).toFixed(6)}`;
  };

  // Parse coordinates from the polygon data
  const parseCoordinates = (coordString) => {
    try {
      // Handle case where coordinates might be an array of strings
      const coords = Array.isArray(coordString) ? coordString[0] : coordString;
      return coords.split(" ").map((point) => {
        const [lon, lat] = point.split(",").slice(0, 2);
        return [parseFloat(lat), parseFloat(lon)]; // [lat, lon] format
      });
    } catch (e) {
      console.error("Error parsing coordinates:", e);
      return [];
    }
  };

  // Process the coordinates data
  const coordinatesList = parseCoordinates(polygonData.coordinates);

  infoDiv.innerHTML = `
  <div class="bg-white rounded-lg shadow-md p-4">
    <div class="flex justify-between items-center mb-4">
      <h4 class="text-xl font-semibold flex items-center gap-2">
        <span>📍</span>
        <span>${polygonData.name || "Unknown Area"}</span>
      </h4>
      
    </div>
        
       <div class="p-5">
        <!-- Stats Grid - Now 2 columns -->
  
            <!-- Polygon ID -->

            <div class="text-lg font-semibold text-gray-800 truncate">Polygon Id :</div>
            <div class="flex items-center justify-between mb-4">
             <p class="text-lg font-semibold text-gray-800 truncate border">${
               polygonData.polygonId || "-"
             }</p>

                <button 
                onclick="copyToClipboard('${polygonData.polygonId}')" 
                class="border"
                title="Copy ID"
                >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                </svg>
                </button> 
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            
            <!-- Area -->
            <div class="bg-green-50 rounded-xl p-4 border border-green-100">
            <p class="text-sm font-medium text-green-600 mb-1">Luas Wilayah</p>
            <p class="text-lg font-semibold text-gray-800">${
              polygonData.luas || "-"
            }</p>
            </div>
            
            <!-- Population -->
            <div class="bg-purple-50 rounded-xl p-4 border border-purple-100">
            <p class="text-sm font-medium text-purple-600 mb-1">Penduduk</p>
            <p class="text-lg font-semibold text-gray-800">${
              polygonData.penduduk || "-"
            }</p>
            </div>
            
            <!-- Households -->
            <div class="bg-amber-50 rounded-xl p-4 border border-amber-100">
            <p class="text-sm font-medium text-amber-600 mb-1">Jumlah KK</p>
            <p class="text-lg font-semibold text-gray-800">${
              polygonData.jmlkk || "-"
            }</p>
            </div>
        </div>
        </div>
        
        <!-- Description -->
        <div class="mb-6">
          <div class="flex items-center gap-2 text-gray-700 mb-2">
            <span>📝</span>
            <span class="font-medium">Deskripsi:</span>
          </div>
          <p class="text-gray-600 leading-relaxed">
            ${polygonData.deskripsi || "Tidak ada deskripsi"}
          </p>
        </div>
        
        <!-- Facilities -->
        <div class="mb-6">
          <div class="flex items-center gap-2 text-gray-700 mb-2">
            <span>🏢</span>
            <span class="font-medium">Fasilitas Utama:</span>
          </div>
          <div class="flex flex-wrap gap-2">
            ${(polygonData.fasilitas || [])
              .map(
                (f) => `
                <span class="bg-gray-100 px-3 py-1 rounded-full text-sm text-gray-700">
                  ${f}
                </span>`
              )
              .join("")}
          </div>
        </div>
        
        <!-- Coordinates -->
        <div>
          <h5 class="flex items-center gap-2 text-gray-700 mb-2">
            <span>📐</span>
            <span>Koordinat Polygon (${coordinatesList.length} titik):</span>
          </h5>
          <div class="bg-gray-50 rounded-lg p-3 max-h-60 overflow-y-auto">
            ${coordinatesList
              .map(
                (coord, index) => `
                <div class="text-sm font-mono py-1 border-b border-gray-100 last:border-0">
                  ${index + 1}. ${formatCoordinate(coord)}
                </div>`
              )
              .join("")}
          </div>
        </div>
      </div>
    `;

  // Initialize feather icons if available
  if (window.feather) {
    window.feather.replace();
  }
};

export const resetSidebar = () => {
  const infoDiv = document.getElementById("polygon-info");
  if (infoDiv) {
    infoDiv.innerHTML = `
      <div class="bg-white rounded-lg shadow-md p-6 text-center">
        <div class="text-4xl mb-3">🎯</div>
        <h4 class="text-xl font-semibold mb-2">Pilih Polygon</h4>
        <p class="text-gray-600">
          Klik pada polygon di peta untuk melihat informasi detail wilayah tersebut.
        </p>
      </div>
    `;
  }
};
