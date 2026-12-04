import { Link } from "@tanstack/react-router";
import { Sprout } from "lucide-react";

import { cn } from "@/lib/utils";

export function BrandLogo({ className = "" }: { className?: string }) {
  return (
    <Link to="/" className={cn("inline-flex min-w-0 items-center gap-2.5", className)} aria-label="Mầm Thanh - Trang chủ">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-soft">
        <Sprout className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="truncate font-display text-lg font-bold tracking-tight sm:text-xl">
        Nảy Lời <span className="text-coral">Mầm Thanh</span>
      </span>
    </Link>
  );
}
