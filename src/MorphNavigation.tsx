import { useRef, useState } from "react";
import { projects } from "./data";
import "./morph-navigation.css";

const sections = ["Home", "About", "Projects", "Labs", "Contact"] as const;
type Section = 0 | 1 | 2 | 3 | 4;
type Tile = { title: string; detail: string; section?: Section; href?: string; image?: string };

const project = (name: string) => projects.find((item) => item.name === name)!;
const cards: Record<Section, readonly [Tile, Tile, Tile]> = {
  0: [
    { title: "Hello, world.", detail: "Return to the start", section: 0 },
    { title: "Selected work", detail: "Explore the projects", section: 2 },
    { title: "About me", detail: "Ricky Parmar · 0xque", section: 1 },
  ],
  1: [
    { title: "Ricky Parmar", detail: "About me", section: 1 },
    { title: "I'd rather build it than pay for it.", detail: "Explore my work", section: 2 },
    { title: "GitHub", detail: "Code and contributions", href: "https://github.com/0xQuerencia" },
  ],
  2: [
    { title: "X", detail: "Dictation for Linux", href: project("x").url, image: "/previews/x.webp" },
    { title: "All projects", detail: "Pixl · X · Aether · Pixie · Ripple", section: 2 },
    { title: "Ripple", detail: "Cause and effect simulation", href: project("ripple").url, image: "/previews/ripple-v2.webp" },
  ],
  3: [
    { title: "Labs", detail: "What's being built", section: 3 },
    { title: "Recent activity", detail: "Explore the repository index", section: 3 },
    { title: "GitHub", detail: "Browse source code", href: "https://github.com/0xQuerencia" },
  ],
  4: [
    { title: "Get in touch", detail: "Contact", section: 4 },
    { title: "Email", detail: "me@querencia.art", href: "mailto:me@querencia.art" },
    { title: "Instagram", detail: "@0xque", href: "https://instagram.com/0xque" },
  ],
};

const paths = ["~", "~/about", "~/projects", "~/labs", "~/contact"] as const;
const fullClip = "inset(0px 0px 0px 0px round 12px)";
const motion = () => !matchMedia("(prefers-reduced-motion: reduce)").matches;
const mobile = () => matchMedia("(max-width: 899px)").matches;

