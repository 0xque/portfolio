import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { projects, type Project } from "./data";
import PixlPreview from "./PixlPreview";

const PROJECT_SCREENSHOTS: Record<string, string> = {
  pixie: "Pixie website with a pixel-art night scene and setup page",
  x: "X website showing the dictation app and desktop interface",
  ripple: "Ripple website with pixel characters and its what-if tagline",
};

const PROJECT_TAGS: Record<string, readonly string[]> = {
  pixl: ["YSWS"],
  aether: ["Hyprland", "Quickshell"],
  x: ["Linux", "dictation"],
  pixie: ["Slack", "bot"],
  ripple: ["simulation"],
};

const SPRING = { type: "spring" as const, stiffness: 480, damping: 38, mass: 0.7 };

function screenshotSrc(name: string) {
  return name === "ripple" ? "/previews/ripple-v2.webp" : `/previews/${name}.webp`;
}

function isControl(target: EventTarget | null) {
  return target instanceof Element && Boolean(target.closest("a, button"));
}

function ProjectMedia({ project, expanded }: { project: Project; expanded: boolean }) {
  if (project.name === "pixl") return <PixlPreview />;
  const alt = PROJECT_SCREENSHOTS[project.name];
  if (!alt) return null;
  return (
    <div className={`project-screenshot project-screenshot--${project.name}`}>
      <img
        src={screenshotSrc(project.name)}
        alt={alt}
        loading={expanded ? "eager" : "lazy"}
        decoding="async"
      />
    </div>
  );
}

function ProjectBody({
  project,
  expanded,
  onClose,
}: {
  project: Project;
  expanded: boolean;
  onClose?: () => void;
}) {
  return (
    <>
      <div className="project-card-content">
        <div className="project-card-top">
          <h3 id={expanded ? "project-expand-title" : undefined}>{project.name}</h3>
          {expanded && (
            <button type="button" className="project-close" onClick={onClose}>
              close
            </button>
          )}
        </div>
        <p>{project.description}</p>
        {PROJECT_TAGS[project.name] && (
          <div className="project-tags">
            {PROJECT_TAGS[project.name].map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        )}
        <div className="project-actions">
          {project.url && (
            <a className="btn project-open-site" href={project.url} target="_blank" rel="noopener noreferrer">
              Open site <span className="btn-arrow" aria-hidden="true">↗</span>
            </a>
          )}
          <a className="btn project-view-code" href={project.repo} target="_blank" rel="noopener noreferrer">
            View code <span className="btn-arrow" aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
      <ProjectMedia project={project} expanded={expanded} />
    </>
  );
}

export default function Projects({ onExpandedChange }: { onExpandedChange: (open: boolean) => void }) {
  const [selected, setSelected] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();
  const lastTrigger = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const selectedProject = projects.find((project) => project.name === selected) ?? null;
  const transition = reduceMotion ? { duration: 0 } : SPRING;

  const open = (name: string, trigger: HTMLElement) => {
    lastTrigger.current = trigger;
    setSelected(name);
  };

  const close = () => setSelected(null);

  useEffect(() => {
    onExpandedChange(selected !== null);
  }, [onExpandedChange, selected]);

  useEffect(() => {
    if (!selected) {
      lastTrigger.current?.focus();
      return;
    }
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
    };
    window.addEventListener("keydown", onKey);
    const closeButton = document.querySelector<HTMLButtonElement>(".project-card--expanded .project-close");
    closeButton?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  const onCardKey = (event: KeyboardEvent<HTMLElement>, name: string) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    if (isControl(event.target)) return;
    event.preventDefault();
    open(name, event.currentTarget);
  };

  const onCardClick = (event: MouseEvent<HTMLElement>, name: string) => {
    if (isControl(event.target)) return;
    open(name, event.currentTarget);
  };

  return (
    <div className="projects">
      <h2 id="projects-title" className="label">projects</h2>
      <LayoutGroup>
        <ul className="project-bento">
          {projects.map((project) => {
            const isOpen = selected === project.name;
            return (
              <li className={`project-slot project-slot--${project.name}`} key={project.name}>
                {!isOpen && (
                  <motion.article
                    layoutId={`project-${project.name}`}
                    className={`project-card project-card--${project.name}`}
                    transition={transition}
                    tabIndex={0}
                    role="button"
                    aria-expanded="false"
                    aria-haspopup="dialog"
                    aria-label={`Open ${project.name} details`}
                    onClick={(event) => onCardClick(event, project.name)}
                    onKeyDown={(event) => onCardKey(event, project.name)}
                  >
                    <ProjectBody project={project} expanded={false} />
                  </motion.article>
                )}
              </li>
            );
          })}
        </ul>

        {createPortal(
          <AnimatePresence>
            {selectedProject && (
              <div className="project-expand-layer">
                <motion.button
                  type="button"
                  className="project-expand-backdrop"
                  aria-label="Close project details"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={reduceMotion ? { duration: 0 } : { duration: 0.18 }}
                  onClick={close}
                />
                <motion.div
                  layoutId={`project-${selectedProject.name}`}
                  className={`project-card project-card--expanded project-card--${selectedProject.name}`}
                  transition={transition}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="project-expand-title"
                  aria-describedby={titleId}
                >
                  <p id={titleId} className="sr-only">
                    {selectedProject.description}
                  </p>
                  <ProjectBody project={selectedProject} expanded onClose={close} />
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
      </LayoutGroup>
    </div>
  );
}
