(() => {
  const panel = document.querySelector('.map');
  const canvas = panel.querySelector('.street-map');

  function initialize() {
    const L = window.L;
    if (!L) return;
    const center = L.latLng(55.773697, 52.003553);
    const touch = matchMedia('(pointer: coarse)').matches;
    const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    canvas.hidden = false;
    const map = L.map(canvas, {
      zoomControl:false, scrollWheelZoom:false, dragging:!touch, touchZoom:!touch,
      zoomAnimation:animate, fadeAnimation:animate, markerZoomAnimation:animate,
      minZoom:17, maxZoom:19, zoomSnap:0.25, zoomDelta:0.5, maxBoundsViscosity:1
    }).setView(center, 17.5);
    map.attributionControl.setPrefix(false);

    // Use the local street plan; no requests to external tile servers.
    const origin = map.project(L.latLng(55.773607, 52.003589), 17).round();
    const bounds = [
      map.unproject(origin.add([-330, 230]), 17),
      map.unproject(origin.add([330, -230]), 17)
    ];
    const coverage = L.latLngBounds(bounds);
    L.imageOverlay('./assets/map.webp', coverage, {
      pane:'tilePane', attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);
    map.setMaxBounds(coverage);
    function fitLocalCoverage() {
      const minZoom = Math.max(17, map.getBoundsZoom(coverage, true));
      map.setMinZoom(Math.min(19, minZoom));
    }
    fitLocalCoverage();
    map.on('resize', fitLocalCoverage);
    L.control.zoom({zoomInTitle:'Приблизить', zoomOutTitle:'Отдалить'}).addTo(map);
    const title = 'Доктор М · Марджани, 2';
    L.marker(center, {
      title, alt:title, icon:L.divIcon({
        className:'clinic-marker', html:'<div class="clinic-pin"></div>',
        iconSize:[32,32], iconAnchor:[16,32], popupAnchor:[0,-32]
      })
    }).addTo(map).bindPopup(title, {closeButton:false});
    panel.querySelector('.map-preview-pin').hidden = true;
    panel.querySelector('.map-credit').hidden = true;
    if (touch) {
      const toggle = panel.querySelector('.map-touch');
      toggle.hidden = false;
      toggle.addEventListener('click', () => {
        const active = !map.dragging.enabled();
        for (const handler of [map.dragging, map.touchZoom]) {
          if (active) handler.enable();
          else handler.disable();
        }
        toggle.setAttribute('aria-pressed', String(active));
        toggle.textContent = active ? 'Завершить' : 'Управлять картой';
      });
    }
  }
  function load() {
    const script = document.createElement('script');
    script.src = './assets/leaflet/leaflet.js';
    script.onload = initialize;
    document.head.append(script);
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      load();
    }, {rootMargin:'300px'});
    observer.observe(panel);
  } else load();
})();
