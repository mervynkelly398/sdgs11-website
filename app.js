const DEFAULT_POSITION = { lat: 34.85, lng: 135.55 };
const DEFAULT_ZOOM = 9;

const state = {
  shelters: [],
  userPosition: null,
  activeCity: "all",
  activeType: "all",
  activeDistance: "all",
  activeDisaster: "すべて",
  selectedShelterId: null,
  map: null,
  markers: new Map(),
  userMarker: null,
  mapResizeObserver: null,
  mapResizeTimer: null
};

const routes = [
  "home",
  "sdgs",
  "interviews",
  "statistics",
  "ideal-city",
  "shelters",
  "guide",
  "contact"
];

const elements = {};

document.addEventListener("DOMContentLoaded", () => {
  cacheElements();
  setupNavigation();
  setupCityNodes();
  setupContactForm();
  setupShelterControls();
  loadStatistics();
  loadShelters();
  activateRoute(getInitialRoute(), true);
});

function cacheElements() {
  elements.menuToggle = document.querySelector(".menu-toggle");
  elements.siteNav = document.querySelector(".site-nav");
  elements.navLinks = document.querySelectorAll("[data-route]");
  elements.pages = document.querySelectorAll(".page");
  elements.statisticsGrid = document.querySelector("#statistics-grid");
  elements.locateButton = document.querySelector("#locate-button");
  elements.cityFilter = document.querySelector("#city-filter");
  elements.typeFilter = document.querySelector("#type-filter");
  elements.distanceFilter = document.querySelector("#distance-filter");
  elements.disasterFilters = document.querySelector("#disaster-filters");
  elements.geoError = document.querySelector("#geo-error");
  elements.locationStatus = document.querySelector("#location-status");
  elements.locationMessage = document.querySelector("#location-message");
  elements.nearestName = document.querySelector("#nearest-name");
  elements.nearestDistance = document.querySelector("#nearest-distance");
  elements.resultCount = document.querySelector("#result-count");
  elements.shelterList = document.querySelector("#shelter-list");
  elements.selectedSummary = document.querySelector("#selected-summary");
}

function setupNavigation() {
  elements.menuToggle.addEventListener("click", () => {
    const isOpen = elements.siteNav.classList.toggle("is-open");
    elements.menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  window.addEventListener("hashchange", () => activateRoute(getInitialRoute(), true));

  elements.navLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const route = link.dataset.route;
      if (!route) return;

      event.preventDefault();
      if (window.location.hash !== `#${route}`) {
        history.pushState(null, "", `#${route}`);
      }
      activateRoute(route, true);
      elements.siteNav.classList.remove("is-open");
      elements.menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

function getInitialRoute() {
  const hash = window.location.hash.replace("#", "");
  return routes.includes(hash) ? hash : "home";
}

function activateRoute(route, scrollToTop = false) {
  elements.pages.forEach((page) => page.classList.toggle("is-active", page.id === route));
  elements.navLinks.forEach((link) => link.classList.toggle("is-active", link.dataset.route === route));

  if (scrollToTop) {
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  if (route === "shelters") {
    setTimeout(() => {
      initializeMap();
      scheduleMapResize(300);
    }, 80);
  }
}

function setupCityNodes() {
  const nodes = document.querySelectorAll(".city-node");
  const title = document.querySelector("#city-detail-title");
  const text = document.querySelector("#city-detail-text");

  nodes.forEach((node) => {
    node.addEventListener("click", () => {
      nodes.forEach((item) => item.classList.remove("is-selected"));
      node.classList.add("is-selected");
      title.textContent = node.dataset.cityTitle;
      text.textContent = node.dataset.cityText;
    });
  });
}

function setupContactForm() {
  const form = document.querySelector("#contact-form");
  const message = document.querySelector("#form-message");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const body = form.message.value.trim();

    if (!name) {
      message.textContent = "名前を入力してください。";
      return;
    }

    if (!email) {
      message.textContent = "メールアドレスを入力してください。";
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      message.textContent = "メールアドレスの形式を確認してください。";
      return;
    }

    if (!body) {
      message.textContent = "メッセージを入力してください。";
      return;
    }

    message.textContent = "お問い合わせありがとうございます。内容を確認しました。";
    form.reset();
  });
}

async function loadStatistics() {
  try {
    const response = await fetch("data/statistics.json");
    const data = await response.json();
    renderStatistics(data);
  } catch (error) {
    elements.statisticsGrid.innerHTML = '<p class="empty-state">統計データを読み込めませんでした。</p>';
  }
}

function renderStatistics(data) {
  elements.statisticsGrid.innerHTML = [
    renderBarChart("年齢層", data.ageGroups, "人"),
    renderDonutChart("住みやすさの満足度", data.satisfaction),
    renderBarChart("地域で不安に感じること", data.concerns, "人"),
    renderBarChart("防災意識", data.preparedness, "人")
  ].join("");
}

function renderBarChart(title, rows, unit) {
  const max = Math.max(...rows.map((row) => row.value));
  const bars = rows.map((row) => {
    const width = Math.max((row.value / max) * 100, 6);
    return `
      <div class="bar-row">
        <span>${row.label}</span>
        <span class="bar-track"><span class="bar-fill" style="width: ${width}%"></span></span>
        <strong>${row.value}${unit}</strong>
      </div>
    `;
  }).join("");

  return `<article class="chart-card"><h3>${title}</h3><div class="chart-bars">${bars}</div></article>`;
}

function renderDonutChart(title, rows) {
  const legend = rows.map((row) => `<span><b>${row.label}</b><strong>${row.value}%</strong></span>`).join("");
  return `<article class="chart-card"><h3>${title}</h3><div class="donut" aria-hidden="true"></div><div class="legend">${legend}</div></article>`;
}

function setupShelterControls() {
  elements.locateButton.addEventListener("click", requestCurrentPosition);

  elements.cityFilter.addEventListener("change", (event) => {
    state.activeCity = event.target.value;
    renderShelters();
  });

  elements.typeFilter.addEventListener("change", (event) => {
    state.activeType = event.target.value;
    renderShelters();
  });

  elements.distanceFilter.addEventListener("change", (event) => {
    state.activeDistance = event.target.value;
    renderShelters();
  });

  elements.disasterFilters.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    state.activeDisaster = button.dataset.disaster;
    elements.disasterFilters.querySelectorAll("button").forEach((item) => {
      item.classList.toggle("is-selected", item === button);
    });
    renderShelters();
  });
}

