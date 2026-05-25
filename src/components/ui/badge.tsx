import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "group/badge inline-flex h-6 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-3 py-1 text-xs font-semibold font-body whitespace-nowrap transition-all duration-200 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-gradient-to-br from-[#3B1F0A] to-[#5C2E0A] text-white shadow-[0_2px_8px_rgba(59,31,10,0.25)] [a]:hover:opacity-90",
        secondary:
          "bg-[#F2EDE5] text-[#3B1F0A] border-[#E5D9C8] [a]:hover:bg-[#E5D9C8]",
        destructive:
          "bg-red-50 text-red-600 border-red-100 focus-visible:ring-red-200 [a]:hover:bg-red-100",
        outline:
          "border-[#E5D9C8] text-[#3B1F0A] bg-white [a]:hover:bg-[#F2EDE5]",
        ghost:
          "hover:bg-[#F2EDE5] text-[#7A5C42] hover:text-[#3B1F0A]",
        link: "text-[#C8843A] underline-offset-4 hover:underline",
        accent:
          "bg-gradient-to-br from-[#C8843A] to-[#E8B87A] text-white shadow-[0_2px_8px_rgba(200,132,58,0.25)]",
        success:
          "bg-[#D1FAE5] text-[#065F46]",
        warning:
          "bg-[#FEF3C7] text-[#92400E]",
        muted:
          "bg-[#F3F4F6] text-[#4B5563]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }
