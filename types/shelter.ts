export type ShelterCity = "京都市" | "大阪市" | "神戸市";

export type ShelterType =
  | "指定緊急避難場所"
  | "指定避難所";

export type Shelter = {
  id: string;
  city: ShelterCity;
  type: ShelterType;
  name: string;
  address: string;
  lat: number;
  lng: number;
  disasterTypes: string[];
  source: string;
  note?: string;
};
