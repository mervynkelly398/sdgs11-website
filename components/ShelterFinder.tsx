"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import ShelterCard from "./ShelterCard";
import type { Shelter } from "../types/shelter";

const ShelterMap = dynamic(() => import("./ShelterMap"), { ssr: false });

type ShelterWithDistance = Shelter & { distance: number | null };

const LIST_PAGE_SIZE = 24;
const disasters = [
  "すべて",
  "洪水",
  "崖崩れ、土石流及び地滑り",
  "高潮",
  "地震",
  "津波",
  "大規模な火事",
  "内水氾濫",
  "火山現象",
  "指定避難所"
];

function toRadians(degrees: number) {
  return (degrees * Math.PI) / 180;
}

function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number) {
  const earthRadius = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistance(distance: number | null) {
  if (distance === null) return "位置情報未取得";
  if (distance < 1) return `${Math.round(distance * 1000)}m`;
  return `${distance.toFixed(1)}km`;
}

function getGeolocationError(error: GeolocationPositionError) {
  if (error.code === error.PERMISSION_DENIED) return "位置情報の利用が許可されていません。都市や施設名から検索できます。";
  if (error.code === error.POSITION_UNAVAILABLE) return "現在地を取得できませんでした。都市や施設名から検索してください。";
  if (error.code === error.TIMEOUT) return "現在地の取得に時間がかかっています。もう一度お試しください。";
  return "現在地を取得できませんでした。";
}

export default function ShelterFinder({ shelters }: { shelters: Shelter[] }) {
  const [activeCity, setActiveCity] = useState("all");
  const [activeType, setActiveType] = useState("all");
  const [activeDistance, setActiveDistance] = useState("all");
  const [activeDisaster, setActiveDisaster] = useState("すべて");
  const [searchQuery, setSearchQuery] = useState("");
  const [favoriteOnly, setFavoriteOnly] = useState(false);
  const [selectedShelterId, setSelectedShelterId] = useState<string | null>(null);
  const [userPosition, setUserPosition] = useState<{ lat: number; lng: number } | null>(null);
  const [geoError, setGeoError] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [visibleListCount, setVisibleListCount] = useState(LIST_PAGE_SIZE);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [actionMessage, setActionMessage] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem("sdg11-favorite-shelters") ?? "[]");
      if (Array.isArray(saved)) setFavoriteIds(saved.filter((id): id is string => typeof id === "string"));
      const initialShelter = new URLSearchParams(window.location.search).get("shelter");
      if (initialShelter && shelters.some((shelter) => shelter.id === initialShelter)) setSelectedShelterId(initialShelter);
    } catch { /* browser storage is optional */ }
  }, [shelters]);

  const visibleShelters = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase("ja");
    const maxDistance = activeDistance === "all" ? Infinity : Number(activeDistance);

    const rows: ShelterWithDistance[] = shelters
      .map((shelter) => ({
        ...shelter,
        distance: userPosition ? calculateDistance(userPosition.lat, userPosition.lng, shelter.lat, shelter.lng) : null
      }))
      .filter((shelter) => !query || `${shelter.name} ${shelter.address} ${shelter.city}`.toLocaleLowerCase("ja").includes(query))
      .filter((shelter) => activeCity === "all" || shelter.city === activeCity)
      .filter((shelter) => activeType === "all" || shelter.type === activeType)
      .filter((shelter) => !userPosition || shelter.distance === null || shelter.distance <= maxDistance)
      .filter((shelter) => activeDisaster === "すべて" || shelter.disasterTypes.includes(activeDisaster))
      .filter((shelter) => !favoriteOnly || favoriteIds.includes(shelter.id));

    if (userPosition) return rows.sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
    return rows.sort((a, b) => a.city === b.city ? a.name.localeCompare(b.name, "ja") : a.city.localeCompare(b.city, "ja"));
  }, [activeCity, activeDisaster, activeDistance, activeType, favoriteIds, favoriteOnly, searchQuery, shelters, userPosition]);

  const selectedShelter = visibleShelters.find((shelter) => shelter.id === selectedShelterId) ?? visibleShelters[0] ?? null;
  const displayedListShelters = visibleShelters.slice(0, visibleListCount);
  const originLabel = "現在地から";

  function requestCurrentPosition() {
    setGeoError("");
    if (!navigator.geolocation) {
      setGeoError("このブラウザでは位置情報を利用できません。都市や施設名から検索してください。");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserPosition({ lat: position.coords.latitude, lng: position.coords.longitude });
        setActiveDistance("all");
        setIsLocating(false);
      },
      (error) => {
        setGeoError(getGeolocationError(error));
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  function openRoute(shelter: ShelterWithDistance) {
    const url = userPosition ? new URL("https://www.google.com/maps/dir/") : new URL("https://www.google.com/maps/search/");
    url.searchParams.set("api", "1");
    if (userPosition) {
      url.searchParams.set("origin", `${userPosition.lat},${userPosition.lng}`);
      url.searchParams.set("destination", `${shelter.lat},${shelter.lng}`);
      url.searchParams.set("travelmode", "walking");
    } else {
      url.searchParams.set("query", `${shelter.lat},${shelter.lng}`);
    }
    window.open(url.toString(), "_blank", "noopener,noreferrer");
  }

  function toggleFavorite(id: string) {
    setFavoriteIds((current) => {
      const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
      window.localStorage.setItem("sdg11-favorite-shelters", JSON.stringify(next));
      setActionMessage(next.includes(id) ? "避難所をこの端末に保存しました。" : "保存から外しました。");
      return next;
    });
  }

  async function shareSelectedShelter() {
    if (!selectedShelter) return;
    const url = new URL(window.location.href);
    url.searchParams.set("shelter", selectedShelter.id);
    try {
      if (navigator.share) await navigator.share({ title: selectedShelter.name, text: "避難所情報", url: url.toString() });
      else {
        await navigator.clipboard.writeText(url.toString());
        setActionMessage("避難所へのリンクをコピーしました。");
      }
    } catch { /* share dialog may be cancelled */ }
  }

  const selectedSummary = selectedShelter
    ? userPosition
      ? `${selectedShelter.name}を選択中。現在地から${formatDistance(selectedShelter.distance)}です。`
      : `${selectedShelter.name}を選択中。距離を表示するには現在地を使用してください。`
    : "表示できる避難所がありません。";

  return (
    <>
      <section className="finder-start" aria-label="避難所を検索">
        <div className="finder-search-field">
          <label htmlFor="shelter-search">施設名・住所から探す</label>
          <input
            id="shelter-search"
            type="search"
            value={searchQuery}
            placeholder="例：京都市役所、中京区"
            onChange={(event) => {
              setSearchQuery(event.target.value);
              setVisibleListCount(LIST_PAGE_SIZE);
            }}
          />
        </div>
        <span className="finder-start-divider">または</span>
        <button className="button primary finder-location-button" type="button" onClick={requestCurrentPosition} disabled={isLocating}>
          {isLocating ? "現在地を確認中" : userPosition ? "現在地を更新" : "現在地から探す"}
        </button>
        <p className="error-message" role="alert" aria-live="polite">{geoError}</p>
      </section>

      <section className="finder-shell" aria-label="避難所検索ツール">
        <aside className="finder-panel">
          <div className="status-box">
            <p className="panel-label">検索結果</p>
            <h3>{userPosition ? "現在地に近い順" : "条件から探す"}</h3>
            <p>{visibleShelters.length}件を表示しています。</p>
          </div>

          <div className="control-group">
            <label htmlFor="city-filter">都市</label>
            <select id="city-filter" value={activeCity} onChange={(event) => { setActiveCity(event.target.value); setVisibleListCount(LIST_PAGE_SIZE); }}>
              <option value="all">すべての都市</option>
              <option value="京都市">京都市</option>
              <option value="大阪市">大阪市</option>
              <option value="神戸市">神戸市</option>
            </select>
          </div>

          <div className="control-group">
            <label htmlFor="type-filter">施設の種類</label>
            <select id="type-filter" value={activeType} onChange={(event) => { setActiveType(event.target.value); setVisibleListCount(LIST_PAGE_SIZE); }}>
              <option value="all">すべての種類</option>
              <option value="指定緊急避難場所">指定緊急避難場所</option>
              <option value="指定避難所">指定避難所</option>
            </select>
          </div>

          <div className="control-group">
            <label htmlFor="distance-filter">現在地からの範囲</label>
            <select id="distance-filter" value={activeDistance} disabled={!userPosition} onChange={(event) => { setActiveDistance(event.target.value); setVisibleListCount(LIST_PAGE_SIZE); }}>
              <option value="all">{userPosition ? "距離を指定しない" : "現在地を使用してください"}</option>
              <option value="1">1km以内</option>
              <option value="3">3km以内</option>
              <option value="5">5km以内</option>
            </select>
          </div>

          <label className="saved-only-toggle">
            <input type="checkbox" checked={favoriteOnly} onChange={(event) => setFavoriteOnly(event.target.checked)} />
            保存した避難所だけ表示
          </label>

          <div className="control-group control-group-wide">
            <span>対応災害</span>
            <div className="chip-row">
              {disasters.map((disaster) => (
                <button className={`chip${activeDisaster === disaster ? " is-selected" : ""}`} key={disaster} type="button" onClick={() => { setActiveDisaster(disaster); setVisibleListCount(LIST_PAGE_SIZE); }}>
                  {disaster}
                </button>
              ))}
            </div>
          </div>

          <div className="nearest-box">
            <p className="panel-label">選択中</p>
            <h3>{selectedShelter?.name ?? "候補なし"}</h3>
            <p>{selectedShelter ? userPosition ? `現在地から ${formatDistance(selectedShelter.distance)}` : selectedShelter.city : "条件を変更してください。"}</p>
          </div>

          <div className="finder-quick-actions">
            <button className="text-button" disabled={!selectedShelter} type="button" onClick={() => selectedShelter && toggleFavorite(selectedShelter.id)}>
              {selectedShelter && favoriteIds.includes(selectedShelter.id) ? "★ この避難所を保存済み" : "☆ この避難所を保存"}
            </button>
            <button className="text-button" disabled={!selectedShelter} type="button" onClick={() => void shareSelectedShelter()}>この避難所を共有</button>
            <button className="text-button" disabled={!selectedShelter} type="button" onClick={() => window.print()}>家族用メモを印刷</button>
          </div>
          <p className="form-message" aria-live="polite">{actionMessage}</p>
        </aside>

        <ShelterMap originLabel={originLabel} selectedShelterId={selectedShelter?.id ?? null} shelters={visibleShelters} userPosition={userPosition} onSelect={setSelectedShelterId} />
      </section>

      <section className="shelter-results" aria-labelledby="shelter-list-title">
        <div className="results-heading">
          <div>
            <p className="eyebrow">検索結果</p>
            <h3 id="shelter-list-title">避難所一覧</h3>
            <p className="result-total">{visibleShelters.length}件</p>
          </div>
          <p>{selectedSummary}</p>
        </div>

        <div className="shelter-list">
          {visibleShelters.length === 0 ? (
            <p className="empty-state">条件に合う避難所がありません。検索語や絞り込み条件を変更してください。</p>
          ) : displayedListShelters.map((shelter) => (
            <ShelterCard
              isFavorite={favoriteIds.includes(shelter.id)}
              isSelected={selectedShelter?.id === shelter.id}
              key={shelter.id}
              originLabel={originLabel}
              shelter={shelter}
              onOpenRoute={openRoute}
              onSelect={setSelectedShelterId}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>

        {visibleShelters.length > displayedListShelters.length ? (
          <button className="button secondary load-more-button" type="button" onClick={() => setVisibleListCount((count) => count + LIST_PAGE_SIZE)}>
            さらに表示する
          </button>
        ) : null}
      </section>

      {selectedShelter ? <section className="shelter-print-summary" aria-label="家族用避難情報"><h1>家族用・避難情報メモ</h1><h2>{selectedShelter.name}</h2><p>{selectedShelter.city}｜{selectedShelter.address}</p><p>種類：{selectedShelter.type}</p><p>対応災害：{selectedShelter.disasterTypes.join("・")}</p><hr /><p>集合場所：________________________________</p><p>連絡先・安否確認方法：________________________________</p><p>最終確認日：________________________________</p></section> : null}
    </>
  );
}
