import { useEffect } from 'react';
import { useLocation } from 'react-router';

interface DynamicSEOProps {
  title: string;
  description?: string;
}

/**
 * Manages document title and meta description dynamically.
 */
export function DynamicSEO({ title, description }: DynamicSEOProps) {
  const location = useLocation();

  useEffect(() => {
    const fullTitle = `${title} | QuakeShield AI`;
    document.title = fullTitle;

    // Update meta description
    if (description) {
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.setAttribute('name', 'description');
        document.head.appendChild(metaDesc);
      }
      metaDesc.setAttribute('content', description);
    }
  }, [title, description, location]);

  return null;
}
