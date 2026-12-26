// Adapted from the shadcn/ui New York button for the app's CSS tokens.
import type { ComponentProps } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

const buttonVariants = cva("button", {
  variants: { variant: { default: "button-primary", outline: "button-outline" } },
  defaultVariants: { variant: "default" },
});

export function Button({ asChild, variant, className, ...props }: ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Component = asChild ? Slot : "button";
  return <Component data-slot="button" className={buttonVariants({ variant, className })} {...props} />;
}
