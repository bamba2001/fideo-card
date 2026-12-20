type LogoProps = {
  variant?: "default" | "light";
  className?: string;
};

/**
 * Logo Fidéo Card : rectangle arrondi vert (64×46, rayon 11) avec un « F »
 * crème en trait épais aux bouts arrondis et un point or en haut à droite.
 */
export function Logo({ variant = "default", className = "" }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width="64"
        height="46"
        viewBox="0 0 64 46"
        fill="none"
        aria-hidden="true"
        className="h-[38px] w-auto shrink-0 drop-shadow-sm"
      >
        <rect width="64" height="46" rx="11" fill="#0F5B3A" />
        <path
          d="M22 35V13h19M22 24h14"
          stroke="#FAF7F0"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="50" cy="13" r="5" fill="#F2B632" />
      </svg>
      <span className="text-[22px] leading-none tracking-tight">
        <span
          className={variant === "light" ? "font-bold text-creme" : "font-bold text-anthracite"}
        >
          Fidéo
        </span>{" "}
        <span className={variant === "light" ? "font-normal text-creme/70" : "font-normal text-vert"}>
          Card
        </span>
      </span>
    </span>
  );
}
