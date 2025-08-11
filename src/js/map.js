import L from "leaflet";

export const initializeMap = () => {
  const map = L.map("map").setView([-6.894, 107.804], 13);

  // Hanya layer satelit sebagai default
  const satelliteLayer = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    {
      attribution:
        "© Esri, DigitalGlobe, GeoEye, Earthstar Geographics, CNES/Airbus DS, USDA, USGS, AeroGRID, IGN, and the GIS User Community",
      maxZoom: 18, // Zoom maksimal normal
    }
  );

  // Tambahkan layer satelit ke map
  satelliteLayer.addTo(map);

  // Tambahkan skala dengan interval koordinat
  L.control
    .scale({
      position: "bottomright",
      metric: true,
      imperial: true,
      maxWidth: 200,
      updateWhenIdle: false,
    })
    .addTo(map);

  // Tambahkan zoom control yang lebih presisi
  map.removeControl(map.zoomControl); // Hapus default zoom control

  const customZoomControl = L.Control.extend({
    options: {
      position: "topleft",
    },
    onAdd: function (map) {
      const container = L.DomUtil.create("div", "custom-zoom-control");
      container.innerHTML = `
        <div style="background: white; border: 1px solid #ccc; border-radius: 4px; box-shadow: 0 2px 5px rgba(0,0,0,0.2);">
          <button id="zoom-in-btn" style="
            display: block;
            width: 30px;
            height: 30px;
            border: none;
            background: white;
            cursor: pointer;
            font-size: 18px;
            font-weight: bold;
            border-bottom: 1px solid #ccc;
          ">+</button>
          <button id="zoom-out-btn" style="
            display: block;
            width: 30px;
            height: 30px;
            border: none;
            background: white;
            cursor: pointer;
            font-size: 18px;
            font-weight: bold;
          ">−</button>
        </div>
      `;

      // Event listeners untuk zoom
      container.querySelector("#zoom-in-btn").onclick = (e) => {
        e.stopPropagation();
        const currentZoom = map.getZoom();
        map.setZoom(Math.min(currentZoom + 1, 18)); // Zoom increment 1 untuk normal
      };

      container.querySelector("#zoom-out-btn").onclick = (e) => {
        e.stopPropagation();
        const currentZoom = map.getZoom();
        map.setZoom(Math.max(currentZoom - 1, 1));
      };

      return container;
    },
  });

  map.addControl(new customZoomControl());

  // Mode control - toggle antara pan dan marker
  let currentMode = "pan"; // 'pan' atau 'marker'

  const modeControl = L.Control.extend({
    options: {
      position: "topright",
    },
    onAdd: function (map) {
      const container = L.DomUtil.create("div", "mode-control");
      container.innerHTML = `
        <div style="background: white; border: 1px solid #ccc; border-radius: 4px; box-shadow: 0 2px 5px rgba(0,0,0,0.2); padding: 5px;">
          <button id="pan-mode-btn" style="
            display: block;
            width: 40px;
            height: 35px;
            border: 1px solid #007cba;
            background: #007cba;
            color: white;
            cursor: pointer;
            margin-bottom: 2px;
            border-radius: 3px;
            font-size: 12px;
          ">✋</button>
          <button id="marker-mode-btn" style="
            display: block;
            width: 40px;
            height: 35px;
            border: 1px solid #ccc;
            background: white;
            color: #333;
            cursor: pointer;
            border-radius: 3px;
            font-size: 12px;
          ">📍</button>
        </div>
      `;

      return container;
    },
  });

  const modeControlInstance = new modeControl();
  map.addControl(modeControlInstance);

  // Event listeners untuk mode control
  setTimeout(() => {
    const panBtn = document.getElementById("pan-mode-btn");
    const markerBtn = document.getElementById("marker-mode-btn");

    panBtn.onclick = (e) => {
      e.stopPropagation();
      currentMode = "pan";
      panBtn.style.background = "#007cba";
      panBtn.style.color = "white";
      panBtn.style.borderColor = "#007cba";
      markerBtn.style.background = "white";
      markerBtn.style.color = "#333";
      markerBtn.style.borderColor = "#ccc";

      // Enable dragging
      map.dragging.enable();
      map.getContainer().style.cursor = "grab";
    };

    markerBtn.onclick = (e) => {
      e.stopPropagation();
      currentMode = "marker";
      markerBtn.style.background = "#007cba";
      markerBtn.style.color = "white";
      markerBtn.style.borderColor = "#007cba";
      panBtn.style.background = "white";
      panBtn.style.color = "#333";
      panBtn.style.borderColor = "#ccc";

      // Disable dragging untuk mode marker
      map.dragging.disable();
      map.getContainer().style.cursor = "crosshair";
    };
  }, 100);

  // Event listener untuk menambah marker (hanya popup)
  map.on("click", function (e) {
    if (currentMode === "marker") {
      const { lat, lng } = e.latlng;

      // Format koordinat dengan 4 desimal
      const latFormatted = lat.toFixed(4);
      const lngFormatted = lng.toFixed(4);

      // Buat popup langsung tanpa marker permanen
      // Buat popup langsung tanpa marker permanen
      const popup = L.popup({ maxWidth: 180 }) // Sedikit lebih lebar untuk font besar
        .setLatLng([lat, lng])
        .setContent(
          `
            <div style="text-align: center; min-width: 100px;">
              <h4 style="margin: 0 0 3px 0; color: #2c3e50; font-size: 16px;">📍 Koordinat</h4>
              <div style="background: #f8f9fa; border-radius: 3px; margin-bottom: 5px; font-size: 14px;">
                <div style="margin-bottom: 2px;">
                  <strong>Latitude:</strong> ${latFormatted}
                </div>
                <div>
                  <strong>Longitude:</strong> ${lngFormatted}
                </div>
              </div>
              <button onclick="copyCoordinates('${latFormatted}', '${lngFormatted}')" 
                      style="
                        background: #007cba;
                        color: white;
                        border: none;
                        border-radius: 3px;
                        cursor: pointer;
                        font-size: 14px;
                        margin-top: 3px;
                      ">
                📋 Copy Koordinat
              </button>
            </div>
          `
        )
        .openOn(map);
    }
  });

  // Global function untuk copy coordinates
  window.copyCoordinates = (lat, lng) => {
    const coords = `${lat}, ${lng}`;
    navigator.clipboard
      .writeText(coords)
      .then(() => {
        alert(`Koordinat disalin: ${coords}`);
      })
      .catch(() => {
        // Fallback untuk browser yang tidak support clipboard API
        const textArea = document.createElement("textarea");
        textArea.value = coords;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
        alert(`Koordinat disalin: ${coords}`);
      });
  };

  return {
    map,
    satelliteLayer,
    currentMode: () => currentMode,
  };
};
