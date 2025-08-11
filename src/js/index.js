import { polygonData } from "../data/polygons.js";
import { initializeMap } from "./map.js";
import { createPolygonManager } from "./polygonManager.js";
import { createSidebarLeft } from "./sidebarLeft.js";

// Inisialisasi aplikasi
document.addEventListener("DOMContentLoaded", () => {
  // Setup peta dengan hanya satelit layer
  const { map, satelliteLayer, centerMarker } = initializeMap();

  // Setup polygon manager
  const polygonManager = createPolygonManager(map);

  // Setup sidebar
  const sidebarLeft = createSidebarLeft(polygonManager);
  sidebarLeft.init(document.getElementById("sidebar-left"));

  // Export ke window untuk akses global
  window.sidebarLeft = sidebarLeft;
  window.mapInstance = {
    map,
    satelliteLayer,
    centerMarker,
    polygonManager,
  };

  // Auto-load semua polygon saat halaman dimuat
  setTimeout(() => {
    polygonManager.loadAllPolygons(polygonData);

    // Tampilkan info sukses di console
    console.log("🗺️ Peta Leaflet berhasil dimuat!");
    console.log("📍 Mode default: Drag/Pan");
    console.log("🎯 Klik tombol marker (📍) untuk menambah penanda");
    console.log("📏 Fitur tersedia: Scale, Compass, Zoom presisi tinggi");
  }, 1000);

  // Event listener untuk keyboard shortcuts (opsional)
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey) {
      switch (e.key) {
        case "+":
        case "=":
          e.preventDefault();
          const currentZoom = map.getZoom();
          map.setZoom(Math.min(currentZoom + 1, 18));
          break;
        case "-":
          e.preventDefault();
          const currentZoomOut = map.getZoom();
          map.setZoom(Math.max(currentZoomOut - 1, 1));
          break;
        case "m":
          e.preventDefault();
          // Toggle ke marker mode
          document.getElementById("marker-mode-btn")?.click();
          break;
        case "p":
          e.preventDefault();
          // Toggle ke pan mode
          document.getElementById("pan-mode-btn")?.click();
          break;
      }
    }
  });

  // Tambahkan info panel untuk shortcut keys (opsional)
  const infoControl = L.Control.extend({
    options: {
      position: "bottomleft",
    },
    onAdd: function (map) {
      const container = L.DomUtil.create("div", "info-control");
      container.innerHTML = `
        <div id="info-panel" style="
          background: rgba(255,255,255,0.9);
          border: 1px solid #ccc;
          border-radius: 4px;
          padding: 8px;
          font-size: 11px;
          color: #333;
          max-width: 200px;
          cursor: pointer;
          display: none;
        ">
          <strong>🎮 Shortcut Keys:</strong><br>
          Ctrl + Plus/Minus: Zoom<br>
          Ctrl + M: Mode Marker<br>
          Ctrl + P: Mode Pan<br>
          <small style="color: #666;">Klik untuk sembunyikan</small>
        </div>
        <button style="
          background: #007cba;
          color: white;
          border: none;
          border-radius: 3px;
          padding: 5px 8px;
          font-size: 10px;
          cursor: pointer;
        ">ℹ️</button>
      `;

      const button = container.querySelector("button");
      const panel = container.querySelector("#info-panel");

      button.onclick = (e) => {
        e.stopPropagation();
        panel.style.display = panel.style.display === "none" ? "block" : "none";
      };

      panel.onclick = (e) => {
        e.stopPropagation();
        panel.style.display = "none";
      };

      return container;
    },
  });

  map.addControl(new infoControl());

  console.log("✅ Aplikasi peta siap digunakan!");
});
