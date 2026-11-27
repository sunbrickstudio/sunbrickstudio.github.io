import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Play } from "lucide-react";
import {
  GOOGLE_PLAY_URL,
  KINGO_MODES,
  KINGO_WORLDS,
} from "../data/kingoData";
import { PlayableKingoConsole } from "./PlayableKingoConsole";

export function KingoShowcase() {
  const [selectedWorldId, setSelectedWorldId] = useState<string>(
    KINGO_WORLDS[0].id
  );

  const activeWorld =
    KINGO_WORLDS.find((w) => w.id === selectedWorldId) ?? KINGO_WORLDS[0];

  return (
    <section className="kingo-portal-chapter" id="kingo">
      {/* Subtle Ambient Aura Matching Selected World */}
      <div
        className="portal-ambient-aura"
        style={{
          background: `radial-gradient(ellipse 65% 50% at 50% 38%, ${activeWorld.glowRgba} 0%, rgba(8, 9, 13, 0) 75%)`,
        }}
        aria-hidden="true"
      />

      <div className="container portal-container">
        {/* Centered Flagship Game Header */}
        <div className="portal-header">
          <div className="portal-brand-cluster">
            <img
              src="/assets/kingo_icon.png"
              alt="Kingo uygulama ikonu"
              className="portal-kingo-icon"
            />
            <div className="portal-title-stack">
              <h2 className="portal-heading">Kingo</h2>
              <p className="portal-subtitle">
                Günün kelimesinden canlı 4 kişilik arkadaş masalarına uzanan
                Türkçe kelime yarışması.
              </p>
            </div>
          </div>

          <motion.a
            whileTap={{ scale: 0.96 }}
            className="capsule-btn capsule-white"
            href={GOOGLE_PLAY_URL}
            target="_blank"
            rel="noopener"
          >
            <Play size={16} strokeWidth={2.3} aria-hidden="true" />
            Google Play'de İndir
          </motion.a>
        </div>

        {/* Full-Width Panoramic Painted World Theater + Titanium Phone Console */}
        <div className="kingo-theater-stage">
          <div className="theater-artwork-window">
            <AnimatePresence mode="sync">
              <motion.div
                key={activeWorld.id}
                className="theater-painted-canvas"
                style={{ backgroundImage: `url(${activeWorld.backdropUrl})` }}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                aria-hidden="true"
              />
            </AnimatePresence>
            <div className="theater-gradient-mask" aria-hidden="true" />

            {/* Left Panoramic World Story & 6-World Dock */}
            <div className="theater-world-overlay">
              <div className="theater-world-copy">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeWorld.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                  >
                    <h3 className="theater-world-title">{activeWorld.name}</h3>
                    <p className="theater-world-desc">{activeWorld.subtitle}</p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div
                className="world-dock"
                role="radiogroup"
                aria-label="Masa dünyası seç"
              >
                {KINGO_WORLDS.map((w) => {
                  const isSelected = w.id === activeWorld.id;
                  return (
                    <motion.button
                      key={w.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      whileTap={{ scale: 0.95 }}
                      className={`world-dock-item ${
                        isSelected ? "is-selected" : ""
                      }`}
                      onClick={() => setSelectedWorldId(w.id)}
                    >
                      <span
                        className="world-dock-swatch"
                        style={{ backgroundImage: `url(${w.backdropUrl})` }}
                        aria-hidden="true"
                      />
                      <span className="world-dock-label">{w.name}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Overlapping Playable Titanium Phone */}
          <div className="theater-phone-slot">
            <PlayableKingoConsole world={activeWorld} />
          </div>
        </div>

        {/* Open Architectural 3-Column Mode Strip (Zero Box Clutter) */}
        <div className="portal-modes-strip">
          {KINGO_MODES.map((mode) => (
            <div key={mode.id} className="portal-mode-col">
              <div className="portal-mode-top">
                <h3>{mode.title}</h3>
                <span className="portal-mode-tag">{mode.badge}</span>
              </div>
              <p>{mode.summary}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
