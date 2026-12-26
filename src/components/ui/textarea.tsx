// Adapted from the shadcn/ui New York textarea.
import type { ComponentProps } from "react";

export function Textarea(props: ComponentProps<"textarea">) {
  return <textarea data-slot="textarea" {...props} />;
}
