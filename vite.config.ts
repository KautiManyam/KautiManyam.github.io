import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { content } from './src/content';

const escape = (value: string) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

export default defineConfig({
  plugins: [react(), {
    name: 'portfolio-metadata',
    transformIndexHtml(html) {
      const data = { '@context': 'https://schema.org', '@type': 'Person', name: content.name, alternateName: content.nickname, url: `${content.seo.origin}/`, email: content.email, alumniOf: { '@type': 'CollegeOrUniversity', name: content.education.school }, sameAs: content.links.filter(l => ['GitHub', 'LinkedIn'].includes(l.label)).map(l => l.href) };
      return html.replace(/__TITLE__/g, escape(content.seo.title)).replace(/__DESCRIPTION__/g, escape(content.seo.description)).replace(/__SHARE_DESCRIPTION__/g, escape(content.seo.shareDescription)).replace(/__ORIGIN__/g, escape(content.seo.origin)).replace('__PERSON_JSON__', JSON.stringify(data).replaceAll('<', '\\u003c')).replace(/__NAME__/g, escape(content.name)).replace(/__PITCH__/g, escape(content.pitch)).replace(/__LOOKING_FOR__/g, escape(content.lookingFor)).replace(/__EMAIL__/g, escape(content.email)).replace(/__GITHUB__/g, escape(content.links[1].href)).replace(/__LINKEDIN__/g, escape(content.links[2].href));
    },
  }],
  base: './',
  build: { rollupOptions: { output: { manualChunks: { react: ['react', 'react-dom'], motion: ['framer-motion'] } } } },
});
