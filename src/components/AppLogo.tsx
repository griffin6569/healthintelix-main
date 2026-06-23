import { cn } from "@/lib/utils";

type AppLogoProps = {
  className?: string;
  markClassName?: string;
  textClassName?: string;
  size?: "sm" | "md" | "lg";
  showText?: boolean;
};

const sizeMap = {
  sm: {
    shell: "h-9 w-9",
    svg: "h-6 w-6",
    text: "text-lg",
  },
  md: {
    shell: "h-11 w-11",
    svg: "h-7 w-7",
    text: "text-xl",
  },
  lg: {
    shell: "h-16 w-16",
    svg: "h-10 w-10",
    text: "text-3xl",
  },
};

export const AppLogoMark = ({
  className,
  size = "md",
}: {
  className?: string;
  size?: "sm" | "md" | "lg";
}) => (
  <div
    className={cn(
      "relative flex items-center justify-center rounded-[1.4rem] border border-primary/25 bg-primary/10 shadow-[0_0_32px_-10px_hsl(187_80%_48%_/_0.55)]",
      sizeMap[size].shell,
      className,
    )}
  >
    <div className="absolute inset-1 rounded-[1.1rem] bg-[radial-gradient(circle_at_30%_20%,hsl(187_100%_72%_/_0.35),transparent_38%),linear-gradient(160deg,hsl(222_44%_15%),hsl(222_44%_8%))]" />
    <svg
      viewBox="0 0 80 80"
      className={cn("relative z-10", sizeMap[size].svg)}
      aria-hidden="true"
      fill="none"
    >
      <path
        d="M40 10C28 10 18 19.8 18 31.8c0 15.4 19.3 28.5 22 30.2 2.7-1.7 22-14.8 22-30.2C62 19.8 52 10 40 10Z"
        fill="url(#healthintelix-logo-fill)"
        opacity="0.18"
      />
      <path
        d="M40 12c-11 0-20 8.9-20 19.8 0 14 17.3 26 20 27.8 2.7-1.8 20-13.8 20-27.8C60 20.9 51 12 40 12Z"
        stroke="url(#healthintelix-logo-stroke)"
        strokeWidth="4.2"
        strokeLinejoin="round"
      />
      <path
        d="M23 41h10l5-8 6 16 6-11h8"
        stroke="#D8FBFF"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="55.5" cy="24.5" r="4.5" fill="#1AC8DB" />
      <defs>
        <linearGradient id="healthintelix-logo-fill" x1="18" y1="14" x2="63" y2="61" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1AC8DB" />
          <stop offset="1" stopColor="#0B7495" />
        </linearGradient>
        <linearGradient id="healthintelix-logo-stroke" x1="17" y1="12" x2="61" y2="59" gradientUnits="userSpaceOnUse">
          <stop stopColor="#77F4FF" />
          <stop offset="1" stopColor="#1AC8DB" />
        </linearGradient>
      </defs>
    </svg>
  </div>
);

const AppLogo = ({ className, markClassName, textClassName, size = "md", showText = true }: AppLogoProps) => {
  return (
    <div className={cn("inline-flex items-center gap-3", className)}>
      <AppLogoMark size={size} className={markClassName} />
      {showText && (
        <span className={cn("font-bold tracking-tight", sizeMap[size].text, textClassName)}>
          Health<span className="text-gradient-primary">Intelix</span>
        </span>
      )}
    </div>
  );
};

export default AppLogo;