async function loadShelters() {
  try {
    const response = await fetch("data/shelters.json");
    state.shelters = await response.json();
    state.selectedShelterId = null;
    renderShelters();
  } catch (error) {
    elements.shelterList.innerHTML = '<p class="empty-state">避難所データを読み込めませんでした。</p>';
    elements.nearestName.textContent = "読み込み失敗";
    elements.nearestDistance.textContent = "データファイルを確認してください。";
  }
}

function initializeMap() {
  if (state.map || !window.L) return;

  state.map = L.map("shelter-map", {
    center: [DEFAULT_POSITION.lat, DEFAULT_POSITION.lng],
    zoom: DEFAULT_ZOOM,
    scrollWheelZoom: true
  });

  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap"
  }).addTo(state.map);

  setupMapResizeHandling();
  state.map.invalidateSize({ pan: false });
  scheduleMapResize(300);
  renderShelters();
}

function setupMapResizeHandling() {
  const mapElement = document.querySelector("#shelter-map");
  if (!mapElement) return;

  if (!state.mapResizeObserver && "ResizeObserver" in window) {
    state.mapResizeObserver = new ResizeObserver(() => scheduleMapResize(120));
    state.mapResizeObserver.observe(mapElement);
  }

  window.addEventListener("resize", () => scheduleMapResize(120), { passive: true });
}

function scheduleMapResize(delay = 300) {
  if (!state.map) return;

  window.clearTimeout(state.mapResizeTimer);
  state.mapResizeTimer = window.setTimeout(() => {
    state.map.invalidateSize({ pan: false });
  }, delay);
}

