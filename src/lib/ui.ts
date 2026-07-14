export type ButtonVariant = "primary" | "secondary" | "danger";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-foreground text-background hover:bg-[#383838] dark:hover:bg-[#ccc]",
  secondary:
    "border border-black/[.08] hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-[#1a1a1a]",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

export function buttonClasses(
  variant: ButtonVariant = "primary",
  className = ""
): string {
  const base =
    "inline-flex h-10 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50";
  return `${base} ${VARIANT_CLASSES[variant]} ${className}`.trim();
}
