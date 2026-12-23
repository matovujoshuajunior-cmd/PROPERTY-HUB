import React, { useEffect } from 'react';

export function HelmetProvider({ children }: { children?: React.ReactNode }) {
  return <>{children}</>;
}

type Touched = { el: Element; created: boolean };

export function Helmet({ children }: { children?: React.ReactNode }) {
  useEffect(() => {
    const touched: Touched[] = [];
    const prevTitle = document.title;

    const upsert = (selector: string, tag: string, props: Record<string, any>) => {
      let el = document.head.querySelector<Element>(selector);
      const created = !el;
      if (!el) {
        el = document.createElement(tag);
        document.head.appendChild(el);
      }
      Object.entries(props).forEach(([k, v]) => {
        if (k === 'children' || k === 'key' || k === 'ref' || v == null || v === false) return;
        el!.setAttribute(k === 'className' ? 'class' : k, v === true ? '' : String(v));
      });
      touched.push({ el, created });
    };

    const text = (c: any): string =>
      Array.isArray(c) ? c.map(text).join('') : c == null || typeof c === 'object' ? '' : String(c);

    const walk = (nodes: React.ReactNode) => {
      React.Children.forEach(nodes, (child: any) => {
        if (!child || typeof child === 'string' || typeof child === 'number') return;
        const t = child.type;
        const p = child.props || {};

        if (t === 'title') { document.title = text(p.children); return; }

        if (t === 'meta') {
          const key = p.name ? `name="${p.name}"`
            : p.property ? `property="${p.property}"`
            : p.httpEquiv ? `http-equiv="${p.httpEquiv}"`
            : p.charset ? 'charset' : null;
          if (key) upsert(`meta[${key}]`, 'meta', { ...p, 'http-equiv': p.httpEquiv });
          return;
        }

        if (t === 'link') {
          const extra = p.hreflang ? `[hreflang="${p.hreflang}"]` : p.sizes ? `[sizes="${p.sizes}"]` : '';
          if (p.rel) upsert(`link[rel="${p.rel}"]${extra}`, 'link', p);
          return;
        }

        if (t === 'script' && p.type === 'application/ld+json') {
          const el = document.createElement('script');
          el.type = 'application/ld+json';
          el.textContent = typeof p.children === 'string'
            ? p.children
            : JSON.stringify(p.children ?? {});
          document.head.appendChild(el);
          touched.push({ el, created: true });
          return;
        }

        if (p.children) walk(p.children);
      });
    };

    walk(children);

    return () => {
      document.title = prevTitle;
      touched.forEach(({ el, created }) => { if (created) el.remove(); });
    };
  }, [children]);

  return null;
}

export default Helmet;
