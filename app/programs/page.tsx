"use client";
import { useState, useEffect, useCallback } from "react";
import {
  BookOpen, Heart, Users, ShoppingBag, Zap, X,
  Clock, Maximize2, ArrowRight, ChevronRight, Calendar
} from "lucide-react";
import { useLang } from "../../components/LangContext";
import { t } from "../i18n";
import { PROGRAMS } from "../data";

// ─── Types ────────────────────────────────────────────────────────────────────
type LangObj = { id: string; en: string; ko: string };

type ProgramItem = {
  id: string;
  slug: string;
  title: LangObj;
  description: LangObj;
  icon: string;
  imageUrl: string | null;
  schedule: LangObj | null;
  aktif: boolean;
};

// ─── Icon Maps ────────────────────────────────────────────────────────────────
const ICON_NODE: Record<string, React.ReactNode> = {
  mosque: <span style={{ fontSize: 32 }}>🕌</span>,
  book:   <BookOpen size={28} />,
  school: <span style={{ fontSize: 32 }}>📖</span>,
  heart:  <Heart size={28} />,
  youth:  <Users size={28} />,
  store:  <ShoppingBag size={28} />,
  zap:    <Zap size={28} />,
};

const ICON_EMOJI: Record<string, string> = {
  mosque: "🕌",
  book:   "📖",
  school: "📚",
  heart:  "❤️",
  youth:  "👥",
  store:  "🛍️",
  zap:    "⚡",
};

function getLang<T extends LangObj>(obj: T, lang: string): string {
  return (obj[lang as keyof T] as string) || obj.en || obj.id || "";
}

// ─── Lightbox ─────────────────────────────────────────────────────────────────
function Lightbox({
  imageUrl, title, onClose,
}: {
  imageUrl: string; title: string; onClose: () => void;
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", h);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", h); document.body.style.overflow = ""; };
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 200,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: "rgba(0,0,0,0.92)", backdropFilter: "blur(4px)",
        cursor: "zoom-out",
      }}
    >
      <button
        onClick={onClose}
        style={{
          position: "absolute", top: 24, right: 24,
          width: 44, height: 44, borderRadius: "50%",
          background: "rgba(255,255,255,0.12)", border: "none",
          color: "white", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}
      >
        <X size={20} />
      </button>
      <img
        src={imageUrl}
        alt={title}
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: "90vw", maxHeight: "88vh",
          objectFit: "contain", borderRadius: 12,
          cursor: "default",
        }}
      />
      <div style={{
        position: "absolute", bottom: 32, left: "50%", transform: "translateX(-50%)",
        background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)",
        color: "white", padding: "8px 20px", borderRadius: 100,
        fontSize: 14, fontWeight: 500, whiteSpace: "nowrap",
      }}>
        {title}
      </div>
    </div>
  );
}