export default function MorphNavigation({ active, goTo }: { active: number; goTo: (index: number) => void }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const right = useRef<HTMLElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const bentoBack = useRef<HTMLButtonElement>(null);
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const animation = useRef<Animation | null>(null);
  const closing = useRef(false);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Section | null>(null);

  function sourceClip() {
    const from = trigger.current!.getBoundingClientRect();
    const to = right.current!.getBoundingClientRect();
    return `inset(${Math.max(0, from.top - to.top)}px ${Math.max(0, to.right - from.right)}px ${Math.max(0, to.bottom - from.bottom)}px ${Math.max(0, from.left - to.left)}px round 8px)`;
  }

  function show() {
    if (!dialog.current || dialog.current.open) return;
    closing.current = false;
    setSelected(null);
    setOpen(true);
    dialog.current.showModal();
    if (motion() && right.current?.animate) {
      animation.current = right.current.animate(
        [{ clipPath: sourceClip() }, { clipPath: fullClip }],
        { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "none" },
      );
    }
    closeButton.current?.focus({ preventScroll: true });
  }

  async function close(destination?: Section) {
    const node = dialog.current;
    const panel = right.current;
    if (!node?.open || closing.current) return;
    closing.current = true;
    // On mobile the left bento is the active panel when expanded; close it without
    // trying to morph an off-screen panel. Desktop reverses from its current frame.
    if (motion() && panel?.animate && !(mobile() && selected !== null)) {
      const from = getComputedStyle(panel).clipPath;
      animation.current?.cancel();
      node.dataset.closing = "true";
      animation.current = panel.animate(
        [{ clipPath: from === "none" ? fullClip : from }, { clipPath: sourceClip() }],
        { duration: 340, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" },
      );
      try { await animation.current.finished; } catch { /* still close the dialog */ }
    }
    node.close();
    animation.current?.cancel();
    animation.current = null;
    delete node.dataset.closing;
    setOpen(false);
    setSelected(null);
    closing.current = false;
    trigger.current?.focus({ preventScroll: true });
    if (destination !== undefined) requestAnimationFrame(() => goTo(destination));
  }

  function choose(index: Section) {
    if (closing.current) return;
    setSelected(index);
    if (mobile()) requestAnimationFrame(() => bentoBack.current?.focus({ preventScroll: true }));
  }

  function back() {
    const previous = selected;
    setSelected(null);
    if (previous !== null) requestAnimationFrame(() => buttons.current[previous]?.focus({ preventScroll: true }));
  }

  function tileContent(tile: Tile) {
    return <>
      {tile.image && <img className="morph-image" src={tile.image} alt="" />}
      <span className="morph-tile-copy"><small>{tile.detail}</small><strong>{tile.title}</strong></span>
      <span className="morph-arrow" aria-hidden="true">{tile.href ? "↗" : "→"}</span>
    </>;
  }

  return <>
    <header className="nav morph-header">
      <button className="prompt morph-brand" type="button" onClick={() => goTo(0)} aria-label="0xque, home">
        0xque@home:<span className="prompt-path" key={active}>{paths[active] ?? "~"}</span>
      </button>
      <button ref={trigger} className="morph-trigger" type="button" aria-expanded={open}
        aria-controls="portfolio-menu" onClick={show}>
        Menu <span aria-hidden="true" className="morph-menu-icon"><i/><i/></span>
      </button>
    </header>
    <dialog ref={dialog} id="portfolio-menu" className="morph-dialog" aria-label="Site navigation"
      data-lenis-prevent="" data-selected={selected !== null}
      onCancel={(event) => { event.preventDefault(); void close(); }}
      onClick={(event) => { if (event.target === event.currentTarget) void close(); }}>
      <div className="morph-split">
        <nav ref={right} className="morph-right" aria-label="Portfolio sections">
          <div className="morph-top">
            <span className="morph-eyebrow">0xque / Navigation</span>
            <button ref={closeButton} className="morph-close" type="button" onClick={() => void close()}>
              Close <span className="morph-close-dot" aria-hidden="true">×</span>
            </button>
          </div>
          <ul className="morph-links">
            {sections.map((section, index) => <li key={section} style={{ animationDelay: `${index * 45 + 90}ms` }}>
              <button ref={(el) => { buttons.current[index] = el; }} type="button"
                aria-pressed={selected === index} aria-current={active === index ? "location" : undefined}
                aria-controls="portfolio-menu-detail" onClick={() => choose(index as Section)}>
                <span>{section}</span><span className="morph-link-marker" aria-hidden="true">↗</span>
              </button>
            </li>)}
          </ul>
          <div className="morph-meta">
            <a href="https://github.com/0xQuerencia" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
            <a href="https://instagram.com/0xque" target="_blank" rel="noopener noreferrer">Instagram ↗</a>
          </div>
          <button className="morph-contact" type="button" onClick={() => void close(4)}>
            <span><small>Have something in mind?</small><strong>Get in touch.</strong></span>
            <span className="morph-arrow" aria-hidden="true">→</span>
          </button>
        </nav>
        <section id="portfolio-menu-detail" className="morph-left" aria-label={selected === null ? "Portfolio" : `${sections[selected]} links`}>
          {selected === null ? <div className="morph-brand-scrim" onClick={() => void close()}>
            <button type="button" className="morph-brand-tile" aria-label="Return to home" onClick={(event) => { event.stopPropagation(); void close(0); }}>
              <img src="/favicon.svg" alt="" /><span>0xque</span>
            </button>
          </div> : <div className="morph-bento" key={selected}>
            <div className="morph-bento-top">
              <button ref={bentoBack} type="button" className="morph-back" onClick={back}>← Menu</button>
              <span className="morph-eyebrow">{sections[selected]}</span>
              <button type="button" className="morph-back" onClick={() => void close()}>Close ×</button>
            </div>
            {cards[selected].map((tile, index) => {
              const className = `morph-tile morph-tile--${index + 1}${tile.image ? " has-image" : ""}`;
              return tile.href ? <a key={tile.title} className={className} href={tile.href}
                target={tile.href.startsWith("https://") ? "_blank" : undefined} rel="noopener noreferrer">
                {tileContent(tile)}
              </a> : <button type="button" key={tile.title} className={className}
                onClick={() => void close(tile.section)}>{tileContent(tile)}</button>;
            })}
          </div>}
        </section>
      </div>
    </dialog>
  </>;
}
