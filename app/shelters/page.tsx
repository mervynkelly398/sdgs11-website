import ShelterFinder from "../../components/ShelterFinder";
import shelters from "../../data/shelters.json";
import dataSources from "../../data/data-sources.json";
import type { Shelter } from "../../types/shelter";

export default function SheltersPage() {
  const source = dataSources[0];

  return (
    <main className="page-section page-shelters">
      <div className="section-heading shelter-heading">
        <div>
          <h1>避難所検索</h1>
          <h2>自分の避難先を、平常時に決めておく。</h2>
          <p>施設名や住所で検索するか、現在地を使って近くの避難所を確認できます。</p>
        </div>
        <div className="shelter-data-count" aria-label={`${shelters.length}件の避難所データ`}>
          <strong>{shelters.length}</strong>
          <span>避難所データ</span>
        </div>
      </div>

      <ShelterFinder shelters={shelters as Shelter[]} />

      <div className="notice" role="note">
        現在表示している避難所情報は、授業発表用に整備したデモデータです。実際の災害時には、必ず自治体や公的機関が発表する最新情報を確認してください。
      </div>

      <section className="data-source-section" aria-labelledby="data-source-title">
        <p className="eyebrow">公式データ</p>
        <h2 id="data-source-title">データ出典</h2>
        <p>
          国土地理院が公開している「指定緊急避難場所・指定避難所データ」を参考に、京都市・大阪市・神戸市の避難場所・避難所データを表示しています。
        </p>
        <p>
          <a href={source.url} target="_blank" rel="noopener noreferrer">
            {source.name}
          </a>
        </p>
      </section>
    </main>
  );
}