// ─── Detail Drawer ────────────────────────────────────────────────────────────
function ProgramDrawer({
  program, lang, onClose, onImageClick,
}: {
  program: ProgramItem;
  lang: string;
  onClose: () => void;
  onImageClick: (url: string, title: string) => void;
}) {
  const title    = getLang(program.title, lang);
  const desc     = getLang(program.description, lang);
  const schedule = program.schedule ? getLang(program.schedule, lang) : null;

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", h);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", h); document.body.style.overflow = ""; };
  }, [onClose]);

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: "fixed", inset: 0, zIndex: 100,
          background: "rgba(5, 46, 22, 0.5)", backdropFilter: "blur(2px)",
        }}
      />

      {/* Drawer panel */}
      <div
        style={{
          position: "fixed", top: 0, right: 0, bottom: 0,
          width: "min(520px, 100vw)",
          zIndex: 110,
          background: "white",
          display: "flex", flexDirection: "column",
          boxShadow: "-8px 0 40px rgba(0,0,0,0.15)",
          animation: "slideIn 0.28s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <style>{`
          @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0.6; }
            to   { transform: translateX(0);    opacity: 1;   }
          }
        `}</style>

        {/* Drawer header */}
        <div style={{
          padding: "20px 28px",
          borderBottom: "1px solid #f0fdf4",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          background: "#052e16",
          flexShrink: 0,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 22 }}>{ICON_EMOJI[program.icon] ?? "🕌"}</span>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#86efac" }}>
              Detail Program
            </span>
          </div>
          <button
            onClick={onClose}
            aria-label="Tutup"
            style={{
              width: 36, height: 36, borderRadius: "50%",
              background: "rgba(255,255,255,0.1)", border: "none",
              color: "white", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable content */}
        <div style={{ flex: 1, overflowY: "auto", padding: "0 0 40px" }}>

          {/* Image or icon banner */}
          {program.imageUrl ? (
            <div
              style={{ position: "relative", cursor: "zoom-in" }}
              onClick={() => onImageClick(program.imageUrl!, title)}
            >
              <img
                src={program.imageUrl}
                alt={title}
                style={{ width: "100%", aspectRatio: "16/9", objectFit: "cover", display: "block" }}
              />
              <div style={{
                position: "absolute", inset: 0,
                background: "linear-gradient(to top, rgba(5,46,22,0.6) 0%, transparent 60%)",
                display: "flex", alignItems: "flex-end", padding: "20px 24px",
              }}>
                <div style={{
                  display: "flex", alignItems: "center", gap: 8,
                  background: "rgba(255,255,255,0.15)", backdropFilter: "blur(6px)",
                  padding: "6px 14px", borderRadius: 100,
                  color: "white", fontSize: 12, fontWeight: 500,
                }}>
                  <Maximize2 size={13} /> Klik untuk perbesar
                </div>
              </div>
            </div>
          ) : (
            <div style={{
              height: 200,
              background: "linear-gradient(135deg, #052e16 0%, #166534 60%, #15803d 100%)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <span style={{ fontSize: 72, opacity: 0.8 }}>{ICON_EMOJI[program.icon] ?? "🕌"}</span>
            </div>
          )}

          {/* Body */}
          <div style={{ padding: "32px 28px", display: "flex", flexDirection: "column", gap: 24 }}>

            {/* Title */}
            <div>
              <h2 style={{
                fontFamily: "var(--font-display)",
                fontSize: 26, fontWeight: 700,
                color: "#052e16", lineHeight: 1.25, margin: 0,
              }}>
                {title}
              </h2>
              <div style={{ width: 48, height: 3, background: "#16a34a", borderRadius: 2, marginTop: 12 }} />
            </div>

            {/* Description */}
            <p style={{ fontSize: 15, lineHeight: 1.8, color: "#374151", margin: 0 }}>
              {desc}
            </p>

            {/* Schedule */}
            {schedule && (
              <div style={{
                display: "flex", alignItems: "flex-start", gap: 14,
                padding: "16px 20px", borderRadius: 12,
                background: "linear-gradient(135deg, #f0fdf4, #dcfce7)",
                border: "1px solid #bbf7d0",
              }}>
                <div style={{
                  width: 40, height: 40, borderRadius: "50%",
                  background: "#d1fae5",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0,
                }}>
                  <Clock size={18} color="#15803d" />
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: 10, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#15803d" }}>
                    Jadwal Kegiatan
                  </p>
                  <p style={{ margin: "4px 0 0", fontSize: 15, fontWeight: 600, color: "#166534" }}>
                    {schedule}
                  </p>
                </div>
              </div>
            )}

            {/* Divider */}
            <div style={{ height: 1, background: "#f0fdf4" }} />

            {/* Contact CTA */}
            <div>
              <p style={{ margin: "0 0 12px", fontSize: 13, color: "#6b7280" }}>
                Ingin tahu lebih lanjut atau bergabung dengan program ini?
              </p>
              <a
                href="#contact"
                onClick={onClose}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 8,
                  padding: "12px 22px",
                  background: "#052e16", color: "white",
                  borderRadius: 8, fontSize: 14, fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                Hubungi Pengurus <ArrowRight size={16} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Static fallback (module-level, tidak re-create tiap render) ─────────────
const STATIC_PROGRAMS: ProgramItem[] = PROGRAMS.map((p) => ({
  id:          p.slug,
  slug:        p.slug,
  title:       p.title as LangObj,
  description: (p as any).description as LangObj,
  icon:        p.icon ?? "mosque",
  imageUrl:    null,
  schedule:    null,
  aktif:       true,
}));

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function ProgramsPage() {
  const { lang } = useLang();
  const [programs, setPrograms]       = useState<ProgramItem[]>([]);
  const [loading, setLoading]         = useState(true);
  const [activeDrawer, setActiveDrawer] = useState<ProgramItem | null>(null);
  const [lightbox, setLightbox]       = useState<{ url: string; title: string } | null>(null);

  // ── Fetch from Contentful, lalu merge dengan static fallback ─────────────
  // Program dari Contentful tampil di urutan pertama (featured),
  // sisanya diisi dari data statis agar "Program Lainnya" selalu ada.
  useEffect(() => {
    fetch("/api/contentful/programs")
      .then((r) => r.json())
      .then((data: ProgramItem[]) => {
        if (data?.length >= 3) {
          // Contentful sudah punya cukup entry — pakai sepenuhnya, tanpa dummy
          setPrograms(data);
        } else if (data?.length > 0) {
          // Contentful ada tapi belum lengkap — merge dengan static sebagai pelengkap
          const contentfulSlugs = new Set(data.map((p) => p.slug));
          const extras = STATIC_PROGRAMS.filter((p) => !contentfulSlugs.has(p.slug));
          setPrograms([...data, ...extras]);
        } else {
          setPrograms(STATIC_PROGRAMS);
        }
      })
      .catch(() => setPrograms(STATIC_PROGRAMS))
      .finally(() => setLoading(false));
  }, []);

  const openDrawer  = useCallback((p: ProgramItem) => setActiveDrawer(p), []);
  const closeDrawer = useCallback(() => setActiveDrawer(null), []);
  const openLightbox  = useCallback((url: string, title: string) => setLightbox({ url, title }), []);
  const closeLightbox = useCallback(() => setLightbox(null), []);

  const featured = programs[0] ?? null;
  const rest     = programs.slice(1);

  return (
    <>
      {/* Lightbox */}
      {lightbox && (
        <Lightbox imageUrl={lightbox.url} title={lightbox.title} onClose={closeLightbox} />
      )}

      {/* Drawer */}
      {activeDrawer && (
        <ProgramDrawer
          program={activeDrawer}
          lang={lang}
          onClose={closeDrawer}
          onImageClick={openLightbox}
        />
      )}

      <div style={{ minHeight: "100vh", background: "white" }}>

        {/* ── HERO ──────────────────────────────────────────────────────────── */}
        <div style={{
          background: "linear-gradient(135deg, #052e16 0%, #15803d 100%)",
          padding: "128px 48px 0",
          position: "relative", overflow: "hidden",
        }}>
          {/* Decorative orb */}
          <div style={{
            position: "absolute", top: -80, right: -80,
            width: 420, height: 420, borderRadius: "50%",
            background: "#166534", opacity: 0.3,
            pointerEvents: "none",
          }} />

          <div style={{ maxWidth: 1120, margin: "0 auto", position: "relative" }}>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 10,
              marginBottom: 20,
            }}>
              {/* <div style={{ width: 28, height: 1, background: "#4ade80" }} />
              <span style={{
                fontSize: 10, fontWeight: 700,
                letterSpacing: "0.18em", textTransform: "uppercase",
                color: "#86efac",
              }}>
                Masjid Hidayatullah · Jangnim, Busan
              </span> */}
            </div>

            <h1 style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(36px, 5vw, 56px)",
              fontWeight: 700, color: "white",
              lineHeight: 1.1, margin: "0 0 16px",
            }}>
              {t(lang, "programs_title1")}{" "}
              <em style={{ fontStyle: "italic", fontWeight: 400, color: "#4ade80" }}>
                {t(lang, "programs_title2")}
              </em>
            </h1>

            <p style={{
              fontSize: 16, color: "#bbf7d0",
              lineHeight: 1.7, maxWidth: 480, margin: "0 0 48px",
            }}>
              {t(lang, "programs_desc")}
            </p>
          </div>
        </div>

        {/* ── CONTENT ───────────────────────────────────────────────────────── */}
        <div style={{ maxWidth: 1120, margin: "0 auto", padding: "0 48px 80px" }}>

          {loading ? (
            <div style={{ textAlign: "center", padding: "80px 0", color: "#9ca3af" }}>
              <div style={{
                width: 44, height: 44, borderRadius: "50%",
                border: "3px solid #16a34a", borderTopColor: "transparent",
                animation: "spin 0.8s linear infinite",
                margin: "0 auto 16px",
              }} />
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
              <p style={{ margin: 0, fontSize: 14 }}>Memuat program...</p>
            </div>

          ) : programs.length === 0 ? (
            <div style={{ textAlign: "center", padding: "80px 0", color: "#9ca3af" }}>
              <Zap size={40} style={{ opacity: 0.3, margin: "0 auto 12px", display: "block" }} />
              <p>Belum ada program tersedia.</p>
            </div>

          ) : (
            <>
              {/* ── FEATURED (program pertama) ──────────────────────────────── */}
              {featured && (() => {
                const title    = getLang(featured.title, lang);
                const desc     = getLang(featured.description, lang);
                const schedule = featured.schedule ? getLang(featured.schedule, lang) : null;
                return (
                  <div
                    // Ganti properti style dengan className Tailwind CSS
                    className="grid grid-cols-1 gap-6 py-6 items-center
                               md:grid-cols-2 md:gap-12 md:py-12"
                  >
                    {/* Image side */}
                    <div
                      style={{
                        position: "relative", overflow: "hidden",
                        aspectRatio: "4/3", borderRadius: 16,
                        cursor: featured.imageUrl ? "zoom-in" : "default",
                      }}
                      onClick={() => featured.imageUrl && openLightbox(featured.imageUrl, title)}
                    >
                      {featured.imageUrl ? (
                        <img
                          src={featured.imageUrl}
                          alt={title}
                          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                        />
                      ) : (
                        <div style={{
                          width: "100%", height: "100%",
                          background: "linear-gradient(135deg, #052e16 0%, #166534 60%, #15803d 100%)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                        }}>
                          <span style={{ fontSize: 80, opacity: 0.85 }}>{ICON_EMOJI[featured.icon] ?? "🕌"}</span>
                        </div>
                      )}
              
                      {/* Featured badge */}
                      <div style={{
                        position: "absolute", top: 20, left: 20,
                        background: "#4ade80", color: "#052e16",
                        fontSize: 10, fontWeight: 700,
                        letterSpacing: "0.12em", textTransform: "uppercase",
                        padding: "5px 14px", borderRadius: 100,
                      }}>
                        Program Utama
                      </div>
                    </div>
                    
                    {/* Text side */}
                    <div style={{
                      padding: "0 8px",
                      display: "flex", flexDirection: "column", justifyContent: "center",
                      gap: 20,
                    }}>
                      <div style={{
                        display: "inline-flex", alignItems: "center", gap: 8,
                        fontSize: 11, fontWeight: 700,
                        letterSpacing: "0.12em", textTransform: "uppercase",
                        color: "#16a34a",
                      }}>
                        {ICON_NODE[featured.icon] ?? ICON_NODE.mosque}
                      </div>
                    
                      <h2 style={{
                        fontFamily: "var(--font-display)",
                        fontSize: 28, fontWeight: 700,
                        color: "#052e16", lineHeight: 1.25, margin: 0,
                      }}>
                        {title}
                      </h2>
                    
                      <div style={{ width: 48, height: 3, background: "#16a34a", borderRadius: 2 }} />
                    
                      <p style={{ fontSize: 15, lineHeight: 1.8, color: "#374151", margin: 0 }}>
                        {desc}
                      </p>
                    
                      {schedule && (
                        <div style={{
                          display: "flex", alignItems: "flex-start", gap: 12,
                          padding: "14px 18px", borderRadius: 12,
                          background: "linear-gradient(135deg, #f0fdf4, #dcfce7)",
                          border: "1px solid #bbf7d0",
                          alignSelf: "flex-start",
                        }}>
                          <Clock size={18} color="#16a34a" style={{ marginTop: 2, flexShrink: 0 }} />
                          <div>
                            <p style={{ margin: 0, fontSize: 9, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#15803d" }}>
                              Jadwal Kegiatan
                            </p>
                            <p style={{ margin: "3px 0 0", fontSize: 14, fontWeight: 600, color: "#166534" }}>
                              {schedule}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* ── OTHER PROGRAMS (list rows) ──────────────────────────────── */}
              {rest.length > 0 && (
                <>
                  {/* Divider label */}
                  <div style={{
                    display: "flex", alignItems: "center", gap: 16,
                    padding: "28px 0 20px",
                    borderBottom: "1px solid #f0fdf4",
                  }}>
                    <span style={{
                      fontSize: 10, fontWeight: 700,
                      letterSpacing: "0.16em", textTransform: "uppercase",
                      color: "#9ca3af", whiteSpace: "nowrap",
                    }}>
                      Program Lainnya
                    </span>
                    <div style={{ flex: 1, height: 1, background: "#e5e7eb" }} />
                    <span style={{ fontSize: 12, color: "#9ca3af" }}>{rest.length} program</span>
                  </div>

                  <div>
                    {rest.map((program, idx) => {
                      const title    = getLang(program.title, lang);
                      const desc     = getLang(program.description, lang);
                      const schedule = program.schedule ? getLang(program.schedule, lang) : null;

                      return (
                        <button
                          key={program.id}
                          onClick={() => openDrawer(program)}
                          style={{
                            display: "grid",
                            gridTemplateColumns: "72px 1fr auto",
                            alignItems: "center",
                            width: "100%",
                            gap: 0,
                            padding: "22px 0",
                            background: "transparent",
                            border: "none",
                            borderBottom: "1px solid #f0fdf4",
                            textAlign: "left",
                            cursor: "pointer",
                            transition: "background 0.15s",
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.background = "#f0fdf4")}
                          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                        >
                          {/* Number + icon */}
                          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
                            <span style={{
                              fontSize: 11, fontWeight: 700,
                              color: "#16a34a", fontVariantNumeric: "tabular-nums",
                              letterSpacing: "0.04em",
                            }}>
                              {String(idx + 2).padStart(2, "0")}
                            </span>
                            <span style={{ color: "#16a34a", lineHeight: 1 }}>
                              {ICON_NODE[program.icon] ?? ICON_NODE.mosque}
                            </span>
                          </div>

                          {/* Content */}
                          <div style={{ paddingLeft: 8, paddingRight: 24 }}>
                            <p style={{
                              margin: 0, fontSize: 16, fontWeight: 600,
                              color: "#052e16", lineHeight: 1.3,
                            }}>
                              {title}
                            </p>
                            <p style={{
                              margin: "6px 0 0", fontSize: 13,
                              color: "#6b7280", lineHeight: 1.65,
                              maxWidth: 480,

                              /* Clamp to 2 lines */
                              display: "-webkit-box",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                              overflow: "hidden",
                            }}>
                              {desc}
                            </p>
                            {schedule && (
                              <div style={{
                                display: "inline-flex", alignItems: "center", gap: 5,
                                marginTop: 8,
                              }}>
                                <Clock size={12} color="#16a34a" />
                                <span style={{ fontSize: 12, color: "#16a34a", fontWeight: 500 }}>
                                  {schedule}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Right — badge + arrow */}
                          <div style={{ display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
                            <span style={{
                              fontSize: 10, fontWeight: 700,
                              letterSpacing: "0.1em", textTransform: "uppercase",
                              padding: "4px 12px", borderRadius: 100,
                              border: "1px solid #bbf7d0",
                              color: "#15803d", background: "#f0fdf4",
                              whiteSpace: "nowrap",
                            }}>
                              {/* Map icon ke kategori label */}
                              {program.icon === "book" || program.icon === "school"
                                ? "Pendidikan"
                                : program.icon === "heart"
                                ? "Sosial"
                                : program.icon === "store"
                                ? "Ekonomi"
                                : program.icon === "youth"
                                ? "Komunitas"
                                : "Ibadah"}
                            </span>
                            <ChevronRight size={18} color="#9ca3af" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </>
          )}
        </div>

        {/* ── CTA STRIP ─────────────────────────────────────────────────────── */}
        <div style={{
          background: "#052e16",
          padding: "48px",
          display: "flex", alignItems: "center",
          justifyContent: "space-between", gap: 32,
          flexWrap: "wrap",
        }}>
          <div>
            <p style={{
              margin: "0 0 6px",
              fontFamily: "var(--font-display)",
              fontSize: 22, fontWeight: 700, color: "white",
            }}>
              Ingin bergabung?
            </p>
            <p style={{ margin: 0, fontSize: 14, color: "#86efac", lineHeight: 1.6 }}>
              Hubungi pengurus atau datang langsung ke Masjid Hidayatullah, Jangnim, Busan.
            </p>
          </div>
          <a
            href="#contact"
            style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              padding: "14px 28px",
              background: "#4ade80", color: "#052e16",
              borderRadius: 8, fontSize: 14, fontWeight: 700,
              textDecoration: "none", whiteSpace: "nowrap", flexShrink: 0,
            }}
          >
            Hubungi Kami <ArrowRight size={16} />
          </a>
        </div>

      </div>
    </>
  );
}