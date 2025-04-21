import { cva, type VariantProps } from "class-variance-authority";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const kpiCardVariants = cva(
  "bg-white rounded-xl shadow-card p-6",
  {
    variants: {
      trend: {
        up: "",
        down: "",
        neutral: "",
      },
    },
    defaultVariants: {
      trend: "neutral",
    },
  }
);

interface KpiCardProps extends VariantProps<typeof kpiCardVariants> {
  title: string;
  value: string;
  change?: string;
  trendValue?: number;
  icon: LucideIcon;
  className?: string;
}

export default function KpiCard({
  title,
  value,
  change,
  trendValue = 0,
  icon: Icon,
  trend,
  className,
}: KpiCardProps) {
  return (
    <div className={cn(kpiCardVariants({ trend }), className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="mt-1 text-2xl font-semibold text-primary">{value}</h3>
          {trendValue !== 0 && change && (
            <div className="mt-1 flex items-center">
              <span className={cn(
                "text-sm font-medium flex items-center",
                trendValue > 0 ? "text-success" : "text-error"
              )}>
                {trendValue > 0 ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 10l7-7m0 0l7 7m-7-7v18" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                  </svg>
                )}
                {Math.abs(trendValue)}%
              </span>
              <span className="text-xs text-gray-500 ml-1">{change}</span>
            </div>
          )}
        </div>
        <div className="bg-accent bg-opacity-10 p-3 rounded-lg">
          <Icon className="h-6 w-6 text-accent" />
        </div>
      </div>
    </div>
  );
}
