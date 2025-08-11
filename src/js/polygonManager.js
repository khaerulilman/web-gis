// polygen manager.js
import L from "leaflet";
import * as turf from "@turf/turf";
import { showPolygonDetails, resetSidebar } from "./sidebar.js";

export const initializeMap = () => {
  const map = L.map("map").setView([-6.894, 107.804], 13);

  // Create a sidebar with wider width (350px)
  const sidebar = L.control
    .sidebar({
      autopan: false,
      closeButton: true,
      container: "sidebar",
      position: "left",
      width: 350,
    })
    .addTo(map);

  // Layer peta
  const streetLayer = L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
      attribution: "© OpenStreetMap contributors",
    }
  );

  const satelliteLayer = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    {
      attribution:
        "© Esri, DigitalGlobe, GeoEye, Earthstar Geographics, CNES/Airbus DS, USDA, USGS, AeroGRID, IGN, and the GIS User Community",
    }
  );

  // Default ke satelit
  satelliteLayer.addTo(map);

  // Tambahkan marker sebagai referensi
  const centerMarker = L.marker([-6.894, 107.804])
    .addTo(map)
    .bindPopup(
      `<div style="text-align: center; padding: 5px;">
        <h4 style="margin: 0; color: #2c3e50;">📍 Pusat Area</h4>
        <p style="margin: 5px 0;">Bandung, Jawa Barat</p>
        <small>Lat: -6.894, Lng: 107.804</small>
      </div>`
    );

  return {
    map,
    streetLayer,
    satelliteLayer,
    centerMarker,
    sidebar,
  };
};
export const createPolygonManager = (map) => {
  let polygons = [];
  let selectedPolygon = null;
  let hiddenPolygons = new Set();
  let leftSidebar = null;

  const setSidebarLeft = (sidebar) => {
    sidebarLeft = sidebar;
  };

  const parseCoordinates = (coordString) => {
    const coords = Array.isArray(coordString) ? coordString[0] : coordString;
    const cleanedString = coords.trim();
    return cleanedString.split(" ").map((point) => {
      const [lon, lat] = point.split(",").slice(0, 2);
      return [parseFloat(lat), parseFloat(lon)];
    });
  };

  const updateLayerList = () => {
    const layerList = document.getElementById("layer-list");
    if (!layerList) return;

    layerList.innerHTML = polygons
      .map((polygon) => {
        const isHidden = hiddenPolygons.has(polygon.data.polygonId);
        return `
        <div class="layer-item flex items-center justify-between p-2 border-b border-gray-200">
          <div class="flex items-center">
            <button onclick="polygonManager.togglePolygonVisibility('${
              polygon.data.polygonId
            }')" 
                    class="mr-2 p-1 rounded ${
                      isHidden ? "bg-gray-200" : "bg-blue-100"
                    }">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                ${
                  isHidden
                    ? '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />'
                    : '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />'
                }
              </svg>
            </button>
            <span class="${isHidden ? "text-gray-400" : "text-gray-800"}">${
          polygon.data.name
        }</span>
          </div>
          <div class="flex items-center">
            <span class="text-xs px-2 py-1 rounded-full ${
              polygon.data.color ? "text-white" : "text-gray-800"
            }" 
                  style="background-color: ${polygon.data.fillColor || "#ccc"}">
              ${polygon.data.layer || "1"}
            </span>
          </div>
        </div>
      `;
      })
      .join("");
  };

  // Fungsi untuk menghitung luas dalam km²
  const calculateArea = (coordinates) => {
    const polygon = turf.polygon([coordinates]);
    const area = turf.area(polygon); // Luas dalam meter persegi
    return (area / 1000000).toFixed(6); // 6 angka desimal
  };

  const addPolygon = (data) => {
    try {
      const parsedCoordinates = parseCoordinates(data.coordinates);

      // Hitung luas otomatis
      const calculatedArea = calculateArea([
        ...parsedCoordinates,
        parsedCoordinates[0],
      ]);

      const polygonData = {
        ...data,
        luas: `${calculatedArea} km² (otomatis)`,
        luasCalculated: parseFloat(calculatedArea),
      };

      const polygon = L.polygon(parsedCoordinates, {
        color: polygonData.color,
        fillColor: polygonData.fillColor,
        fillOpacity: 0.4,
        weight: 3,
      }).addTo(map);

      // Store the polygon ID in the layer for easy reference
      polygon._polygonId = polygonData.polygonId;

      polygon.on("click", function (e) {
        e.originalEvent.stopPropagation();

        if (selectedPolygon) {
          selectedPolygon.setStyle({
            weight: 3,
            fillOpacity: 0.4,
          });
        }

        this.setStyle({
          weight: 5,
          fillOpacity: 0.7,
        });

        selectedPolygon = this;
        showPolygonDetails(polygonData);
        map.fitBounds(this.getBounds(), { padding: [20, 20] });
      });

      polygon.on("mouseover", function () {
        if (this !== selectedPolygon) {
          this.setStyle({
            weight: 4,
            fillOpacity: 0.6,
          });
        }
      });

      polygon.on("mouseout", function () {
        if (this !== selectedPolygon) {
          this.setStyle({
            weight: 3,
            fillOpacity: 0.4,
          });
        }
      });

      polygons.push({
        polygon: polygon,
        data: data,
      });

      updateLayerList();
    } catch (error) {
      console.error("Error creating polygon:", error);
    }
  };

  // New function to toggle polygon visibility
  const togglePolygonVisibility = (polygonId) => {
    const polygonItem = polygons.find((p) => p.data.polygonId === polygonId);
    if (!polygonItem) return;

    if (hiddenPolygons.has(polygonId)) {
      // Unhide the polygon
      map.addLayer(polygonItem.polygon);
      hiddenPolygons.delete(polygonId);
    } else {
      // Hide the polygon
      map.removeLayer(polygonItem.polygon);
      hiddenPolygons.add(polygonId);

      // If the hidden polygon was selected, deselect it
      if (selectedPolygon && selectedPolygon._polygonId === polygonId) {
        selectedPolygon = null;
        resetSidebar();
      }
    }

    updateLayerList();
  };

  // Update loadAllPolygons to respect hidden state
  const loadAllPolygons = (polygonData) => {
    // Remember which polygons were hidden before reloading
    const previouslyHidden = new Set(hiddenPolygons);
    hiddenPolygons.clear();

    // Remove existing polygons
    polygons.forEach((item) => {
      map.removeLayer(item.polygon);
    });
    polygons = [];
    selectedPolygon = null;
    resetSidebar();

    const sortedPolygons = [...polygonData].sort((a, b) => a.layer - b.layer);

    sortedPolygons.forEach((data) => {
      addPolygon(data);
      // Re-apply hidden state if this polygon was hidden before
      if (previouslyHidden.has(data.polygonId)) {
        togglePolygonVisibility(data.polygonId);
      }
    });

    if (polygons.length > 0) {
      const visiblePolygons = polygons.filter(
        (p) => !hiddenPolygons.has(p.data.polygonId)
      );
      if (visiblePolygons.length > 0) {
        const group = new L.featureGroup(
          visiblePolygons.map((item) => item.polygon)
        );
        map.fitBounds(group.getBounds(), { padding: [50, 50] });
      }
    }

    if (sidebarLeft) {
      const polygonItems = polygons.map((item) => ({
        polygon: item.polygon,
        data: item.data,
      }));
      sidebarLeft.updatePolygons(polygonItems);
    }

    updateLayerList();
  };

  return {
    loadAllPolygons,
    togglePolygonVisibility,
    setSidebarLeft, // tambahkan method ini
  };
};
