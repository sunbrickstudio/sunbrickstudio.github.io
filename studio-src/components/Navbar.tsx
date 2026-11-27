import { useState } from "react";
import { motion } from "motion/react";
import { Play } from "lucide-react";
import { GOOGLE_PLAY_URL } from "../data/kingoData";

interface NavItem {
  id: string;
  label: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: "kingo", label: "Kingo", href: "#kingo" },
  { id: "studyo", label: "Stüdyo", href: "#studyo" },
  { id: "iletisim", label: "İletişim", href: "#iletisim" },
];

export function Navbar() {
  const [activeId, setActiveId] = useState<string>("kingo");

  return (
    <header className="floating-nav-shell">
      <div className="floating-nav-pill">
        <a
          className="brand-link"
          href="#top"
          aria-label="Sunbrick Studio Ana Sayfa"
        >
          <img
            className="brand-lockup"
            src="/assets/sunbrick_lockup.png"
            alt="Sunbrick Studio"
          />
        </a>

        <nav className="nav-center-links" aria-label="Ana menü">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                className={`nav-item-link ${isActive ? "is-active" : ""}`}
                onClick={() => setActiveId(item.id)}
              >
                {isActive && (
                  <motion.span
                    layoutId="floating-nav-indicator"
                    className="nav-item-bg"
                    transition={{
                      type: "spring",
                      stiffness: 400,
                      damping: 32,
                    }}
                  />
                )}
                <span className="nav-item-text">{item.label}</span>
              </a>
            );
          })}
          <a href="/privacy.html" className="nav-item-link">
            <span className="nav-item-text">Gizlilik</span>
          </a>
        </nav>

        <motion.a
          whileTap={{ scale: 0.96 }}
          className="nav-play-capsule"
          href={GOOGLE_PLAY_URL}
          target="_blank"
          rel="noopener"
        >
          <Play size={13} strokeWidth={2.4} aria-hidden="true" />
          <span>Google Play</span>
        </motion.a>
      </div>
    </header>
  );
}
