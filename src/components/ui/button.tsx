import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[14px] text-sm font-semibold transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 font-body",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-br from-[#3B1F0A] to-[#5C2E0A] text-white shadow-[0_6px_20px_rgba(59,31,10,0.35),0_2px_6px_rgba(59,31,10,0.20),inset_0_1px_0_rgba(255,255,255,0.10)] hover:shadow-[0_10px_28px_rgba(59,31,10,0.40)] hover:-translate-y-0.5 active:translate-y-0 active:shadow-[0_4px_12px_rgba(59,31,10,0.30)]",
        destructive:
          "bg-destructive text-white shadow-sm hover:bg-destructive/90",
        outline:
          "border-[1.5px] border-[#E5D9C8] bg-[#F2EDE5] text-[#3B1F0A] shadow-sm hover:bg-white hover:border-[#C8843A]",
        secondary:
          "bg-[#F2EDE5] text-[#3B1F0A] border-[1.5px] border-[#E5D9C8] shadow-sm hover:bg-white hover:border-[#C8843A]",
        ghost: "hover:bg-[#F2EDE5] hover:text-[#3B1F0A]",
        link: "text-[#3B1F0A] underline-offset-4 hover:underline hover:text-[#C8843A]",
        accent:
          "bg-gradient-to-br from-[#C8843A] to-[#E8B87A] text-white shadow-[0_6px_20px_rgba(200,132,58,0.35),0_2px_6px_rgba(200,132,58,0.20)] hover:shadow-[0_10px_28px_rgba(200,132,58,0.40)] hover:-translate-y-0.5 active:translate-y-0",
      },
      size: {
        default: "h-10 px-6 py-2",
        sm: "h-8 rounded-xl px-4 text-xs",
        lg: "h-12 rounded-2xl px-8 text-base",
        icon: "h-10 w-10 rounded-xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
