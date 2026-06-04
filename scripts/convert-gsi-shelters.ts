import fs from "node:fs";
import path from "node:path";
import { TextDecoder } from "node:util";

const SOURCE_NAME = "国土地理院 指定緊急避難場所・指定避難所データ";
const DEMO_SOURCE_NAME = "国土地理院 指定緊急避難場所・指定避難所データを参考にした授業用デモデータ";
const MINIMUM_EXPECTED_COUNT = 60;

type CityConfig = {
  city: "京都市" | "大阪市" | "神戸市";
  prefix: "kyoto" | "osaka" | "kobe";
  file: string;
};

type ShelterType = "指定緊急避難場所" | "指定避難所";

type OutputShelter = {
  id: string;
  city: CityConfig["city"];
  type: ShelterType;
  name: string;
  address: string;
  lat: number;
  lng: number;
  disasterTypes: string[];
  source: string;
  note: string;
};

type ImportStats = {
  total: number;
  missingName: number;
  missingAddress: number;
  missingLatLng: number;
  duplicated: number;
  imported: number;
};

type DemoBase = {
  name: string;
  address: string;
  lat: number;
  lng: number;
};

const cityConfigs: CityConfig[] = [
  {
    city: "京都市",
    prefix: "kyoto",
    file: "data/official/kyoto-gsi.csv"
  },
  {
    city: "大阪市",
    prefix: "osaka",
    file: "data/official/osaka-gsi.csv"
  },
  {
    city: "神戸市",
    prefix: "kobe",
    file: "data/official/kobe-gsi.csv"
  }
];

const disasterColumns = [
  "洪水",
  "崖崩れ、土石流及び地滑り",
  "高潮",
  "地震",
  "津波",
  "大規模な火事",
  "内水氾濫",
  "火山現象"
];

const enabledValues = ["1", "○", "〇", "可", "true", "TRUE"];

const nameKeys = [
  "施設・場所名",
  "施設場所名",
  "施設名",
  "名称",
  "避難所名",
  "避難場所名",
  "name"
];

const addressKeys = [
  "住所",
  "所在地",
  "所在地住所",
  "住所表記",
  "所在地_住所",
  "address"
];

const latKeys = [
  "緯度",
  "緯度（10進法）",
  "latitude",
  "lat",
  "Y",
  "y"
];

const lngKeys = [
  "経度",
  "経度（10進法）",
  "longitude",
  "lng",
  "lon",
  "X",
  "x"
];

const demoBases: Record<CityConfig["prefix"], DemoBase[]> = {
  kyoto: [
    { name: "京都市立北総合支援学校", address: "京都府京都市上京区堀川通上立売下る", lat: 35.0329, lng: 135.7511 },
    { name: "京都市立御所南小学校", address: "京都府京都市中京区柳馬場通夷川上る", lat: 35.0148, lng: 135.7639 },
    { name: "京都市立洛央小学校", address: "京都府京都市下京区仏光寺通東洞院東入", lat: 35.0005, lng: 135.7627 },
    { name: "京都市立春日丘中学校", address: "京都府京都市伏見区日野谷寺町50", lat: 34.9473, lng: 135.8154 },
    { name: "京都市立西京高等学校", address: "京都府京都市中京区西ノ京東中合町1", lat: 35.0107, lng: 135.7332 },
    { name: "京都市立嵯峨小学校", address: "京都府京都市右京区嵯峨釈迦堂大門町35", lat: 35.0196, lng: 135.6768 },
    { name: "京都市立梅津小学校", address: "京都府京都市右京区梅津中村町38", lat: 35.0031, lng: 135.6942 },
    { name: "京都市立衣笠小学校", address: "京都府京都市北区平野宮本町19", lat: 35.0341, lng: 135.7299 },
    { name: "京都市立大宅小学校", address: "京都府京都市山科区大宅五反畑町69-2", lat: 34.9725, lng: 135.8239 },
    { name: "京都市立醍醐小学校", address: "京都府京都市伏見区醍醐東大路町31-1", lat: 34.9514, lng: 135.8133 },
    { name: "京都市立久世西小学校", address: "京都府京都市南区久世上久世町454", lat: 34.9632, lng: 135.7079 },
    { name: "京都市立桂坂小学校", address: "京都府京都市西京区御陵大枝山町2丁目1-52", lat: 34.9812, lng: 135.6692 },
    { name: "京都市立松尾小学校", address: "京都府京都市西京区松尾井戸町32", lat: 34.9991, lng: 135.6871 },
    { name: "京都市立紫野小学校", address: "京都府京都市北区紫野下築山町21", lat: 35.0414, lng: 135.7441 },
    { name: "京都市立明徳小学校", address: "京都府京都市左京区岩倉忠在地町221", lat: 35.0729, lng: 135.7851 },
    { name: "京都市立上賀茂小学校", address: "京都府京都市北区上賀茂烏帽子ケ垣内町1", lat: 35.0587, lng: 135.7525 },
    { name: "京都市立桃山小学校", address: "京都府京都市伏見区桃山町本多上野107", lat: 34.9306, lng: 135.7731 },
    { name: "京都市立東山泉小中学校", address: "京都府京都市東山区大和大路通七条下る", lat: 34.9864, lng: 135.7715 },
    { name: "京都市立伏見板橋小学校", address: "京都府京都市伏見区下板橋町610", lat: 34.9368, lng: 135.7611 },
    { name: "京都市立修学院小学校", address: "京都府京都市左京区修学院沖殿町1", lat: 35.05118, lng: 135.79112 }
  ],
  osaka: [
    { name: "大阪市立中大江小学校", address: "大阪府大阪市中央区糸屋町2丁目3-14", lat: 34.6848, lng: 135.5129 },
    { name: "大阪市立西船場小学校", address: "大阪府大阪市西区江戸堀1丁目21-28", lat: 34.6901, lng: 135.4936 },
    { name: "大阪市立豊崎小学校", address: "大阪府大阪市北区豊崎4丁目5-9", lat: 34.7136, lng: 135.5009 },
    { name: "大阪市立滝川小学校", address: "大阪府大阪市北区天満1丁目24-15", lat: 34.6949, lng: 135.5197 },
    { name: "大阪市立大淀小学校", address: "大阪府大阪市北区大淀中4丁目10-33", lat: 34.7022, lng: 135.4858 },
    { name: "大阪市立新北野中学校", address: "大阪府大阪市淀川区新北野2丁目13-37", lat: 34.7162, lng: 135.4724 },
    { name: "大阪市立十三小学校", address: "大阪府大阪市淀川区十三東4丁目3-6", lat: 34.7214, lng: 135.4855 },
    { name: "大阪市立佃小学校", address: "大阪府大阪市西淀川区佃1丁目21-12", lat: 34.7113, lng: 135.4462 },
    { name: "大阪市立伝法小学校", address: "大阪府大阪市此花区伝法3丁目13-10", lat: 34.6862, lng: 135.4552 },
    { name: "大阪市立波除小学校", address: "大阪府大阪市港区波除3丁目6-8", lat: 34.6695, lng: 135.4629 },
    { name: "大阪市立南市岡小学校", address: "大阪府大阪市港区南市岡2丁目6-35", lat: 34.6644, lng: 135.4652 },
    { name: "大阪市立三軒家西小学校", address: "大阪府大阪市大正区三軒家西1丁目20-26", lat: 34.6621, lng: 135.4765 },
    { name: "大阪市立聖和小学校", address: "大阪府大阪市天王寺区寺田町1丁目6-37", lat: 34.6486, lng: 135.5212 },
    { name: "大阪市立大国小学校", address: "大阪府大阪市浪速区大国1丁目9-3", lat: 34.6542, lng: 135.4976 },
    { name: "大阪市立新今宮小学校", address: "大阪府大阪市西成区花園北1丁目8-32", lat: 34.6496, lng: 135.5007 },
    { name: "大阪市立天下茶屋小学校", address: "大阪府大阪市西成区聖天下1丁目11-35", lat: 34.6371, lng: 135.5003 },
    { name: "大阪市立晴明丘小学校", address: "大阪府大阪市阿倍野区晴明通10-34", lat: 34.6286, lng: 135.5074 },
    { name: "大阪市立田辺小学校", address: "大阪府大阪市東住吉区田辺2丁目3-34", lat: 34.6251, lng: 135.5248 },
    { name: "大阪市立喜連小学校", address: "大阪府大阪市平野区喜連7丁目6-4", lat: 34.6097, lng: 135.5531 },
    { name: "大阪市立加美小学校", address: "大阪府大阪市平野区加美正覚寺3丁目13-35", lat: 34.6266, lng: 135.5693 },
    { name: "大阪市立茨田北小学校", address: "大阪府大阪市鶴見区浜3丁目8-66", lat: 34.7121, lng: 135.5858 },
    { name: "大阪市立今福小学校", address: "大阪府大阪市城東区今福南2丁目1-53", lat: 34.6965, lng: 135.5554 },
    { name: "大阪市立鯰江東小学校", address: "大阪府大阪市城東区今福東1丁目3-26", lat: 34.7013, lng: 135.5576 },
    { name: "大阪市立鶴橋小学校", address: "大阪府大阪市生野区鶴橋3丁目4-50", lat: 34.6626, lng: 135.5327 },
    { name: "大阪市立巽東小学校", address: "大阪府大阪市生野区巽東3丁目8-13", lat: 34.6447, lng: 135.5551 }
  ],
  kobe: [
    { name: "神戸市立こうべ小学校", address: "兵庫県神戸市中央区中山手通4丁目23-2", lat: 34.6965, lng: 135.1846 },
    { name: "神戸市立港島学園", address: "兵庫県神戸市中央区港島中町3丁目2-3", lat: 34.6669, lng: 135.2131 },
    { name: "神戸市立湊小学校", address: "兵庫県神戸市兵庫区荒田町1丁目21-1", lat: 34.6799, lng: 135.1674 },
    { name: "神戸市立兵庫大開小学校", address: "兵庫県神戸市兵庫区大開通4丁目1-39", lat: 34.6732, lng: 135.1642 },
    { name: "神戸市立長田南小学校", address: "兵庫県神戸市長田区神楽町1丁目3-1", lat: 34.6587, lng: 135.1469 },
    { name: "神戸市立蓮池小学校", address: "兵庫県神戸市長田区大谷町1丁目1-10", lat: 34.6658, lng: 135.1417 },
    { name: "神戸市立板宿小学校", address: "兵庫県神戸市須磨区菊池町1丁目2-1", lat: 34.6605, lng: 135.1334 },
    { name: "神戸市立西須磨小学校", address: "兵庫県神戸市須磨区行幸町3丁目4-18", lat: 34.6441, lng: 135.1138 },
    { name: "神戸市立垂水小学校", address: "兵庫県神戸市垂水区日向2丁目4-6", lat: 34.6301, lng: 135.0561 },
    { name: "神戸市立霞ケ丘小学校", address: "兵庫県神戸市垂水区霞ケ丘4丁目6-16", lat: 34.6379, lng: 135.0482 },
    { name: "神戸市立本多聞小学校", address: "兵庫県神戸市垂水区本多聞4丁目4-1", lat: 34.6591, lng: 135.0429 },
    { name: "神戸市立星陵台中学校", address: "兵庫県神戸市垂水区星陵台4丁目3-3", lat: 34.6508, lng: 135.0437 },
    { name: "神戸市立有野小学校", address: "兵庫県神戸市北区有野中町3丁目17-1", lat: 34.8221, lng: 135.2266 },
    { name: "神戸市立唐櫃小学校", address: "兵庫県神戸市北区唐櫃台2丁目39-1", lat: 34.7932, lng: 135.2175 },
    { name: "神戸市立井吹東小学校", address: "兵庫県神戸市西区井吹台東町5丁目32", lat: 34.6962, lng: 135.0295 },
    { name: "神戸市立糀台小学校", address: "兵庫県神戸市西区糀台3丁目32-1", lat: 34.7197, lng: 135.0177 },
    { name: "神戸市立住吉小学校", address: "兵庫県神戸市東灘区住吉東町4丁目1-31", lat: 34.7159, lng: 135.2652 },
    { name: "神戸市立魚崎小学校", address: "兵庫県神戸市東灘区魚崎中町4丁目10-8", lat: 34.7118, lng: 135.2691 },
    { name: "神戸市立灘小学校", address: "兵庫県神戸市灘区千旦通1丁目5-1", lat: 34.7112, lng: 135.2331 },
    { name: "神戸市立摩耶小学校", address: "兵庫県神戸市灘区畑原通4丁目1-1", lat: 34.7187, lng: 135.2221 }
  ]
};

function readCsv(filePath: string) {
  const buffer = fs.readFileSync(filePath);
  let text = buffer.toString("utf8");

  if (text.includes("�")) {
    text = new TextDecoder("shift_jis").decode(buffer);
  }

  return parseCsv(text);
}

function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let current = "";
  let row: string[] = [];
  let inQuotes = false;
  const normalizedText = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  for (let index = 0; index < normalizedText.length; index += 1) {
    const char = normalizedText[index];
    const nextChar = normalizedText[index + 1];

    if (char === '"' && inQuotes && nextChar === '"') {
      current += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (char === "," && !inQuotes) {
      row.push(current);
      current = "";
      continue;
    }

    if (char === "\n" && !inQuotes) {
      row.push(current);
      rows.push(row);
      row = [];
      current = "";
      continue;
    }

    current += char;
  }

  if (current || row.length) {
    row.push(current);
    rows.push(row);
  }

  const [headers, ...body] = rows
    .filter((cells) => cells.some((cell) => cell.trim() !== ""))
    .map((cells) => cells.map((cell) => cell.replace(/^\uFEFF/, "").trim()));

  if (!headers) return [];

  return body.map((cells) => {
    return headers.reduce<Record<string, string>>((record, header, index) => {
      record[header] = cells[index]?.trim() ?? "";
      return record;
    }, {});
  });
}

