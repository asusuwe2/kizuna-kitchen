import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-[0.3rem] text-[0.66rem] font-medium tracking-[0.18em] uppercase transition-all duration-500 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:stroke-[1.6] shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground hover:-translate-y-px hover:bg-[color-mix(in_srgb,var(--primary)_88%,#000)]',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        outline:
          'border border-hinoki/35 bg-transparent text-foreground hover:border-hinoki/65 hover:bg-hinoki/[0.06]',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/70',
        ghost: 'text-foreground hover:bg-foreground/[0.06]',
        link: 'text-indigo underline-offset-4 hover:underline',
        gold: 'border border-hinoki/40 bg-transparent text-gold hover:bg-hinoki hover:text-primary-foreground',
        seal: 'bg-vermilion text-[#f8f5ee] hover:bg-vermilion/90'
      },
      size: {
        default: 'h-11 px-7',
        sm: 'h-9 px-5 text-[0.66rem]',
        lg: 'h-13 px-9',
        icon: 'size-10',
        'icon-sm': 'size-8'
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'default'
    }
  }
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : 'button';
  return <Comp className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };
