import { useEffect, useState, type ReactNode } from 'react';

/** Mount only while pending; quick requests never announce or paint a loader. */
export function DelayedLoader({ children }: { children: ReactNode }): React.JSX.Element | null {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(true), 200);
    return () => window.clearTimeout(timer);
  }, []);
  return visible ? <>{children}</> : null;
}
