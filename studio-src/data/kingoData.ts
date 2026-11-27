export const GOOGLE_PLAY_URL =
  "https://play.google.com/store/apps/details?id=com.sunbrickstudio.kingo";

export const SUPPORT_EMAIL = "sunbrickstudio.support@gmail.com";

export interface KingoWorld {
  id: string;
  name: string;
  subtitle: string;
  backdropUrl: string;
  accentHex: string;
  glowRgba: string;
}

export const KINGO_WORLDS: KingoWorld[] = [
  {
    id: "iznik",
    name: "İznik Çini",
    subtitle: "Gün ışığı vuran turkuaz çiniler ve el yapımı lale parşömeni",
    backdropUrl: "/assets/iznik_bg.webp",
    accentHex: "#38bdf8",
    glowRgba: "rgba(56, 189, 248, 0.22)",
  },
  {
    id: "saray",
    name: "Saray Divanı",
    subtitle: "Bordo kadife zemin üzerinde altın tezhip işlemeli divan masası",
    backdropUrl: "/assets/saray_bg.webp",
    accentHex: "#f59e0b",
    glowRgba: "rgba(245, 158, 11, 0.24)",
  },
  {
    id: "klasik",
    name: "Klasik Meşe",
    subtitle: "Sıcak ceviz ve meşe dokulu geleneksel kelime tahtası",
    backdropUrl: "/assets/klasik_bg.webp",
    accentHex: "#eab308",
    glowRgba: "rgba(234, 179, 8, 0.2)",
  },
  {
    id: "mermer",
    name: "Mermer Salon",
    subtitle: "Doğal damarlı açık taş yüzey ve berrak salon akustiği",
    backdropUrl: "/assets/mermer_bg.webp",
    accentHex: "#cbd5e1",
    glowRgba: "rgba(203, 213, 225, 0.18)",
  },
  {
    id: "kiraathane",
    name: "Kıraathane",
    subtitle: "Yeşil çuha masa örtüsü ve dost meclisi sıcaklığı",
    backdropUrl: "/assets/kiraathane_bg.webp",
    accentHex: "#34d399",
    glowRgba: "rgba(52, 211, 153, 0.2)",
  },
  {
    id: "kaptan",
    name: "Kaptan Köşkü",
    subtitle: "Pusula, harita ve açık deniz esintili güverte masası",
    backdropUrl: "/assets/kaptan_bg.webp",
    accentHex: "#60a5fa",
    glowRgba: "rgba(96, 165, 250, 0.22)",
  },
];

export interface KingoMode {
  id: string;
  title: string;
  badge: string;
  summary: string;
  detail: string;
}

export const KINGO_MODES: KingoMode[] = [
  {
    id: "daily",
    title: "Günün Kelimesi & Süper Kelime",
    badge: "5 & 7 Harf",
    summary:
      "Her gün tüm oyuncular için yenilenen ortak 5 harfli bulmaca ve anlam açıklamalı 7 harfli Süper Kelime turu.",
    detail:
      "İnternet bağlantısı olmasa bile kendi ritminde oynayabilir, çözdüğün kelimelerin sözlük anlamlarını anında keşfedebilirsin.",
  },
  {
    id: "multiplayer",
    title: "Arkadaşlarla Canlı Masa",
    badge: "4 Kişilik Oda",
    summary:
      "Hızlı eşleşmeyle veya tek dokunuşluk davet bağlantısıyla kurulan özel odalarda aynı anda kelime yarışı.",
    detail:
      "Klasik sözlüğün yanında Bilim, Tarih, Sanat, Doğa ve Mutfak temalı özel kelime desteleriyle masanın kurallarını sen belirle.",
  },
  {
    id: "league",
    title: "Haftalık Lig & Blitz",
    badge: "Seri & Ödül",
    summary:
      "İki dakikalık hızlı Blitz turlarında art arda kelimeler çözerek çarpanını büyüt ve haftalık grubunda yüksel.",
    detail:
      "25 kişilik dengeli haftalık gruplarda üst sıralara yerleşerek Pazartesi sabahı ödül sandığını aç ve yeni taş kaplamaları kazan.",
  },
];

export interface KingoPuzzle {
  target: string;
  opener: string;
  hint: string;
}

export const KINGO_PUZZLES: KingoPuzzle[] = [
  { target: "GÜNEŞ", opener: "ŞÖLEN", hint: "Gökyüzünü aydınlatan yıldızımız" },
  { target: "KİNGO", opener: "KONUT", hint: "Masanın taçlı kelime oyunu" },
  { target: "SAHNE", opener: "SELAM", hint: "Oyunun izleyiciyle buluştuğu yer" },
  { target: "DENİZ", opener: "ZEMİN", hint: "Mavi ufuk ve dalgalar" },
  { target: "MİRAS", opener: "SİMYA", hint: "Geleceğe bırakılan kalıcı değer" },
];

export const TURKISH_KEYBOARD_ROWS: string[][] = [
  ["E", "R", "T", "Y", "U", "I", "O", "P", "Ğ", "Ü"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ş", "İ"],
  ["SİL", "Z", "C", "V", "B", "N", "M", "Ö", "Ç", "DENE"],
];

export const VALID_TURKISH_LETTERS = "ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ";
