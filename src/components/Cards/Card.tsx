import React from "react";
import { twMerge } from "tailwind-merge";
import { GlassSurface } from "../Glass/GlassSurface";

type cardType = {
  children?: React.ReactNode;
  className?: string;
  isGlass?: boolean;
};

export function CardContent({
  children,
  className,
  isGlass = false,
}: cardType) {
  return (
    <GlassSurface
      isGlass={isGlass}
      glassEffectStyle="regular"
      tintColor="#ffffff"
      className={twMerge(
        "border border-gray-200 bg-gray-50 px-4 gap-4 py-6 rounded-2xl dark:border-gray-700 dark:bg-gray-900",
        className,
      )}
    >
      {children}
    </GlassSurface>
  );
}
