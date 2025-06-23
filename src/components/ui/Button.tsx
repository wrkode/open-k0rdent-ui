import Link from 'next/link';
import React from 'react';
import { twMerge } from 'tailwind-merge';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'danger'
  | 'outline';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode;
  className?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  href?: string;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      className = '',
      variant = 'primary',
      size = 'md',
      href,
      isLoading = false,
      leftIcon,
      rightIcon,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseClasses =
      'inline-flex items-center justify-center font-medium rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-800';

    const variantClasses = {
      primary:
        'border border-transparent shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:ring-blue-500 disabled:opacity-50',
      secondary:
        'border border-gray-300 shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:ring-blue-500 disabled:opacity-50 dark:border-gray-600 dark:text-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700',
      success:
        'border border-transparent shadow-sm text-white bg-green-600 hover:bg-green-700 focus:ring-green-500 disabled:opacity-50',
      danger:
        'border border-transparent shadow-sm text-white bg-red-600 hover:bg-red-700 focus:ring-red-500 disabled:opacity-50',
      outline:
        'border border-blue-600 text-blue-600 bg-transparent hover:bg-blue-50 focus:ring-blue-500 disabled:opacity-50 dark:text-blue-400 dark:border-blue-400 dark:hover:bg-blue-900/30'
    };

    const sizeClasses = {
      sm:
        leftIcon || rightIcon || isLoading
          ? 'py-1 pl-2.5 pr-3 text-sm'
          : 'px-3 py-1 text-sm',
      md:
        leftIcon || rightIcon || isLoading
          ? 'py-2 pl-3 pr-4 text-sm'
          : 'px-4 py-2 text-sm',
      lg:
        leftIcon || rightIcon || isLoading
          ? 'py-3 pl-5 pr-6 text-base'
          : 'px-6 py-3 text-base'
    };

    const buttonClasses = twMerge(
      baseClasses,
      variantClasses[variant],
      sizeClasses[size],
      isLoading && 'cursor-wait',
      className
    );

    const content = (
      <>
        {isLoading && (
          <svg
            className="animate-spin mr-2 h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
        )}
        {leftIcon && !isLoading && (
          <span className="mr-2 flex items-center">{leftIcon}</span>
        )}
        <span>{children}</span>
        {rightIcon && (
          <span className="ml-2 flex items-center">{rightIcon}</span>
        )}
      </>
    );

    if (href) {
      return (
        <Link href={href} className={buttonClasses}>
          {content}
        </Link>
      );
    }

    return (
      <button
        className={buttonClasses}
        disabled={isLoading || disabled}
        ref={ref}
        {...props}
      >
        {content}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
