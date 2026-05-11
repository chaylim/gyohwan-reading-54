export type RegionOption = {
  code: string;
  label: string;
};

export type Profile = {
  id: string;
  email: string | null;
  nickname: string;
  region_code: string;
  region_label: string;
  bio: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export const REGION_OPTIONS: RegionOption[] = [
  { code: "SNU_ENT", label: "서울대입구" },
  { code: "SILLIM", label: "신림" },
  { code: "NAKSEONGDAE", label: "낙성대" },
  { code: "GANGNAM", label: "강남" },
  { code: "SEONGSU", label: "성수" },
];