function requestCurrentPosition() {
  elements.geoError.textContent = "";

  if (!navigator.geolocation) {
    elements.geoError.textContent = "ブラウザが位置情報機能に対応していません。";
    return;
  }

  elements.locateButton.disabled = true;
  elements.locateButton.textContent = "現在地を確認中です";

  navigator.geolocation.getCurrentPosition(
    (position) => {
      state.userPosition = {
        lat: position.coords.latitude,
        lng: position.coords.longitude
      };
      elements.locationStatus.textContent = "現在地を取得しました";
      elements.locationMessage.textContent = "近い順に避難所を並べ替えています。";
      elements.locateButton.disabled = false;
      elements.locateButton.textContent = "現在地を再取得する";
      updateUserMarker();
      renderShelters();
      if (state.map) {
        state.map.setView([state.userPosition.lat, state.userPosition.lng], 14);
        scheduleMapResize(120);
      }
    },
    (error) => {
      elements.locateButton.disabled = false;
      elements.locateButton.textContent = "現在地を取得する";
      elements.geoError.textContent = getGeolocationError(error);
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 60000
    }
  );
}

function getGeolocationError(error) {
  if (error.code === error.PERMISSION_DENIED) return "位置情報の利用が許可されていません。";
  if (error.code === error.POSITION_UNAVAILABLE) return "現在地を取得できませんでした。";
  if (error.code === error.TIMEOUT) return "現在地の取得に時間がかかっています。もう一度お試しください。";
  return "現在地を取得できませんでした。";
}

function updateUserMarker() {
  if (!state.map || !state.userPosition) return;

  if (state.userMarker) {
    state.userMarker.setLatLng([state.userPosition.lat, state.userPosition.lng]);
    return;
  }

  state.userMarker = L.circleMarker([state.userPosition.lat, state.userPosition.lng], {
    radius: 10,
    color: "#ffffff",
    weight: 3,
    fillColor: "#246f92",
    fillOpacity: 1
  }).addTo(state.map);
  state.userMarker.bindPopup("現在地");
}

function renderShelters() {
  const sorted = getVisibleShelters();
  const selectedStillVisible = sorted.some((shelter) => shelter.id === state.selectedShelterId);
  if (!selectedStillVisible) state.selectedShelterId = sorted[0]?.id ?? null;

  renderShelterList(sorted);
  updateMapMarkers(sorted);
  updateFinderSummary(sorted);
  scheduleMapResize(120);
}

function getVisibleShelters() {
  const origin = state.userPosition ?? DEFAULT_POSITION;
  const maxDistance = state.activeDistance === "all" ? Infinity : Number(state.activeDistance);

  const filteredShelters = state.shelters
    .map((shelter) => ({
      ...shelter,
      distance: calculateDistance(origin.lat, origin.lng, shelter.lat, shelter.lng)
    }))
    .filter((shelter) => state.activeCity === "all" || shelter.city === state.activeCity)
    .filter((shelter) => state.activeType === "all" || shelter.type === state.activeType)
    .filter((shelter) => shelter.distance <= maxDistance)
    .filter((shelter) => state.activeDisaster === "すべて" || shelter.disasterTypes.includes(state.activeDisaster));

  if (state.userPosition) {
    return filteredShelters.sort((a, b) => a.distance - b.distance);
  }

  return filteredShelters.sort((a, b) => {
    if (a.city !== b.city) return a.city.localeCompare(b.city, "ja");
    return a.name.localeCompare(b.name, "ja");
  });
}

function renderShelterList(shelters) {
  if (!shelters.length) {
    elements.shelterList.innerHTML = '<p class="empty-state">条件に合う避難所がありません。表示範囲や対応災害を変更してください。</p>';
    return;
  }

  const originLabel = getOriginLabel();
  elements.shelterList.innerHTML = shelters.map((shelter) => {
    const selectedClass = shelter.id === state.selectedShelterId ? " is-selected" : "";
    return `
      <article class="shelter-card${selectedClass}" data-shelter-id="${shelter.id}" tabindex="0">
        <div>
          <div class="shelter-badges">
            <span>${shelter.city}</span>
            <span>${shelter.type}</span>
          </div>
          <h3>${shelter.name}</h3>
          <p>${shelter.address}</p>
        </div>
        <div class="shelter-meta">
          <span class="meta-box"><small>${originLabel}</small><strong>${formatDistance(shelter.distance)}</strong></span>
          <span class="meta-box"><small>データ源</small><strong>GSI</strong></span>
        </div>
        <p class="disaster-label">対応災害</p>
        <div class="disaster-tags">${shelter.disasterTypes.map((type) => `<span>${type}</span>`).join("")}</div>
        <button class="button route" type="button" data-route-button="${shelter.id}">経路を確認する</button>
      </article>
    `;
  }).join("");

  elements.shelterList.querySelectorAll(".shelter-card").forEach((card) => {
    card.addEventListener("click", (event) => {
      const routeButton = event.target.closest("[data-route-button]");
      const shelter = shelters.find((item) => item.id === card.dataset.shelterId);
      if (!shelter) return;

      if (routeButton) {
        openRoute(shelter);
        return;
      }

      selectShelter(shelter.id);
    });

    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectShelter(card.dataset.shelterId);
      }
    });
  });
}

