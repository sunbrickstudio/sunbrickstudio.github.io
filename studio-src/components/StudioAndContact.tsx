import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { SUPPORT_EMAIL } from "../data/kingoData";

export function StudioAndContact() {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = () => {
    if (!navigator.clipboard?.writeText) return;
    navigator.clipboard
      .writeText(SUPPORT_EMAIL)
      .then(() => {
        setCopiedEmail(true);
        window.setTimeout(() => setCopiedEmail(false), 2400);
      })
      .catch((err: unknown) => {
        console.warn("Clipboard write failed:", err);
      });
  };

  return (
    <>
      {/* Chapter 3: Polarity Shift to Sunlit Architectural Gallery Stone */}
      <section className="daylight-studio-chapter" id="studyo">
        <div className="container">
          <h2 className="daylight-manifesto">
            Az sayıda iş üretiyoruz. Her birini kalıcı özenle işliyoruz.
          </h2>

          <div className="daylight-editorial-columns">
            <div className="daylight-col">
              <h3>Bağımsız Stüdyo Kültürü</h3>
              <p>
                Sunbrick Studio; görsel dünyası, sesi ve dokunma hissiyle
                kendine ait bir karakter taşıyan mobil oyunlar ve odaklı
                uygulamalar geliştirmek için kuruldu. Hızlı tüketilen kalıplar
                yerine, detaylarında emeği hissedilen işler inşa ediyoruz.
              </p>
            </div>

            <div className="daylight-col">
              <h3>Oyuncuya Saygılı Kurgular</h3>
              <p>
                Oyunlarımız internet bağlantısı olmadığında da kesintisiz
                çalışır, akışı bölen zorunlu reklam tuzaklarına başvurmaz ve
                veri kontrolünü tamamen kullanıcıda bırakır. Kingo'nun ardından
                yeni masa oyunları ve yalın araçlar üzerinde çalışmayı
                sürdürüyoruz.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Chapter 4: Sleek Obsidian Contact & Colophon */}
      <section className="colophon-chapter" id="iletisim">
        <div className="container">
          <div className="colophon-top-split">
            <div className="colophon-contact-block">
              <h2 className="colophon-heading">Bize Ulaşın</h2>
              <p className="colophon-lead">
                Oyunlarımız hakkında görüş, öneri veya destek talepleriniz için
                doğrudan stüdyo ekibimize yazabilirsiniz.
              </p>

              <div className="colophon-actions">
                <a
                  className="capsule-btn capsule-white"
                  href={`mailto:${SUPPORT_EMAIL}`}
                >
                  <Mail size={16} strokeWidth={2.2} aria-hidden="true" />
                  E-posta Gönder
                </a>

                <button
                  type="button"
                  className="capsule-btn capsule-glass"
                  onClick={handleCopyEmail}
                >
                  {copiedEmail ? (
                    <Check size={16} strokeWidth={2.2} aria-hidden="true" />
                  ) : (
                    <Copy size={16} strokeWidth={2} aria-hidden="true" />
                  )}
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={copiedEmail ? "copied" : "email"}
                      initial={{ opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -3 }}
                      transition={{ duration: 0.14 }}
                    >
                      {copiedEmail
                        ? `Kopyalandı: ${SUPPORT_EMAIL}`
                        : SUPPORT_EMAIL}
                    </motion.span>
                  </AnimatePresence>
                </button>
              </div>
            </div>

            <div className="colophon-legal-list" aria-label="Yasal belgeler">
              <a className="colophon-doc-link" href="/privacy.html">
                <div>
                  <span className="colophon-doc-title">Gizlilik Politikası</span>
                  <span className="colophon-doc-sub">
                    KVKK, Google Play ve veri güvenliği esasları (TR / EN)
                  </span>
                </div>
                <ArrowUpRight size={18} strokeWidth={2} aria-hidden="true" />
              </a>

              <a className="colophon-doc-link" href="/delete-account.html">
                <div>
                  <span className="colophon-doc-title">
                    Hesap ve Veri Silme
                  </span>
                  <span className="colophon-doc-sub">
                    Oyun içinden anında kalıcı silme ve destek adımları
                  </span>
                </div>
                <ArrowUpRight size={18} strokeWidth={2} aria-hidden="true" />
              </a>
            </div>
          </div>

          <footer className="colophon-footer">
            <div className="colophon-brand">
              <img
                src="/assets/sunbrick_lockup.png"
                alt="Sunbrick Studio"
                className="colophon-lockup"
              />
              <span>&copy; 2026 Sunbrick Studio</span>
            </div>

            <div className="colophon-footer-links">
              <a href="/privacy.html">Gizlilik Politikası</a>
              <a href="/delete-account.html">Hesap ve Veri Silme</a>
              <a href="/app-ads.txt">app-ads.txt</a>
              <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
            </div>
          </footer>
        </div>
      </section>
    </>
  );
}
