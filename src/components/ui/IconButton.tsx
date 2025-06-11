import Link from 'next/link';
import React from 'react';
import { twMerge } from 'tailwind-merge';

export type IconButtonVariant =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'danger'
  | 'info';
export type IconButtonSize = 'sm' | 'md' | 'lg';

export interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode;
  label: string;
  className?: string;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  href?: string;
  tooltip?: string;
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      icon,
      label,
      className = '',
      variant = 'primary',
      size = 'md',
      href,
      tooltip,
      ...props
    },
    ref
  ) => {
    const baseClasses =
      'inline-flex items-center justify-center rounded-full transition-colors p-2 focus:outline-none';

    const variantClasses = {
      primary: 'text-blue-600 hover:bg-blue-50',
      secondary: 'text-gray-600 hover:bg-gray-50',
      success: 'text-green-600 hover:bg-green-50',
      danger: 'text-red-600 hover:bg-red-50',
      info: 'text-indigo-600 hover:bg-indigo-50'
    };

    const sizeClasses = {
      sm: 'p-1',
      md: 'p-1.5',
      lg: 'p-2'
    };

    const iconSizeClasses = {
      sm: 'h-4 w-4',
      md: 'h-5 w-5',
      lg: 'h-6 w-6'
    };

    const buttonClasses = twMerge(
      baseClasses,
      variantClasses[variant],
      sizeClasses[size],
      className
    );

    const iconClasses = twMerge(iconSizeClasses[size]);

    // Apply icon size
    const iconWithSize = React.isValidElement(icon)
      ? React.cloneElement(icon as React.ReactElement<{ className?: string }>, {
          className: twMerge(
            (icon as React.ReactElement<{ className?: string }>).props
              .className || '',
            iconClasses
          )
        })
      : icon;

    const buttonContent = (
      <>
        {/* Screen reader only text */}
        <span className="sr-only">{label}</span>
        {iconWithSize}
      </>
    );

    const buttonWithTooltip = (
      <div className="relative group">
        {href ? (
          <Link href={href} className={buttonClasses} aria-label={label}>
            {buttonContent}
          </Link>
        ) : (
          <button
            className={buttonClasses}
            ref={ref}
            aria-label={label}
            {...props}
          >
            {buttonContent}
          </button>
        )}

        {tooltip && (
          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 -translate-y-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded px-2 py-1 whitespace-nowrap">
            {tooltip}
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-800"></div>
          </div>
        )}
      </div>
    );

    return tooltip ? (
      buttonWithTooltip
    ) : href ? (
      <Link href={href} className={buttonClasses} aria-label={label}>
        {buttonContent}
      </Link>
    ) : (
      <button className={buttonClasses} ref={ref} aria-label={label} {...props}>
        {buttonContent}
      </button>
    );
  }
);

IconButton.displayName = 'IconButton';

export default IconButton;
