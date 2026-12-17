// Local shadcn/ui Button, styled for FitPulse.
import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { twMerge } from "tailwind-merge";
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:pointer-events-none",
  {
    variants: {
      variant: {
        default: "bg-lime text-black hover:bg-[#caff6d]",
        outline: "border border-line bg-panel hover:bg-raised",
        ghost: "hover:bg-raised",
      },
      size: { default: "h-11 px-4", icon: "size-10", sm: "h-9 px-3 text-sm" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);
export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="button"
      className={twMerge(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}
