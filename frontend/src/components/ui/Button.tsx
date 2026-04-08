import { ReactNode, ButtonHTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-hcu-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed',
  {
    variants: {
      variant: {
        primary:
          'bg-hcu-primary text-white hover:bg-opacity-90 active:bg-opacity-80',
        secondary:
          'bg-hcu-secondary text-white hover:bg-opacity-90 active:bg-opacity-80',
        outline:
          'border-2 border-hcu-primary text-hcu-primary hover:bg-hcu-primary hover:text-white',
        ghost: 'text-gray-700 hover:bg-gray-100 active:bg-gray-200',
        accent: 'bg-hcu-accent text-white hover:bg-opacity-90 active:bg-opacity-80',
        danger:
          'bg-red-600 text-white hover:bg-red-700 active:bg-red-800',
        success:
          'bg-hcu-success text-white hover:bg-opacity-90 active:bg-opacity-80',
      },
      size: {
        xs: 'px-2 py-1 text-xs',
        sm: 'px-3 py-1.5 text-sm',
        md: 'px-4 py-2 text-base',
        lg: 'px-6 py-3 text-lg',
        xl: 'px-8 py-4 text-xl',
      },
      fullWidth: {
        true: 'w-full',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
  VariantProps<typeof buttonVariants> {
  children: ReactNode;
  asChild?: boolean;
}

export const Button = ({
  className,
  variant,
  size,
  fullWidth,
  ...props
}: ButtonProps) => (
  <button
    className={cn(buttonVariants({ variant, size, fullWidth }), className)}
    {...props}
  />
);
