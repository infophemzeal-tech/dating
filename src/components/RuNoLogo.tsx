import runoLogo from "@/assets/runo-logo.jpeg";

interface RuNoLogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  className?: string;
}

const sizeMap = {
  sm: "w-8 h-8",
  md: "w-10 h-10",
  lg: "w-16 h-16",
};

const textSizeMap = {
  sm: "text-lg",
  md: "text-2xl",
  lg: "text-3xl",
};

const RuNoLogo = ({ size = "sm", showText = true, className = "" }: RuNoLogoProps) => {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <img
        src={runoLogo}
        alt="RUNO Logo"
        className={`${sizeMap[size]} rounded-xl object-cover`}
      />
      {showText && (
        <span className={`font-serif ${textSizeMap[size]} font-semibold text-foreground`}>
          RUNO
        </span>
      )}
    </div>
  );
};

export default RuNoLogo;
