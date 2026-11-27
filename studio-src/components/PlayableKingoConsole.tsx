import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { Crown, RotateCw, Volume2, VolumeX } from "lucide-react";
import {
  KINGO_PUZZLES,
  KingoWorld,
  TURKISH_KEYBOARD_ROWS,
  VALID_TURKISH_LETTERS,
} from "../data/kingoData";
import { playTileSound } from "../utils/audio";

type TileState = "empty" | "correct" | "present" | "absent";

interface EvaluatedRow {
  letters: string[];
  states: TileState[];
}

const TOTAL_ROWS = 4;
const WORD_LENGTH = 5;

function toTurkishUpper(ch: string): string {
  if (ch === "i") return "İ";
  if (ch === "ı") return "I";
  return ch.toLocaleUpperCase("tr-TR");
}

function evaluateWord(guessChars: string[], targetWord: string): TileState[] {
  const result: TileState[] = ["absent", "absent", "absent", "absent", "absent"];
  const targetChars = Array.from(targetWord);
  const remaining: Record<string, number> = {};

  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guessChars[i] === targetChars[i]) {
      result[i] = "correct";
    } else {
      const ch = targetChars[i];
      remaining[ch] = (remaining[ch] || 0) + 1;
    }
  }

  for (let i = 0; i < WORD_LENGTH; i++) {
    if (result[i] === "correct") continue;
    const ch = guessChars[i];
    if ((remaining[ch] || 0) > 0) {
      result[i] = "present";
      remaining[ch] -= 1;
    }
  }

  return result;
}

interface PlayableKingoConsoleProps {
  world: KingoWorld;
}

