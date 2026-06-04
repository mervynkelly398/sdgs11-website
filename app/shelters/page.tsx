import ShelterFinder from "../../components/ShelterFinder";
import shelters from "../../data/shelters.json";
import dataSources from "../../data/data-sources.json";
import type { Shelter } from "../../types/shelter";

export default function SheltersPage() {
  const source = dataSources[0];

  return (
    <main className="page-section page-shelters">
      <div className="section-heading shelter-heading">
        <p className="eyebrow">中心機能</p>
        <h1>現在地から近くの避難所を探す</h1>
        <p>
          現在地を取得すると、近くにある避難所を地図と一覧で確認できます。
          災害時に慌てないために、普段から自分の周辺の避難場所を確認しておきましょう。
        </p>
      </div>

      <div className="notice" role="note">
        現在表示している避難所情報は、授業発表用に整備したデモデータです。実際の災害時には、必ず自治体や公的機関が発表する最新情報を確認してください。
      </div>

      <ShelterFinder shelters={shelters as Shelter[]} />

      <section className="data-source-section" aria-labelledby="data-source-title">
        <p className="eyebrow">公式データ</p>
        <h2 id="data-source-title">データ出典</h2>
        <p>
          本ページでは、国土地理院が公開している「指定緊急避難場所・指定避難所データ」を参考に、京都市・大阪市・神戸市の避難場所・避難所デモデータを表示しています。
        </p>
        <p>
          <a href={source.url} target="_blank" rel="noopener noreferrer">
            {source.name}
          </a>
        </p>
        <p>
          現在表示している避難所情報は、授業発表用に整備したデモデータです。実際の災害時には、必ず自治体や公的機関が発表する最新情報を確認してください。
        </p>
      </section>
    </main>
  );
}
