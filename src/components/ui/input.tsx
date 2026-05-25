import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 rounded-2xl border-[1.5px] border-transparent bg-[#F2EDE5] px-4 py-2 text-base font-body text-[#1C0F05] transition-all duration-200 outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-[#B09880] focus-visible:border-[#C8843A] focus-visible:bg-white focus-visible:shadow-[0_0_0_4px_rgba(200,132,58,0.12)] disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-[#F2EDE5]/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:shadow-[0_0_0_4px_rgba(220,38,38,0.12)] md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Input }
