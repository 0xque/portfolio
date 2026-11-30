import { projects } from "./data";
import GitHubHeatmap from "./GitHubHeatmap";
import Labs from "./Labs";
import "./light-bento.css";

const arrow = <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 9 9 3M4 3h5v5"/></svg>;
const visuals: Record<string, { image?: string; alt?: string; label: string }> = {
  pixl: { image: "/previews/pixl-feature.webp", alt: "Pixel landscape from the Pixl project", label: "contributed · pixel art" },
  x: { image: "/previews/x.webp", alt: "The X Linux voice and dictation interface", label: "built · linux" },
  aether: { label: "built · hyprland" },
  pixie: { image: "/previews/pixie.webp", alt: "The Pixie website's pixel-art night scene", label: "built · slack" },
  ripple: { image: "/previews/ripple-v2.webp", alt: "Ripple's illustrated what-if landing page", label: "built · simulation" },
};

function ProjectBento() {
  return (
    <ul className="work-grid">
      {projects.map((project) => {
        const visual = visuals[project.name];
        return (
          <li className={`work-tile work-tile--${project.name}`} key={project.name}>
            <div className="tile-copy">
              <p className="tile-label">{visual.label}</p>
              <h3>{project.name}</h3>
              <p>{project.description}</p>
              <div className="tile-links">
                {project.url && <a href={project.url} aria-label={`Open ${project.name}`}>Open {arrow}</a>}
                <a href={project.repo} aria-label={`Source for ${project.name}`}>Source {arrow}</a>
              </div>
            </div>
            {visual.image ? (
              <div className="tile-art"><div className="artifact"><img src={visual.image} alt={visual.alt} loading="lazy" decoding="async" /></div></div>
            ) : (
              <div className="tile-art" aria-hidden="true">
                <div className="aether-art"><span/><span/><span/><span/><span/></div>
              </div>
            )}
          </li>
        );
      })}
      <li className="work-tile work-tile--library">
        <div className="tile-copy">
          <p className="tile-label">built · design system</p>
          <h3>querencia</h3>
          <p>A component library for interfaces you can play with.</p>
          <div className="tile-links">
            <a href="https://querencia.art/" aria-label="Open querencia">Open {arrow}</a>
            <a href="https://github.com/0xque/design" aria-label="Source for querencia">Source {arrow}</a>
          </div>
        </div>
        <div className="tile-art" aria-hidden="true"><div className="library-art"><i/><i/><i/></div></div>
      </li>
    </ul>
  );
}

export default function App() {
  return (
    <div className="light-portfolio">
      <a className="skip-to-work" href="#projects">Skip to work</a>
      <header className="sheet-header">
        <a className="sheet-brand" href="#home"><span aria-hidden="true">0x</span> Ricky Parmar</a>
        <nav aria-label="Main">
          <a href="#projects">Work</a>
          <a href="#about">About</a>
          <a href="#labs">Labs</a>
        </nav>
        <a className="sheet-contact" href="#contact">Get in touch {arrow}</a>
      </header>
      <main id="home" className="sheet-main">
        <section className="sheet-intro" aria-labelledby="intro-title">
          <p className="sheet-eyebrow">0xque / personal portfolio</p>
          <h1 id="intro-title">Things I build.</h1>
          <p>I’m Ricky. I build Linux tools, web experiments, and interfaces that are fun to use.</p>
        </section>
        <section id="projects" aria-labelledby="projects-title">
          <div className="sheet-section-label"><h2 id="projects-title">Selected work</h2><span>01–06</span></div>
          <ProjectBento />
        </section>
        <section id="about" className="sheet-about" aria-labelledby="about-title">
          <div className="sheet-section-label"><h2 id="about-title">About me</h2></div>
          <p>I also go by 0xQuerencia. I like Linux, ricing, and automating the stuff I’d rather not do twice. Most projects start as an idea at 3 a.m. on a random Tuesday.</p>
          <GitHubHeatmap />
        </section>
        <section id="labs" className="sheet-labs" aria-labelledby="labs-title"><Labs /></section>
        <footer id="contact" className="sheet-footer">
          <h2>Get in touch.</h2>
          <div>
            <a href="mailto:me@querencia.art">me@querencia.art {arrow}</a>
            <a href="https://github.com/0xQuerencia">GitHub {arrow}</a>
            <a href="https://instagram.com/0xque">Instagram {arrow}</a>
          </div>
        </footer>
      </main>
    </div>
  );
}
