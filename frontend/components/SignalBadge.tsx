import { OlostepMethod, SignalCategory } from "@/lib/types";
import {
  Briefcase,
  Cpu,
  Globe,
  Rocket,
  Sparkles,
  MapPin,
  FileSearch,
  Network,
} from "lucide-react";

const SIGNAL_STYLES: Record<
  SignalCategory,
  { label: string; classes: string; icon: typeof Briefcase }
> = {
  hiring: {
    label: "Hiring",
    classes: "bg-indigo-50 text-indigo-700 border-indigo-200",
    icon: Briefcase,
  },
  expansion: {
    label: "Expansion",
    classes: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: Globe,
  },
  product_launch: {
    label: "Product Launch",
    classes: "bg-amber-50 text-amber-700 border-amber-200",
    icon: Rocket,
  },
  tech_adoption: {
    label: "Tech Adoption",
    classes: "bg-[#FAF8FF] text-violet-700 border-[#F5F3FF]/60",
    icon: Cpu,
  },
};

const OLOSTEP_STYLES: Record<
  OlostepMethod,
  { label: string; classes: string; icon: typeof Sparkles }
> = {
  Answers: {
    label: "Olostep Answers",
    classes: "bg-sky-50 text-sky-700 border-sky-200",
    icon: Sparkles,
  },
  Maps: {
    label: "Olostep Maps",
    classes: "bg-teal-50 text-teal-700 border-teal-200",
    icon: MapPin,
  },
  Scrapes: {
    label: "Olostep Scrapes",
    classes: "bg-slate-100 text-slate-700 border-[#8B5CF6]/35",
    icon: FileSearch,
  },
  Crawls: {
    label: "Olostep Crawls",
    classes: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200",
    icon: Network,
  },
};

export function SignalCategoryBadge({ category }: { category: SignalCategory }) {
  const config = SIGNAL_STYLES[category];
  const Icon = config.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${config.classes}`}
    >
      <Icon className="h-3 w-3" />
      {config.label}
    </span>
  );
}

export function OlostepMethodBadge({ method }: { method: OlostepMethod }) {
  const config = OLOSTEP_STYLES[method];
  const Icon = config.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${config.classes}`}
    >
      <Icon className="h-3 w-3" />
      {config.label}
    </span>
  );
}