function updateMapMarkers(shelters) {
  if (!state.map || !window.L) return;

  const visibleIds = new Set(shelters.map((shelter) => shelter.id));
  const originLabel = getOriginLabel();

  state.markers.forEach((marker, id) => {
    if (!visibleIds.has(id)) {
      marker.remove();
      state.markers.delete(id);
    }
  });

  shelters.forEach((shelter) => {
    const popup = `
      <div class="map-popup">
        <p><strong>${shelter.city}</strong>｜${shelter.type}</p>
        <h3>${shelter.name}</h3>
        <p>${shelter.address}</p>
        <p>${originLabel} ${formatDistance(shelter.distance)}</p>
        <p>対応災害：${shelter.disasterTypes.join("・")}</p>
      </div>
    `;

    if (state.markers.has(shelter.id)) {
      state.markers.get(shelter.id).setPopupContent(popup);
      return;
    }

    const marker = L.marker([shelter.lat, shelter.lng], { icon: getShelterIcon(shelter.type) }).addTo(state.map).bindPopup(popup);
    marker.on("click", () => selectShelter(shelter.id));
    state.markers.set(shelter.id, marker);
  });
}

function getShelterIcon(type) {
  const isEmergencyPlace = type === "指定緊急避難場所";
  return L.divIcon({
    className: `shelter-map-marker ${isEmergencyPlace ? "is-emergency-place" : "is-shelter"}`,
    html: `<span><b>${isEmergencyPlace ? "緊" : "所"}</b></span>`,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -31]
  });
}

function updateFinderSummary(shelters) {
  elements.resultCount.textContent = `${shelters.length}件表示中`;

  if (!shelters.length) {
    elements.nearestName.textContent = "候補なし";
    elements.nearestDistance.textContent = "条件を変更してください。";
    elements.selectedSummary.textContent = "表示できる避難所がありません。";
    return;
  }

  const nearest = shelters[0];
  const selected = shelters.find((shelter) => shelter.id === state.selectedShelterId) ?? nearest;
  const originLabel = getOriginLabel();
  elements.nearestName.textContent = nearest.name;
  elements.nearestDistance.textContent = `${originLabel} ${formatDistance(nearest.distance)}`;
  elements.selectedSummary.textContent = `${selected.name}を選択中。${originLabel} ${formatDistance(selected.distance)}です。`;
}

function selectShelter(id) {
  state.selectedShelterId = id;
  const shelters = getVisibleShelters();
  const shelter = shelters.find((item) => item.id === id);

  renderShelterList(shelters);
  updateFinderSummary(shelters);

  if (state.map && shelter) {
    state.map.setView([shelter.lat, shelter.lng], 15);
    const marker = state.markers.get(id);
    if (marker) marker.openPopup();
    scheduleMapResize(120);
  }
}

function openRoute(shelter) {
  const url = state.userPosition
    ? new URL("https://www.google.com/maps/dir/")
    : new URL("https://www.google.com/maps/search/");
  url.searchParams.set("api", "1");

  if (state.userPosition) {
    url.searchParams.set("origin", `${state.userPosition.lat},${state.userPosition.lng}`);
    url.searchParams.set("destination", `${shelter.lat},${shelter.lng}`);
    url.searchParams.set("travelmode", "walking");
  } else {
    url.searchParams.set("query", `${shelter.lat},${shelter.lng}`);
  }

  window.open(url.toString(), "_blank", "noopener,noreferrer");
}

function calculateDistance(lat1, lng1, lat2, lng2) {
  const earthRadius = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadius * c;
}

function toRadians(degrees) {
  return degrees * Math.PI / 180;
}

function getOriginLabel() {
  return state.userPosition ? "現在地から" : "基準地点から";
}

function formatDistance(distance) {
  if (distance < 1) return `${Math.round(distance * 1000)}m`;
  return `${distance.toFixed(1)}km`;
}