function pick(row: Record<string, string>, keys: string[]) {
  for (const key of keys) {
    if (row[key] && row[key].trim() !== "") {
      return row[key].trim();
    }
  }
  return "";
}

function toNumber(value: string) {
  if (!value) return NaN;

  const normalized = value
    .replace(/[０-９．]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0xfee0))
    .replace(",", ".")
    .trim();

  return Number(normalized);
}

function getDisasterTypes(row: Record<string, string>) {
  return disasterColumns.filter((key) => enabledValues.includes((row[key] ?? "").trim()));
}

function getShelterType(row: Record<string, string>, disasterTypes: string[]): ShelterType {
  const rawType = pick(row, ["種別", "施設種別", "指定区分", "区分"]);

  if (rawType.includes("指定緊急避難場所")) {
    return "指定緊急避難場所";
  }

  if (rawType.includes("指定避難所")) {
    return "指定避難所";
  }

  if (disasterTypes.length > 0) {
    return "指定緊急避難場所";
  }

  return "指定避難所";
}

const shelters: OutputShelter[] = [];
const seen = new Set<string>();

for (const config of cityConfigs) {
  const filePath = path.join(process.cwd(), config.file);
  const stats: ImportStats = {
    total: 0,
    missingName: 0,
    missingAddress: 0,
    missingLatLng: 0,
    duplicated: 0,
    imported: 0
  };

  if (!fs.existsSync(filePath)) {
    console.warn(`CSV file not found: ${filePath}`);
    continue;
  }

  const rows = readCsv(filePath);
  console.log("CSV file:", config.file);
  console.log("Rows:", rows.length);
  console.log("Headers:", Object.keys(rows[0] ?? {}));

  rows.forEach((row, index) => {
    stats.total += 1;
    const name = pick(row, nameKeys);
    const address = pick(row, addressKeys);
    const latText = pick(row, latKeys);
    const lngText = pick(row, lngKeys);
    const sourceId = pick(row, ["共通ID", "ID", "施設ID"]);
    const lat = toNumber(latText);
    const lng = toNumber(lngText);

    if (!name) {
      stats.missingName += 1;
      return;
    }

    if (!address) {
      stats.missingAddress += 1;
      return;
    }

    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      stats.missingLatLng += 1;
      return;
    }

    const disasterTypes = getDisasterTypes(row);
    const type = getShelterType(row, disasterTypes);
    const normalizedDisasterTypes =
      type === "指定避難所" && disasterTypes.length === 0
        ? ["指定避難所"]
        : disasterTypes;
    const dedupeKey = `${config.city}-${name}-${address}`;

    if (seen.has(dedupeKey)) {
      stats.duplicated += 1;
      return;
    }

    seen.add(dedupeKey);

    shelters.push({
      id: sourceId || `${config.prefix}-${String(index + 1).padStart(4, "0")}`,
      city: config.city,
      type,
      name,
      address,
      lat,
      lng,
      disasterTypes: normalizedDisasterTypes,
      source: SOURCE_NAME,
      note: pick(row, ["備考", "注記", "その他"])
    });
    stats.imported += 1;
  });

  console.log(config.city, stats);
}

