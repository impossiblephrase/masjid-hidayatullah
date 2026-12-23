// Ornamen SVG bersama: bintang delapan, lengkung mihrab, pembatas.
export function Bintang({ className = "", size = 18 }: { className?: string; size?: number }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 0l3 5.2L21 4.5l-.7 6L24 12l-3.7 1.5.7 6-6-.7L12 24l-3-5.2-6 .7.7-6L0 12l3.7-1.5-.7-6 6 .7z" />
    </svg>
  );
}

export function Pembatas({ className = "" }: { className?: string }) {
  return (
    <div className={`ornamen ${className}`} aria-hidden>
      <Bintang size={14} />
    </div>
  );
}

/** Definisi clipPath lengkung mihrab (dipakai class .lengkung). Render sekali di beranda. */
export function DefLengkung() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden focusable="false">
      <defs>
        <clipPath id="lengkung-mihrab" clipPathUnits="objectBoundingBox">
          <path d="M0,1 L0,0.40 C0,0.22 0.28,0.09 0.5,0 C0.72,0.09 1,0.22 1,0.40 L1,1 Z" />
        </clipPath>
      </defs>
    </svg>
  );
}
