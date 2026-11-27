import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowDown, Play } from "lucide-react";
import { GOOGLE_PLAY_URL } from "../data/kingoData";
import { SolarShaderCanvas } from "./SolarShaderCanvas";

interface PreviewTile {
  ch: string;
  tone: "emerald" | "amber" | "slate" | "cream";
}

function HeroDeviceCard({
  worldName,
  backdropUrl,
  wordRows,
  className,
}: {
  worldName: string;
  backdropUrl: string;
  wordRows: PreviewTile[][];
  className: string;
}) {
  return (
    <div className={`triptych-phone ${className}`} aria-hidden="true">
      <div className="phone-bezel-notch" />
      <div
        className="triptych-screen"
        style={{ backgroundImage: `url(${backdropUrl})` }}
      >
        <div className="triptych-screen-scrim" />
        <div className="triptych-ui">
          <div className="triptych-top-pill">{worldName}</div>
          <div className="triptych-mini-grid">
            {wordRows.map((row, rIdx) => (
              <div key={rIdx} className="triptych-mini-row">
                {row.map((tile, cIdx) => (
                  <span
                    key={cIdx}
                    className={`triptych-tile tone-${tile.tone}`}
                  >
                    {tile.ch}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const LEFT_ROWS: PreviewTile[][] = [
  [
    { ch: "S", tone: "emerald" },
    { ch: "E", tone: "slate" },
    { ch: "L", tone: "slate" },
    { ch: "A", tone: "amber" },
    { ch: "M", tone: "slate" },
  ],
  [
    { ch: "S", tone: "emerald" },
    { ch: "A", tone: "emerald" },
    { ch: "R", tone: "emerald" },
    { ch: "A", tone: "emerald" },
    { ch: "Y", tone: "emerald" },
  ],
];

const CENTER_ROWS: PreviewTile[][] = [
  [
    { ch: "K", tone: "emerald" },
    { ch: "O", tone: "amber" },
    { ch: "N", tone: "emerald" },
    { ch: "U", tone: "slate" },
    { ch: "T", tone: "slate" },
  ],
  [
    { ch: "K", tone: "emerald" },
    { ch: "İ", tone: "emerald" },
    { ch: "N", tone: "emerald" },
    { ch: "G", tone: "emerald" },
    { ch: "O", tone: "emerald" },
  ],
  [
    { ch: "Ç", tone: "cream" },
    { ch: "İ", tone: "cream" },
    { ch: "N", tone: "cream" },
    { ch: "İ", tone: "cream" },
    { ch: "", tone: "slate" },
  ],
];

const RIGHT_ROWS: PreviewTile[][] = [
  [
    { ch: "L", tone: "amber" },
    { ch: "İ", tone: "emerald" },
    { ch: "M", tone: "amber" },
    { ch: "A", tone: "emerald" },
    { ch: "N", tone: "emerald" },
  ],
  [
    { ch: "D", tone: "emerald" },
    { ch: "E", tone: "emerald" },
    { ch: "N", tone: "emerald" },
    { ch: "İ", tone: "emerald" },
    { ch: "Z", tone: "emerald" },
  ],
];

export function StudioHero() {
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const centerY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const sideSpreadLeft = useTransform(scrollYProgress, [0, 1], [0, -22]);
  const sideSpreadRight = useTransform(scrollYProgress, [0, 1], [0, 22]);

  return (
    <section ref={heroRef} className="monumental-hero">
      <SolarShaderCanvas />

      <div className="container hero-center-stage">
        <motion.h1
          className="monumental-headline"
          initial={{ y: 16 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
        >
          Masa başında başlayan,
          <br />
          elde yaşayan oyunlar.
        </motion.h1>

        <p className="monumental-subcopy">
          Kendi atmosferine, sesine ve dokunma hissine sahip özenli mobil
          oyunlar ve yalın uygulamalar geliştiren bağımsız bir yazılım
          stüdyosuyuz.
        </p>

        <div className="hero-capsule-actions">
          <motion.a
            whileTap={{ scale: 0.96 }}
            className="capsule-btn capsule-white"
            href="#kingo"
          >
            <ArrowDown size={17} strokeWidth={2.2} aria-hidden="true" />
            Kingo'yu Canlı Oyna
          </motion.a>

          <motion.a
            whileTap={{ scale: 0.96 }}
            className="capsule-btn capsule-glass"
            href={GOOGLE_PLAY_URL}
            target="_blank"
            rel="noopener"
          >
            <Play size={16} strokeWidth={2.2} aria-hidden="true" />
            Google Play'de İncele
          </motion.a>
        </div>

        {/* 3-Device Sunlit Game World Triptych */}
        <div className="hero-triptych-stage">
          <motion.div
            className="triptych-wing triptych-left"
            style={{ x: sideSpreadLeft }}
          >
            <HeroDeviceCard
              worldName="Saray Divanı"
              backdropUrl="/assets/saray_bg.webp"
              wordRows={LEFT_ROWS}
              className="is-wing"
            />
          </motion.div>

          <motion.div className="triptych-center" style={{ y: centerY }}>
            <HeroDeviceCard
              worldName="Kingo · İznik Çini"
              backdropUrl="/assets/iznik_bg.webp"
              wordRows={CENTER_ROWS}
              className="is-primary"
            />
          </motion.div>

          <motion.div
            className="triptych-wing triptych-right"
            style={{ x: sideSpreadRight }}
          >
            <HeroDeviceCard
              worldName="Kaptan Köşkü"
              backdropUrl="/assets/kaptan_bg.webp"
              wordRows={RIGHT_ROWS}
              className="is-wing"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
