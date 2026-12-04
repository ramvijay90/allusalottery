'use client';

import React from 'react';
import Link, { LinkProps, useLinkStatus } from 'next/link';
import { Loader2 } from 'lucide-react';

interface NavActionLinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps>,
    LinkProps {
  children: React.ReactNode;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  spinnerSize?: number;
}

function NavActionContent({
  children,
  leadingIcon,
  trailingIcon,
  spinnerSize = 13,
}: Pick<NavActionLinkProps, 'children' | 'leadingIcon' | 'trailingIcon' | 'spinnerSize'>) {
  const { pending } = useLinkStatus();

  if (leadingIcon || trailingIcon) {
    return (
      <>
        {leadingIcon && (
          <span
            data-nav-pending={pending ? 'true' : undefined}
            className="inline-flex items-center shrink-0"
          >
            {pending ? <Loader2 size={spinnerSize} className="animate-spin" /> : leadingIcon}
          </span>
        )}
        {children}
        {trailingIcon && (
          <span
            data-nav-pending={!leadingIcon && pending ? 'true' : undefined}
            className="inline-flex items-center shrink-0"
          >
            {!leadingIcon && pending ? (
              <Loader2 size={spinnerSize} className="animate-spin" />
            ) : (
              trailingIcon
            )}
          </span>
        )}
      </>
    );
  }

  return (
    <>
      {pending && (
        <span data-nav-pending="true" className="inline-flex items-center shrink-0" aria-hidden="true">
          <Loader2 size={spinnerSize} className="animate-spin" />
        </span>
      )}
      {children}
    </>
  );
}

export default function NavActionLink({
  children,
  leadingIcon,
  trailingIcon,
  spinnerSize,
  className = '',
  ...props
}: NavActionLinkProps) {
  return (
    <Link {...props} className={`nav-action-link ${className}`.trim()}>
      <NavActionContent
        leadingIcon={leadingIcon}
        trailingIcon={trailingIcon}
        spinnerSize={spinnerSize}
      >
        {children}
      </NavActionContent>
    </Link>
  );
}