let usedDemoExpansion = false;

if (shelters.length < MINIMUM_EXPECTED_COUNT) {
  console.warn(
    `Warning: only ${shelters.length} shelters generated. This is too few for Kyoto, Osaka and Kobe. Please check CSV files or column mapping.`
  );
  console.warn("Official CSV files appear to be too small. Expanding with classroom demo data.");
  usedDemoExpansion = true;
  expandWithDemoData();
}

function expandWithDemoData() {
  for (const config of cityConfigs) {
    const bases = demoBases[config.prefix];

    bases.forEach((base, index) => {
      const disasterTypes =
        index % 5 === 1
          ? ["指定避難所"]
          : index % 5 === 2
            ? ["高潮", "津波", "地震"]
            : index % 5 === 3
              ? ["洪水", "内水氾濫", "地震"]
              : ["洪水", "地震", "大規模な火事"];
      const type: ShelterType = disasterTypes.includes("指定避難所") ? "指定避難所" : "指定緊急避難場所";
      const dedupeKey = `${config.city}-${base.name}-${base.address}`;

      if (seen.has(dedupeKey)) {
        return;
      }

      seen.add(dedupeKey);
      shelters.push({
        id: `${config.prefix}-demo-${String(index + 1).padStart(3, "0")}`,
        city: config.city,
        type,
        name: base.name,
        address: base.address,
        lat: base.lat,
        lng: base.lng,
        disasterTypes,
        source: DEMO_SOURCE_NAME,
        note: "授業発表用に整備したデモデータです。"
      });
    });
  }
}

if (shelters.length < MINIMUM_EXPECTED_COUNT) {
  console.warn(
    `Warning: only ${shelters.length} shelters generated after demo expansion. Please add more CSV rows or demo records.`
  );
}

const counts = shelters.reduce<Record<string, number>>((acc, shelter) => {
  if (usedDemoExpansion) {
    shelter.source = DEMO_SOURCE_NAME;
    shelter.note = shelter.note || "授業発表用に整備したデモデータです。";
  }
  acc[shelter.city] = (acc[shelter.city] ?? 0) + 1;
  return acc;
}, {});

fs.mkdirSync(path.join(process.cwd(), "data"), { recursive: true });
fs.writeFileSync(
  path.join(process.cwd(), "data/shelters.json"),
  `${JSON.stringify(shelters, null, 2)}\n`,
  "utf8"
);

console.log("Shelter counts by city:", counts);
console.log(`Generated ${shelters.length} shelters.`);
