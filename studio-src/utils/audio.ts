type SoundKind = "tap" | "reveal" | "win";

const SOUND_URLS: Record<SoundKind, string> = {
  tap: "/assets/tap_porcelain.wav",
  reveal: "/assets/tile_reveal.mp3",
  win: "/assets/correct_chime.mp3",
};

const SOUND_VOLUMES: Record<SoundKind, number> = {
  tap: 0.42,
  reveal: 0.36,
  win: 0.52,
};

const audioCache: Partial<Record<SoundKind, HTMLAudioElement>> = {};

export function playTileSound(kind: SoundKind, isEnabled: boolean): void {
  if (!isEnabled || typeof window === "undefined") {
    return;
  }

  let baseAudio = audioCache[kind];
  if (!baseAudio) {
    baseAudio = new Audio(SOUND_URLS[kind]);
    baseAudio.preload = "auto";
    audioCache[kind] = baseAudio;
  }

  const clone = baseAudio.cloneNode(true) as HTMLAudioElement;
  clone.volume = SOUND_VOLUMES[kind];
  void clone.play().catch((err: unknown) => {
    if (err instanceof Error && err.name !== "NotAllowedError") {
      console.warn("Audio playback skipped:", err.message);
    }
  });
}
