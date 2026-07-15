import Link from "next/link";
import { ArrowRightIcon, ChartIcon, MapPinIcon } from "../Icons";

export default function HomeHero() {
  return (
    <section id="home" className="page-home">
      <div className="hero-content">
        <p className="hero-kicker">SDGs 11｜住み続けられるまちづくりを</p>
        <h1 className="hero-title">理想の街への第一歩</h1>
        <p className="hero-subtitle">暮らし続けたい街を、みんなで考える。</p>
        <p className="hero-lead">
          京都・大阪・神戸を対象に、暮らしやすさと防災について調べました。
          聞き取りとアンケートから見えた課題を読み、近くの避難所を地図で確認できます。
        </p>
        <div className="hero-actions">
          <Link className="button hero-primary-button" href="/shelters">
            <MapPinIcon className="button-icon" />
            近くの避難所を探す
          </Link>
          <a className="button hero-secondary-button" href="#statistics">
            <ChartIcon className="button-icon" />
            調査結果を読む
          </a>
        </div>
        <dl className="hero-scope" aria-label="調査概要">
          <div><dt>対象</dt><dd>京都・大阪・神戸</dd></div>
          <div><dt>テーマ</dt><dd>暮らし・防災・移動</dd></div>
        </dl>
      </div>

      <figure className="hero-visual">
        <picture>
          <source
            srcSet="/images/hero-city-900.webp 900w, /images/hero-city-1400.webp 1400w"
            sizes="(max-width: 980px) calc(100vw - 40px), 55vw"
            type="image/webp"
          />
          <img
            src="/images/hero-city-1400.jpg"
            srcSet="/images/hero-city-900.jpg 900w, /images/hero-city-1400.jpg 1400w"
            sizes="(max-width: 980px) calc(100vw - 40px), 55vw"
            alt="京都の石畳の歩行者空間と木造の街並み"
            width="1400"
            height="1186"
            fetchPriority="high"
          />
        </picture>
        <figcaption className="hero-image-card">
          <span>01 / FIELD</span>
          <strong>日常の風景から、まちの安全を考える。</strong>
        </figcaption>
        <p className="hero-photo-credit">
          写真：
          <a
            href="https://commons.wikimedia.org/wiki/File:Pedestrian_road_with_pavements_and_paper_umbrellas,_Higashiyama-ku,_Kyoto,_Japan,_early_morning.jpg"
            rel="noreferrer"
            target="_blank"
          >
            Basile Morin / Wikimedia Commons
          </a>
          （
          <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="noreferrer" target="_blank">
            CC BY-SA 4.0
          </a>
          ・トリミング）
        </p>
      </figure>
      <a className="hero-scroll" href="#overview">
        調査の概要へ
        <ArrowRightIcon />
      </a>
    </section>
  );
}