export function PlayableKingoConsole({ world }: PlayableKingoConsoleProps) {
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [submittedRows, setSubmittedRows] = useState<EvaluatedRow[]>(() => {
    const first = KINGO_PUZZLES[0];
    const openerChars = Array.from(first.opener);
    return [
      {
        letters: openerChars,
        states: evaluateWord(openerChars, first.target),
      },
    ];
  });
  const [currentGuess, setCurrentGuess] = useState<string[]>([]);
  const [gameState, setGameState] = useState<"playing" | "won" | "lost">(
    "playing"
  );
  const [statusMessage, setStatusMessage] = useState<string>(
    `İpucu: ${KINGO_PUZZLES[0].hint}`
  );
  const [shakeKey, setShakeKey] = useState(0);
  const [isSoundOn, setIsSoundOn] = useState(false);

  const chassisRef = useRef<HTMLDivElement | null>(null);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 220, damping: 26 });
  const smoothY = useSpring(pointerY, { stiffness: 220, damping: 26 });
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-3, 3]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [3, -3]);

  const currentPuzzle = KINGO_PUZZLES[puzzleIdx];

  const keyStates: Record<string, TileState> = {};
  for (const row of submittedRows) {
    row.letters.forEach((letter, idx) => {
      const next = row.states[idx];
      const prev = keyStates[letter];
      if (prev === "correct") return;
      if (prev === "present" && next !== "correct") return;
      keyStates[letter] = next;
    });
  }

  const startNewPuzzle = useCallback(
    (nextIndex: number) => {
      const normalized = nextIndex % KINGO_PUZZLES.length;
      const nextPuzzle = KINGO_PUZZLES[normalized];
      const openerChars = Array.from(nextPuzzle.opener);
      setPuzzleIdx(normalized);
      setSubmittedRows([
        {
          letters: openerChars,
          states: evaluateWord(openerChars, nextPuzzle.target),
        },
      ]);
      setCurrentGuess([]);
      setGameState("playing");
      setStatusMessage(`İpucu: ${nextPuzzle.hint}`);
      playTileSound("tap", isSoundOn);
    },
    [isSoundOn]
  );

  const handleTokenInput = useCallback(
    (token: string) => {
      if (token === "SİL") {
        if (gameState === "playing" && currentGuess.length > 0) {
          setCurrentGuess((prev) => prev.slice(0, -1));
          playTileSound("tap", isSoundOn);
        }
        return;
      }

      if (token === "DENE") {
        if (gameState !== "playing") return;
        if (currentGuess.length < WORD_LENGTH) {
          setShakeKey((k) => k + 1);
          setStatusMessage("5 harfi tamamlayıp Dene tuşuna dokun.");
          return;
        }

        const evaluatedStates = evaluateWord(
          currentGuess,
          currentPuzzle.target
        );
        const nextSubmitted = [
          ...submittedRows,
          { letters: [...currentGuess], states: evaluatedStates },
        ];
        const guessedWord = currentGuess.join("");

        setSubmittedRows(nextSubmitted);
        setCurrentGuess([]);
        playTileSound("reveal", isSoundOn);

        if (guessedWord === currentPuzzle.target) {
          setGameState("won");
          setStatusMessage(`Tebrikler! Doğru kelime: ${currentPuzzle.target}`);
          window.setTimeout(() => playTileSound("win", isSoundOn), 260);
          return;
        }

        if (nextSubmitted.length >= TOTAL_ROWS) {
          setGameState("lost");
          setStatusMessage(
            `Cevap: ${currentPuzzle.target} — Yeni Kelime ile devam et.`
          );
        } else {
          const remainingTries = TOTAL_ROWS - nextSubmitted.length;
          setStatusMessage(
            `${remainingTries} tahmin hakkı · ${currentPuzzle.hint}`
          );
        }
        return;
      }

      if (
        gameState === "playing" &&
        currentGuess.length < WORD_LENGTH &&
        VALID_TURKISH_LETTERS.includes(token)
      ) {
        setCurrentGuess((prev) => [...prev, token]);
        playTileSound("tap", isSoundOn);
      }
    },
    [currentGuess, currentPuzzle, gameState, isSoundOn, submittedRows]
  );

  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const targetTag = (ev.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (targetTag === "input" || targetTag === "textarea") return;

      if (ev.key === "Backspace") {
        if (gameState === "playing" && currentGuess.length > 0) {
          ev.preventDefault();
          handleTokenInput("SİL");
        }
        return;
      }
      if (ev.key === "Enter") {
        if (gameState === "playing" && currentGuess.length > 0) {
          ev.preventDefault();
          handleTokenInput("DENE");
        }
        return;
      }
      if (ev.key.length === 1) {
        const upper = toTurkishUpper(ev.key);
        if (VALID_TURKISH_LETTERS.includes(upper) && gameState === "playing") {
          handleTokenInput(upper);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentGuess.length, gameState, handleTokenInput]);

  const handlePointerMove = (ev: React.PointerEvent<HTMLDivElement>) => {
    const el = chassisRef.current;
    if (!el || window.innerWidth < 960) return;
    const rect = el.getBoundingClientRect();
    pointerX.set((ev.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((ev.clientY - rect.top) / rect.height - 0.5);
  };

  return (
    <div className="phone-perspective-wrap">
      <motion.div
        ref={chassisRef}
        className="titanium-phone-chassis"
        style={{ rotateX, rotateY }}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => {
          pointerX.set(0);
          pointerY.set(0);
        }}
        aria-label="Oynanabilir Kingo telefon ekranı"
      >
        <div className="titanium-speaker-island" aria-hidden="true" />

        <div className="phone-screen-viewport">
          <AnimatePresence mode="sync">
            <motion.div
              key={world.id}
              className="phone-world-wallpaper"
              style={{ backgroundImage: `url(${world.backdropUrl})` }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.42 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.36 }}
              aria-hidden="true"
            />
          </AnimatePresence>
          <div className="phone-screen-scrim" aria-hidden="true" />

          <div className="phone-screen-ui">
            <div className="phone-hud-bar">
              <span className="phone-game-title">KİNGO</span>

              <div className="phone-hud-controls">
                <button
                  type="button"
                  className={`phone-chip-btn ${isSoundOn ? "is-on" : ""}`}
                  onClick={() => {
                    const next = !isSoundOn;
                    setIsSoundOn(next);
                    if (next) playTileSound("tap", true);
                  }}
                  aria-pressed={isSoundOn}
                  aria-label={isSoundOn ? "Sesi kapat" : "Taş sesini aç"}
                >
                  {isSoundOn ? (
                    <Volume2 size={13} strokeWidth={2.1} aria-hidden="true" />
                  ) : (
                    <VolumeX size={13} strokeWidth={2.1} aria-hidden="true" />
                  )}
                  <span>{isSoundOn ? "Ses Açık" : "Ses"}</span>
                </button>

                <button
                  type="button"
                  className="phone-chip-btn"
                  onClick={() => startNewPuzzle(puzzleIdx + 1)}
                >
                  <RotateCw size={12} strokeWidth={2.1} aria-hidden="true" />
                  <span>Yeni</span>
                </button>
              </div>
            </div>

            <div className="phone-board" role="grid" aria-label="Kingo 5 harfli kelime tahtası">
              {Array.from({ length: TOTAL_ROWS }).map((_, rowIdx) => {
                const evaluated = submittedRows[rowIdx];
                const isCurrentRow =
                  rowIdx === submittedRows.length && gameState === "playing";

                return (
                  <motion.div
                    key={`${puzzleIdx}-r-${rowIdx}-${isCurrentRow ? shakeKey : 0}`}
                    className="phone-board-row"
                    role="row"
                    animate={
                      isCurrentRow && shakeKey > 0
                        ? { x: [0, -6, 6, -4, 4, 0] }
                        : { x: 0 }
                    }
                    transition={{ duration: 0.32 }}
                  >
                    {Array.from({ length: WORD_LENGTH }).map((__, colIdx) => {
                      if (evaluated) {
                        const ch = evaluated.letters[colIdx];
                        const st = evaluated.states[colIdx];
                        return (
                          <motion.div
                            key={`ev-${rowIdx}-${colIdx}-${ch}`}
                            className="phone-tile"
                            data-state={st}
                            role="gridcell"
                            initial={
                              rowIdx === 0
                                ? { rotateX: 0, opacity: 1 }
                                : { rotateX: -85, opacity: 0.65 }
                            }
                            animate={{ rotateX: 0, opacity: 1 }}
                            transition={{
                              delay: rowIdx === 0 ? 0 : colIdx * 0.06,
                              type: "spring",
                              stiffness: 340,
                              damping: 24,
                            }}
                          >
                            {ch}
                          </motion.div>
                        );
                      }

                      const typed = isCurrentRow ? currentGuess[colIdx] || "" : "";
                      const isCursor =
                        isCurrentRow && colIdx === currentGuess.length;

                      return (
                        <motion.div
                          key={`lv-${rowIdx}-${colIdx}-${typed}`}
                          className="phone-tile"
                          data-state="empty"
                          data-filled={typed ? "true" : "false"}
                          data-cursor={isCursor ? "true" : "false"}
                          role="gridcell"
                          initial={typed ? { scale: 0.85 } : false}
                          animate={{ scale: 1 }}
                          transition={{
                            type: "spring",
                            stiffness: 500,
                            damping: 24,
                          }}
                        >
                          {typed}
                        </motion.div>
                      );
                    })}
                  </motion.div>
                );
              })}
            </div>

            <div className="phone-status-bar" aria-live="polite">
              <AnimatePresence mode="wait">
                <motion.div
                  key={statusMessage}
                  className="phone-status-text"
                  initial={{ opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -3 }}
                  transition={{ duration: 0.16 }}
                >
                  {gameState === "won" && (
                    <Crown
                      size={15}
                      strokeWidth={2.2}
                      className="won-crown-svg"
                      aria-hidden="true"
                    />
                  )}
                  <span>{statusMessage}</span>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="phone-keyboard" aria-label="Türkçe dokunmatik klavye">
              {TURKISH_KEYBOARD_ROWS.map((rowKeys, rIdx) => (
                <div key={rIdx} className="phone-kb-row">
                  {rowKeys.map((token) => {
                    const label =
                      token === "SİL" ? "Sil" : token === "DENE" ? "Dene" : token;
                    const st = token.length === 1 ? keyStates[token] : undefined;
                    return (
                      <motion.button
                        key={token}
                        type="button"
                        whileTap={{ scale: 0.91 }}
                        className={`phone-kb-key ${
                          token.length > 1 ? "is-wide" : ""
                        }`}
                        data-state={st}
                        onClick={() => handleTokenInput(token)}
                      >
                        {label}
                      </motion.button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
