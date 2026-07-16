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

  const selectedShelter = selectedShelterId
    ? visibleShelters.find((shelter) => shelter.id === selectedShelterId) ?? null
    : userPosition
      ? visibleShelters[0] ?? null
      : null;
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
    : visibleShelters.length > 0
      ? "地図のマーカーまたは一覧から避難所を選択できます。"
      : "表示できる避難所がありません。";

  return (
    <>
      <section className="finder-shell" aria-label="避難所検索ツール">
        <aside className="finder-panel">
          <div className="finder-search-field">
            <label htmlFor="shelter-search">施設名・住所から探す</label>
            <span className="finder-search-input">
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
            </span>
            <button className="button primary finder-location-button" type="button" onClick={requestCurrentPosition} disabled={isLocating}>
              <span aria-hidden="true">◎</span>
              {isLocating ? "現在地を確認中" : userPosition ? "現在地を更新" : "現在地から探す"}
            </button>
            <p className="error-message" role="alert" aria-live="polite">{geoError}</p>
          </div>

          <div className="control-group finder-segment-group">
            <span>エリアを選択</span>
            <div className="segment-row" role="group" aria-label="都市">
              {[["all", "すべて"], ["京都市", "京都市"], ["大阪市", "大阪市"], ["神戸市", "神戸市"]].map(([value, label]) => (
                <button className={activeCity === value ? "is-selected" : ""} key={value} type="button" onClick={() => { setActiveCity(value); setVisibleListCount(LIST_PAGE_SIZE); }}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="control-group finder-type-group">
            <span>施設の種類</span>
            <div className="type-button-row" role="group" aria-label="施設の種類">
              <button className={activeType === "指定緊急避難場所" ? "is-selected" : ""} type="button" onClick={() => { setActiveType(activeType === "指定緊急避難場所" ? "all" : "指定緊急避難場所"); setVisibleListCount(LIST_PAGE_SIZE); }}>
                <i aria-hidden="true">走</i>指定緊急避難場所
              </button>
              <button className={activeType === "指定避難所" ? "is-selected" : ""} type="button" onClick={() => { setActiveType(activeType === "指定避難所" ? "all" : "指定避難所"); setVisibleListCount(LIST_PAGE_SIZE); }}>
                <i aria-hidden="true">舎</i>指定避難所
              </button>
            </div>
          </div>

          <div className="control-group finder-disaster-group">
            <span>災害の種類</span>
            <div className="chip-row">
              {["洪水", "地震", "津波", "大規模な火事"].map((disaster) => (
                <button className={`chip${activeDisaster === disaster ? " is-selected" : ""}`} key={disaster} type="button" onClick={() => { setActiveDisaster(disaster); setVisibleListCount(LIST_PAGE_SIZE); }}>
                  {disaster}
                </button>
              ))}
            </div>
          </div>

          <details className="finder-more-filters">
            <summary>その他の条件</summary>
            <div className="control-group">
              <label htmlFor="distance-filter">現在地からの範囲</label>
              <select id="distance-filter" value={activeDistance} disabled={!userPosition} onChange={(event) => { setActiveDistance(event.target.value); setVisibleListCount(LIST_PAGE_SIZE); }}>
                <option value="all">{userPosition ? "距離を指定しない" : "現在地を使用してください"}</option>
                <option value="1">1km以内</option>
                <option value="3">3km以内</option>
                <option value="5">5km以内</option>
              </select>
            </div>
            <div className="chip-row finder-extra-disasters">
              {disasters.filter((item) => !["洪水", "地震", "津波", "大規模な火事"].includes(item)).map((disaster) => (
                <button className={`chip${activeDisaster === disaster ? " is-selected" : ""}`} key={disaster} type="button" onClick={() => { setActiveDisaster(disaster); setVisibleListCount(LIST_PAGE_SIZE); }}>
                  {disaster}
                </button>
              ))}
            </div>
            <label className="saved-only-toggle">
              <input type="checkbox" checked={favoriteOnly} onChange={(event) => setFavoriteOnly(event.target.checked)} />
              保存した避難所だけ表示
            </label>
          </details>

          <div className="finder-result-count">
            <span>検索結果</span>
            <strong>{visibleShelters.length}<small>件</small></strong>
          </div>
        </aside>

        <div className="finder-map-stage">
          <ShelterMap originLabel={originLabel} selectedShelterId={selectedShelter?.id ?? null} shelters={visibleShelters} userPosition={userPosition} onSelect={setSelectedShelterId} />
          {selectedShelter ? (
            <article className="selected-shelter-overlay" aria-label="選択中の避難所">
              <div className="selected-shelter-copy">
                <p><strong>{selectedShelter.city}</strong><i />{selectedShelter.type}</p>
                <h3>{selectedShelter.name}</h3>
                <span>⌖&nbsp; {selectedShelter.address.replace(/^.*?[市府県]/, "")}</span>
                <span>{originLabel} <b>{selectedShelter.distance === null ? "--" : formatDistance(selectedShelter.distance)}</b></span>
              </div>
              <div className="selected-shelter-tags" aria-label="対応災害">
                {selectedShelter.disasterTypes.slice(0, 3).map((type) => <span key={type}>{type}</span>)}
              </div>
              <div className="selected-shelter-actions">
                <button className="button route" type="button" onClick={() => openRoute(selectedShelter)}>♙&nbsp; 徒歩ルートを確認</button>
                <button className="overlay-icon-button" aria-label={favoriteIds.includes(selectedShelter.id) ? "保存から外す" : "この避難所を保存"} aria-pressed={favoriteIds.includes(selectedShelter.id)} type="button" onClick={() => toggleFavorite(selectedShelter.id)}>{favoriteIds.includes(selectedShelter.id) ? "★" : "☆"}</button>
                <button className="overlay-icon-button" aria-label="この避難所を共有" type="button" onClick={() => void shareSelectedShelter()}>↗</button>
                <button className="overlay-print-button" type="button" onClick={() => window.print()}>家族用メモを印刷</button>
              </div>
              <p className="form-message" aria-live="polite">{actionMessage}</p>
            </article>
          ) : null}
        </div>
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
