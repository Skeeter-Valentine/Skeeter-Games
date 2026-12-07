import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { pages, pageFor, gamePages, privatePageFor } from './pages.js';
import InfoContent from '../pages/info/InfoContent.jsx';
import AdSlot from '../ads/AdSlot.jsx';
import { GAUNTLET_START } from '../gauntlet/gauntlet.js';
import { strategyGuides } from './strategy.js';
import './seo.css';

// `ad` is an optional ad slot placed after the example. The prerender script
// leaves it out, so static pages never contain ad markup.
export function Guide({ page, ad = null }) {
  if (!page) return null;
  const explore = <nav aria-label="Explore puzzle games"><h3>{page.path === '/' ? 'Choose a puzzle' : 'Explore more puzzles'}</h3><ul>{Object.values(pages).filter(other => other.path !== page.path && other.kind !== 'info' && (other.path !== '/gauntlet' || GAUNTLET_START)).map(other => <li key={other.path}><a href={other.path}>{other.name}{other.path !== '/' && ` — ${other.topic}`}</a></li>)}</ul></nav>;
  if (page.kind === 'info') return <article className="game-guide info-page" aria-label={page.name}>
    <h1>{page.name}</h1>
    <InfoContent id={page.path.slice(1)} games={gamePages()} />
    {explore}
  </article>;
  return <section className="game-guide" aria-label={`${page.name} guide`}>
    {page.path === '/' ? <h1>{page.topic}</h1> : <h2>{page.name}: {page.topic}</h2>}
    <p>{page.description}</p>
    {page.rules && <><h3>How to play</h3><ol>{page.rules.map(rule => <li key={rule}>{rule}</li>)}</ol><h3>A quick example</h3><p>{page.example}</p></>}
    {ad}
    {strategyGuides[page.path.slice(1)]?.map(([heading, paragraphs]) => <div className="guide-section" key={heading}>
      <h3>{heading}</h3>
      {paragraphs.map(paragraph => <p key={paragraph.slice(0, 40)}>{paragraph}</p>)}
    </div>)}
    {explore}
  </section>;
}
export default function Seo() {
  const { pathname } = useLocation();
  const page = pageFor(pathname);
  const unlisted = page ? null : privatePageFor(pathname);
  useEffect(() => {
    document.title = page?.title || unlisted?.title || 'Page Not Found | Skeeter Games';
    const setMeta = (name, content) => {
      let tag = document.head.querySelector(`meta[name="${name}"]`);
      if (!tag) { tag = document.createElement('meta'); tag.name = name; document.head.appendChild(tag); }
      tag.content = content;
    };
    setMeta('description', page?.description || unlisted?.description || 'This puzzle page could not be found.');
    setMeta('robots', page ? 'index,follow' : 'noindex,follow');
    let canonical = document.head.querySelector('link[rel="canonical"]');
    const origin = import.meta.env.VITE_SITE_URL;
    if (page && origin) {
      if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
      canonical.href = new URL(page.path, origin).href;
    } else canonical?.remove();
  }, [page, unlisted]);
  return <Guide page={page} ad={page && page.kind !== 'info' ? <AdSlot placement="guide" /> : null} />;
}
