import type { Shelter } from "../types/shelter";

type ShelterWithDistance = Shelter & { distance: number | null };

type ShelterCardProps = {
  isSelected: boolean;
  isFavorite: boolean;
  originLabel: string;
  shelter: ShelterWithDistance;
  onOpenRoute: (shelter: ShelterWithDistance) => void;
  onSelect: (id: string) => void;
  onToggleFavorite: (id: string) => void;
};

function formatDistance(distance: number | null) {
  if (distance === null) return "未取得";
  if (distance < 1) return `${Math.round(distance * 1000)}m`;
  return `${distance.toFixed(1)}km`;
}

export default function ShelterCard({ isSelected, isFavorite, originLabel, shelter, onOpenRoute, onSelect, onToggleFavorite }: ShelterCardProps) {
  return (
    <article className={`shelter-card${isSelected ? " is-selected" : ""}`}>
      <div className="shelter-card-heading">
        <div className="shelter-badges"><span>{shelter.city}</span><span>{shelter.type}</span></div>
        <button className="favorite-button" type="button" aria-label={isFavorite ? "保存から外す" : "この避難所を保存"} aria-pressed={isFavorite} onClick={(event) => { event.stopPropagation(); onToggleFavorite(shelter.id); }}>
          {isFavorite ? "★" : "☆"}
        </button>
      </div>
      <div>
        <h3>{shelter.name}</h3>
        <p>{shelter.address}</p>
      </div>
      <button className="select-shelter-button" type="button" aria-pressed={isSelected} onClick={() => onSelect(shelter.id)}>
        {isSelected ? "地図で選択中" : "地図でこの場所を表示"}
      </button>
      <div className="shelter-meta">
        <span className="meta-box"><small>{originLabel}</small><strong>{formatDistance(shelter.distance)}</strong></span>
        <span className="meta-box"><small>対応災害</small><strong>{shelter.disasterTypes.length}種類</strong></span>
      </div>
      <div className="disaster-tags" aria-label="対応災害">
        {shelter.disasterTypes.slice(0, 4).map((type) => <span key={type}>{type}</span>)}
        {shelter.disasterTypes.length > 4 ? <span>ほか{ shelter.disasterTypes.length - 4 }種類</span> : null}
      </div>
      <button className="button route" type="button" onClick={(event) => { event.stopPropagation(); onOpenRoute(shelter); }}>
        {shelter.distance === null ? "地図で場所を確認" : "徒歩ルートを確認"}
      </button>
    </article>
  );
}
