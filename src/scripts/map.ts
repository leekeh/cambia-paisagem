import type { Map as LeafletMap } from "leaflet";

interface Stop {
  lat: number;
  lng: number;
  /** In meters: the stop is somewhere in this area, such as the pickup */
  range?: number;
}

let cleanUp = () => {};

async function setUpMap(container: HTMLElement) {
  const { default: L } = await import("leaflet");
  if (!container.isConnected) return;

  const stops: Stop[] = JSON.parse(container.dataset.steps!);
  const items = stops.map((_, i) => document.getElementById(`step-${i + 1}`)!);
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const map: LeafletMap = L.map(container, { scrollWheelZoom: false });
  map.fitBounds(L.latLngBounds(stops.map(({ lat, lng }) => [lat, lng])), {
    padding: [40, 40],
  });
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution:
      '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19,
  }).addTo(map);
  L.polyline(
    stops.map(({ lat, lng }) => [lat, lng] as [number, number]),
    { color: "#c8102e", weight: 4, dashArray: "10 9" },
  ).addTo(map);

  const markers = stops.map(({ lat, lng }, i) => {
    const label = container.dataset.jump!.replace("%step%", String(i + 1));
    return L.marker([lat, lng], {
      icon: L.divIcon({ className: "stop", html: `${i + 1}`, iconSize: [32, 32] }),
      // Some stops are in the same place: the first one stays on top
      zIndexOffset: (stops.length - i) * 10,
      title: label,
      alt: label,
    })
      .addTo(map)
      .on("click", () => {
        items[i].scrollIntoView({ block: "center" });
        items[i].focus({ preventScroll: true });
        show(i);
      });
  });

  let active = -1;
  let area: L.Circle | undefined;
  function show(index: number) {
    if (index === active) return;
    markers[active]?.getElement()?.classList.remove("active");
    markers[active]?.setZIndexOffset((stops.length - active) * 10);
    markers[index].getElement()?.classList.add("active");
    markers[index].setZIndexOffset(1000);
    active = index;

    area?.remove();
    area = undefined;
    const { lat, lng, range } = stops[index];
    const options = { animate: !reducedMotion, duration: 0.9 };
    if (range) {
      area = L.circle([lat, lng], {
        radius: range,
        color: "#1746a2",
        weight: 2,
        fillOpacity: 0.15,
        interactive: false,
      }).addTo(map);
      map.flyToBounds(L.latLng(lat, lng).toBounds(range * 2), options);
    } else {
      map.flyTo([lat, lng], 14, options);
    }
  }

  // Beside the list, the map follows the stop in the middle of the screen
  const beside = matchMedia("(min-width: 900px)");
  const observer = new IntersectionObserver(
    (entries) => {
      if (!beside.matches) return;
      const entry = entries.find(({ isIntersecting }) => isIntersecting);
      if (entry) show(items.indexOf(entry.target as HTMLElement));
    },
    { rootMargin: "-45% 0px -45%" },
  );
  items.forEach((item) => observer.observe(item));

  cleanUp = () => {
    observer.disconnect();
    map.remove();
    cleanUp = () => {};
  };
}

document.addEventListener("astro:before-swap", () => cleanUp());
document.addEventListener("astro:page-load", () => {
  const container = document.querySelector<HTMLElement>("[data-map]");
  if (!container) return;
  // Load the map when the visitor gets near it
  new IntersectionObserver(
    ([entry], observer) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setUpMap(container);
    },
    { rootMargin: "600px" },
  ).observe(container);
});
