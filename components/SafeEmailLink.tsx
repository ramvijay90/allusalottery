'use client';

import { useEffect, useState } from 'react';

interface SafeEmailLinkProps {
  user: string;
  domain: string;
  className?: string;
}

/**
 * Assembles email addresses strictly client-side so SSR HTML contains no literal "@"
 * pattern, preventing Cloudflare Email Obfuscation from injecting blocking email-decode.min.js.
 */
export default function SafeEmailLink({ user, domain, className = '' }: SafeEmailLinkProps) {
  const [address, setAddress] = useState('');

  useEffect(() => {
    setAddress(`${user}\u0040${domain}`);
  }, [user, domain]);

  if (!address) {
    return (
      <span className={className}>
        {user} (at) {domain}
      </span>
    );
  }

  return (
    <a href={`mailto:${address}`} className={className}>
      {address}
    </a>
  );
}
