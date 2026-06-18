import Link from "next/link";
import { ArrowRightIcon, MapPinIcon } from "../Icons";

export default function HomeHero() {
  return (
    <section id="home" className="page-home">
      <div className="hero-content">
        <p className="hero-kicker">SDGs 11｜住み続けられるまちづくりを</p>
        <h1 className="hero-title">暮らし続けたい街を、みんなで考える。</h1>
        <p className="hero-subtitle">理想の街への第一歩</p>
        <p className="hero-lead">
          安全に移動できること。安心して暮らせること。
          <br />
          災害が起きても、地域で支え合えること。
          <br />
          インタビューや統計データ、避難所マップを通して、
          <br />
          私たちが暮らし続けたい街の姿を考えます。
        </p>
        <div className="hero-actions">
          <a className="button hero-primary-button" href="#interviews">
            街の声を見る
            <ArrowRightIcon className="button-icon" />
          </a>
          <Link className="button hero-secondary-button" href="/shelters">
            <MapPinIcon className="button-icon" />
            近くの避難所を探す
          </Link>
        </div>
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
          <strong>安全で、つながりのある街へ</strong>
          <span>教育、医療、交通、防災。</span>
          <span>暮らしを支える仕組みを考えます。</span>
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
    </section>
  );
}
