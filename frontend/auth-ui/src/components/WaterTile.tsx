import type { ForwardRefExoticComponent, RefAttributes, SVGProps } from "react";

type IconType = ForwardRefExoticComponent<
  Omit<SVGProps<SVGSVGElement>, "ref"> & RefAttributes<SVGSVGElement>
>;

interface WaterTileProps {
  icon: IconType;
  title: string;
  subtitle: string;
  color?: string;
  onClick?: () => void;
  status?: "online" | "offline" | "warning";
}

export function WaterTile({
  icon: Icon,
  title,
  subtitle,
  color = "#7F1D1D",
  onClick,
  status,
}: WaterTileProps) {
  const statusColors: Record<string, string> = {
    online: "#22C55E",
    offline: "#6B7280",
    warning: "#F59E0B",
  };

  const handleClick = () => {
    onClick?.();
  };

  return (
    <div
      onClick={handleClick}
      className="relative overflow-hidden rounded-2xl cursor-pointer group"
      style={{
        background: `linear-gradient(135deg, ${color}15 0%, ${color}08 100%)`,
        border: `1px solid ${color}30`,
        transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = `${color}60`;
        e.currentTarget.style.boxShadow = `0 8px 32px ${color}30, inset 0 1px 0 ${color}20`;
        e.currentTarget.style.transform = "translateY(-4px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = `${color}30`;
        e.currentTarget.style.boxShadow = "none";
        e.currentTarget.style.transform = "translateY(0)";
      }}
    >
      {/* Status indicator */}
      {status && (
        <div className="absolute top-3 right-3 z-20">
          <div
            className="w-2.5 h-2.5 rounded-full"
            style={{
              backgroundColor: statusColors[status],
              boxShadow: `0 0 8px ${statusColors[status]}80`,
            }}
          />
        </div>
      )}

      {/* Content */}
      <div className="relative z-10 p-5">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-all duration-300 group-hover:scale-110"
          style={{
            background: `${color}25`,
            boxShadow: `0 4px 12px ${color}20`,
          }}
        >
          <Icon className="w-6 h-6" style={{ color: `${color}` }} />
        </div>

        <h3 className="text-white font-semibold text-base mb-1 group-hover:text-white transition-colors">
          {title}
        </h3>
        <p className="text-neutral-500 text-xs">{subtitle}</p>
      </div>
    </div>
  );
}
