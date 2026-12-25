import { type ReactNode, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  Mail,
  ExternalLink,
  Maximize2,
  Menu,
  MoveUpRight,
  X,
} from 'lucide-react';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import BmsProject, { bmsCover, type OpenProjectImage, type ProjectImage } from '@/pages/bms-project';
import CaseStudySummary from '@/components/case-study-summary';
import { bmsCaseStudy, bmsPath, bmsTitle, espCaseStudy, espPath, espTitle, notFoundMetadata, pageMetadata, siteUrl, type PagePath } from '@/portfolio';
import { Link, Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import schematicImage from '@assets/image-9c8f448d-ebc3-4d07-9ed9-de0a30a64cad_1787178496935.png';
import layoutImage from '@assets/image-37d06da9-ab7d-445e-8187-565c1d2f5ef8_1787178501631.png';
import modelImage from '@assets/image-1afcb48c-0b02-46d9-832c-f01ff533c470_1787178492486.png';
import monnoyerFlowers from '@assets/monnoyer-flowers.jpg';
import monnoyerRibbon from '@assets/monnoyer-ribbon.jpg';
import monnoyerBasket from '@assets/monnoyer-basket.jpg';
import monnoyerProjects from '@assets/monnoyer-projects.jpg';
import hardwareImage from '@assets/image-66100a1c-b435-438e-a237-dc1894d93ecd_1787178505773.png';

const queryClient = new QueryClient();


const projectImages: Record<string, ProjectImage> = {
  schematic: {
    src: schematicImage,
    alt: 'Altium schematic for an ESP32-S3 development board with USB-C, USB to UART, power, buttons, LED, LCD header, and debug header circuits.',
    label: 'Power, USB-to-UART, boot, and display interfaces on the top-level schematic.',
  },
  layout: {
    src: layoutImage,
    alt: 'Altium PCB layout showing routed red and blue traces, component footprints, board outline, and ESP32-S3 module placement.',
    label: 'PCB routing and placement around the ESP32-S3 module and its antenna keep-out area.',
  },
  model: {
    src: modelImage,
    alt: 'Altium 3D render of the green custom ESP32-S3 board with USB-C, buttons, headers, antenna module, and labeled components.',
    label: '3D board model showing the USB-C connector, boot and reset buttons, and expansion headers.',
  },
  hardware: {
    src: hardwareImage,
    alt: 'Manufactured custom ESP32-S3 development board connected to a 1.3 inch LCD, displaying an image during hardware bring-up.',
    label: 'Bench bring-up with the assembled board driving an image on the external LCD.',
  },
};

function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return { ref, className: visible ? 'reveal is-visible' : 'reveal' };
}

gsap.registerPlugin(Flip);

function ImageButton({
  image,
  onOpen,
  className = '',
}: {
  image: ProjectImage;
  onOpen: OpenProjectImage;
  className?: string;
}) {
  const thumbnail = useRef<HTMLImageElement>(null);
  return (
    <button
      type="button"
      className={`image-frame group relative block w-full cursor-zoom-in overflow-hidden rounded-[1.4rem] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--foil)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--paper)] ${className}`}
      onClick={() => {
        if (thumbnail.current) onOpen(image, thumbnail.current);
      }}
      data-testid={`button-expand-${image.label.toLowerCase().replaceAll(' ', '-')}`}
      aria-label={`Expand ${image.label}`}
    >
      <img ref={thumbnail} src={image.src} alt={image.alt} className="block h-full w-full object-contain" loading="lazy" />
      <span className="image-frame-label pointer-events-none absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-full border border-[var(--hairline)] bg-[var(--paper)] px-4 py-2 text-xs text-[var(--foil)]">
        <span className="font-mono uppercase tracking-[0.12em]">{image.label}</span>
        <Maximize2 size={14} strokeWidth={1.5} className="shrink-0" aria-hidden="true" />
      </span>
    </button>
  );
}

type ImageSelection = { image: ProjectImage; thumbnail: HTMLImageElement };

function Lightbox({ selection, onClose }: { selection: ImageSelection | null; onClose: () => void }) {
  const overlay = useRef<HTMLDivElement>(null);
  const expanded = useRef<HTMLImageElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const transition = useRef<gsap.core.Timeline | null>(null);
  const image = selection?.image;

  useLayoutEffect(() => {
    const dialog = overlay.current;
    const target = expanded.current;
    if (!selection || !dialog || !target || !selection.thumbnail.naturalWidth) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const context = gsap.context(() => {
      const thumbnail = selection.thumbnail;
      const bounds = thumbnail.getBoundingClientRect();
      const ratio = Math.min(bounds.width / thumbnail.naturalWidth, bounds.height / thumbnail.naturalHeight);
      const width = thumbnail.naturalWidth * ratio;
      const height = thumbnail.naturalHeight * ratio;

      // Match the painted image inside the object-contain thumbnail.
      const source = document.createElement('div');
      Object.assign(source.style, {
        position: 'fixed',
        visibility: 'hidden',
        left: `${bounds.left + (bounds.width - width) / 2}px`,
        top: `${bounds.top + (bounds.height - height) / 2}px`,
        width: `${width}px`,
        height: `${height}px`,
      });
      document.body.append(source);
      const start = Flip.fit(target, source, { scale: true, getVars: true });
      source.remove();

      if (!start) return;
      transition.current = gsap.timeline()
        .from(dialog, { opacity: 0, duration: 0.18, ease: 'power1.out' }, 0)
        .from(target, { ...start, duration: 0.28, ease: 'power2.out' }, 0);
    }, dialog);
    return () => {
      transition.current = null;
      context.revert();
    };
  }, [selection]);

  const closeViewer = useCallback(() => {
    const animation = transition.current;
    if (
      !animation || animation.time() === 0 ||
      !selection?.thumbnail.isConnected ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      onClose();
      return;
    }
    animation.eventCallback('onReverseComplete', onClose).reverse();
  }, [onClose, selection]);

  useEffect(() => {
    if (!selection) return;
    const trigger = selection.thumbnail.closest('button');
    const previousOverflow = document.body.style.overflow;
    closeButton.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeViewer();
        return;
      }
      if (import.meta.env.DEV && document.documentElement.dataset.motionPreview === 'before') return;
      if (event.key !== 'Tab') return;
      const first = closeButton.current;
      const last = overlay.current?.querySelector<HTMLAnchorElement>('a[href]') ?? first;
      const focused = document.activeElement;
      if (!first || !last) return;
      if (focused !== first && focused !== last) {
        event.preventDefault();
        first.focus();
      } else if (focused === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      trigger?.focus({ preventScroll: true });
    };
  }, [selection, closeViewer]);

  if (!image) return null;
  return (
    <div
      ref={overlay}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--viewer-backdrop)] p-4 backdrop-blur-xl sm:p-10"
      role="dialog"
      aria-modal="true"
      aria-label={`${image.label} expanded view`}
      onClick={closeViewer}
      data-testid="lightbox-overlay"
    >
      <button
        ref={closeButton}
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          closeViewer();
        }}
        className="absolute right-5 top-5 z-10 rounded-full border border-[var(--hairline)] bg-[var(--folio-panel)] p-3 text-[var(--foil)] transition-colors hover:bg-[var(--foil)] hover:text-[var(--paper)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--foil)]"
        aria-label="Close expanded image"
        data-testid="button-close-lightbox"
      >
        <X size={19} strokeWidth={1.5} />
      </button>
      <figure className="relative max-h-full max-w-6xl" onClick={(event) => event.stopPropagation()}>
        <img
          ref={expanded}
          src={image.src}
          alt={image.alt}
          width={selection.thumbnail.naturalWidth || undefined}
          height={selection.thumbnail.naturalHeight || undefined}
          className="h-auto max-h-[72dvh] sm:max-h-[82dvh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
        />
        <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-[var(--folio-muted)]">
          <span className="font-mono uppercase tracking-[0.16em]">{image.label}</span>
          {image.showOriginalLink ? (
            <a href={image.src} target="_blank" rel="noreferrer" className="underline underline-offset-4">Open full-resolution image</a>
          ) : (
            <span>Press Esc to close</span>
          )}
        </figcaption>
      </figure>
    </div>
  );
}

function Navbar() {
  const [open, setOpen] = useState(false);
  const links = [
    { href: '/projects', label: 'Projects' },
    { href: '/#about', label: 'About' },
    { href: '/#contact', label: 'Contact' },
  ];
  const handleNav = () => setOpen(false);
  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-4 sm:px-6 lg:px-8">
      <nav className="portfolio-nav herbarium-wrap flex items-center justify-between px-3 py-2 sm:px-5" aria-label="Primary navigation">
        <a href="/" onClick={handleNav} className="flex items-center gap-2.5" data-testid="link-home">
          <span className="portfolio-wordmark">Markus Tai</span>
        </a>
        <div className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <a key={link.href} href={link.href} className="text-sm font-semibold text-[var(--folio-copy)] transition-colors hover:text-[var(--foil)]" data-testid={`link-nav-${link.label.toLowerCase()}`}>
              {link.label}
            </a>
          ))}
          <a href="mailto:markust0112@gmail.com" className="herbarium-button button-lift gap-2 text-sm" data-testid="link-nav-email">
            Say hello <ArrowUpRight size={14} strokeWidth={1.7} />
          </a>
        </div>
        <button
          type="button"
          className="grid h-9 w-9 place-items-center rounded-full border border-[var(--hairline)] text-[var(--foil)] md:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          data-testid="button-mobile-menu"
        >
          {open ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
        </button>
      </nav>
      {open && (
        <div className="herbarium-menu herbarium-wrap mt-2 p-3 md:hidden">
          {links.map((link) => (
            <a key={link.href} href={link.href} onClick={handleNav} className="block rounded-2xl px-4 py-3 text-sm font-semibold text-[var(--foil)] hover:bg-[var(--folio-panel)]" data-testid={`link-mobile-${link.label.toLowerCase()}`}>
              {link.label}
            </a>
          ))}
          <a href="mailto:markust0112@gmail.com" onClick={handleNav} className="mt-1 flex items-center justify-between rounded-full bg-[var(--sage)] px-4 py-3 text-sm font-semibold text-[var(--paper)]" data-testid="link-mobile-email">
            Say hello <ArrowUpRight size={16} strokeWidth={1.5} />
          </a>
        </div>
      )}
    </header>
  );
}

const botanicalPrints = {
  hero: { image: monnoyerFlowers, width: 915, viewBox: '25 44 866 1010' },
  about: { image: monnoyerRibbon, width: 931, viewBox: '49 53 830 1050' },
  contact: { image: monnoyerBasket, width: 904, viewBox: '25 35 850 990' },
  projects: { image: monnoyerProjects, width: 947, viewBox: '165 193 633 769' },
};

function BotanicalFoil({ composition }: { composition: keyof typeof botanicalPrints }) {
  const { image, width, viewBox } = botanicalPrints[composition];
  const id = useId();
  const ink = `${id}-ink`;
  const detail = `${id}-detail`;
  const mask = `${id}-mask`;
  const traceMask = `${id}-traces`;
  const shimmer = `${id}-foil`;
  const crop = `${id}-crop`;
  const [cropX, cropY, cropWidth, cropHeight] = viewBox.split(' ').map(Number);

  return (
    <svg className="botanical-foil" viewBox={viewBox} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={crop}>
          <rect x={cropX} y={cropY} width={cropWidth} height={cropHeight} />
        </clipPath>
        <filter id={ink} colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -0.43 -0.84 -0.13 0 1.18" />
        </filter>
        <filter id={detail} colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -0.66 -1.3 -0.24 0 1.45" />
        </filter>
        <mask id={mask} maskUnits="userSpaceOnUse" x={0} y={0} width={width} height={1200} style={{ maskType: 'alpha' }}>
          <image href={image} width={width} height={1200} filter={`url(#${ink})`} />
        </mask>
        <mask id={traceMask} maskUnits="userSpaceOnUse" x={0} y={0} width={width} height={1200} style={{ maskType: 'alpha' }}>
          <image href={image} width={width} height={1200} filter={`url(#${detail})`} />
        </mask>
        <linearGradient id={shimmer}>
          <stop stopColor="#ab7636" stopOpacity="0" />
          <stop offset=".27" stopColor="#d3a353" />
          <stop offset=".52" stopColor="#fff0b5" />
          <stop offset=".78" stopColor="#dfb567" />
          <stop offset="1" stopColor="#ab7636" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${crop})`}>
        <rect width={width} height={1200} fill="currentColor" mask={`url(#${mask})`} />
        <g mask={`url(#${traceMask})`}>
          <g transform="rotate(-28 450 560)">
            <rect className="botanical-foil-shimmer" x={-440} y={-320} width={430} height={1800} fill={`url(#${shimmer})`} />
          </g>
        </g>
      </g>
    </svg>
  );
}

function Hero() {
  const intro = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = intro.current;
    if (!root || window.location.hash) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(root.children, {
        opacity: 0, y: 16, duration: 0.72, stagger: 0.07,
        ease: 'power4.out', clearProps: 'opacity,transform',
      });
    });
    return () => media.revert();
  }, []);

  return (
    <section id="top" className="herbarium-hero">
      <BotanicalFoil composition="hero" />
      <div className="herbarium-poster herbarium-wrap">
        <div ref={intro} className="herbarium-intro">
          <h1>Hey, I&apos;m Markus</h1>
          <p className="herbarium-bio">I&apos;m a second-year Electrical Engineering student at UBC interested in hardware and PCB design.</p>
          <div className="herbarium-actions">
            <a href="#projects" className="herbarium-button button-lift" data-testid="link-hero-project">View projects <ArrowDownRight size={16} aria-hidden="true" /></a>
            <a href="#contact" className="herbarium-button herbarium-button-outline">Contact</a>
          </div>
        </div>
      </div>
    </section>
  );
}

function About() {
  const reveal = useReveal();

  return (
    <section id="about" className="herbarium-section botanical-section">
      <BotanicalFoil composition="about" />
      <div ref={reveal.ref} className={`herbarium-about herbarium-wrap ${reveal.className}`}>
        <h2 className="herbarium-heading">A little about me.</h2>
        <p>I&apos;m a second-year Electrical Engineering student at UBC interested in electronics and PCB design. I enjoy learning through hands-on projects and turning ideas into working hardware.</p>
        <p>Recently, I&apos;ve been exploring these areas through PCB design, while taking on new challenges that push me beyond what I already know. Outside of engineering, I spend a lot of my time at the gym and playing sports.</p>
      </div>
    </section>
  );
}

const specimens = [
  {
    title: bmsTitle,
    href: bmsPath,
    image: bmsCover,
    context: 'UBC Formula Electric',
    description: bmsCaseStudy.hook,
  },
  {
    title: espTitle,
    href: espPath,
    image: projectImages.model,
    context: 'Personal project',
    description: espCaseStudy.hook,
  },
];

function ProjectCard({ specimen, index, animate }: { specimen: (typeof specimens)[number]; index: number; animate: boolean }) {
  const reveal = useReveal();
  return (
    <div ref={animate ? reveal.ref : undefined} className={`specimen-entry ${animate ? reveal.className : ''}`} style={animate ? { transitionDelay: `${index * 70}ms` } : undefined}>
      <Link href={specimen.href} className="specimen-card">
        <div className="specimen-image">
          <img src={specimen.image.src} alt={specimen.image.alt} loading="lazy" />
        </div>
        <div className="specimen-card-copy">
          <p className="specimen-tag">{specimen.context}</p>
          <h3>{specimen.title}</h3>
          <p>{specimen.description}</p>
          <span className="specimen-link">View project <ArrowUpRight size={15} aria-hidden="true" /></span>
        </div>
      </Link>
    </div>
  );
}

function HomeProjects({ indexPage = false }: { indexPage?: boolean }) {
  const Heading = indexPage ? 'h1' : 'h2';
  return (
    <section id="projects" className={`herbarium-wrap herbarium-section herbarium-work${indexPage ? ' project-index' : ''}`}>
      {indexPage && <BotanicalFoil composition="projects" />}
      <div className="herbarium-section-head">
        <Heading className="herbarium-heading">{indexPage ? 'Projects' : 'Selected work'}</Heading>
      </div>
      <div className="specimen-grid">{specimens.map((specimen, index) => <ProjectCard key={specimen.href} specimen={specimen} index={index} animate={!indexPage} />)}</div>
    </section>
  );
}

function Esp32Project({ onOpen }: { onOpen: OpenProjectImage }) {
  const sectionClass = 'border-t border-[var(--hairline)] py-12 sm:py-16';
  const headingClass = 'text-3xl font-bold tracking-tight sm:text-4xl';
  const bodyClass = 'text-xl leading-relaxed text-[var(--folio-copy)] sm:text-[1.375rem]';

  function renderFigure(image: ProjectImage, className = 'aspect-[2/1]') {
    return (
      <figure className="min-w-0">
        <ImageButton image={{ ...image, showOriginalLink: true }} onOpen={onOpen} className={className} />
        <figcaption className="mt-3 text-lg leading-snug text-[var(--folio-muted)] sm:text-xl">{image.label}</figcaption>
      </figure>
    );
  }

  return (
    <article className="herbarium-wrap project-document">
      <Link href="/projects" className="project-back-link mb-5 inline-flex min-h-11 items-center gap-2.5">
        <ArrowLeft size={17} strokeWidth={1.6} className="shrink-0" aria-hidden="true" />
        <span>All projects</span>
      </Link>
      <header className="pb-12 pt-12 sm:pb-16 sm:pt-20">
        <h1 className="mt-6 max-w-5xl text-5xl font-bold leading-[0.95] tracking-[-0.07em] sm:text-7xl">{espTitle}</h1>
        <CaseStudySummary {...espCaseStudy} />
        <dl className="mt-8">
          <dt className="font-mono text-sm uppercase text-[var(--folio-muted)]">Duration</dt>
          <dd className="mt-1 font-semibold">June 2026 – August 2026</dd>
        </dl>
      </header>

      <section className={sectionClass}>
        <h2 className={headingClass}>Project Overview</h2>
        <p className={`mt-5 max-w-3xl ${bodyClass}`}>
          I built this custom ESP32-S3 development board to teach myself Altium Designer. I practiced schematic design and PCB layout, then tested the fabricated board with a 1.3-inch LCD.
        </p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {renderFigure(projectImages.model)}
          {renderFigure(projectImages.layout)}
        </div>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>Summary</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            { title: 'Hardware', items: ['ESP32-S3-MINI module', 'USB-C input and USB-to-UART communication', '5 V to 3.3 V regulation'] },
            { title: 'Board Interfaces', items: ['Boot and reset controls', 'Status LEDs and debug header', '1.3-inch LCD interface'] },
            { title: 'Project Work', items: ['Schematic design in Altium Designer', 'PCB placement, routing, and 3D review', 'Hardware bring-up with the LCD'] },
          ].map(({ title, items }) => (
            <section key={title} className="project-notes p-5">
              <h3 className="text-xl font-bold sm:text-2xl">{title}</h3>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-lg leading-relaxed text-[var(--folio-copy)] sm:text-xl">
                {items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </section>
          ))}
        </div>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>Design and Bring-Up</h2>
        <div className="mt-6 divide-y divide-[var(--hairline)]">
          <section className="py-6">
            <h3 className="text-2xl font-bold tracking-tight sm:text-[1.7rem]">Schematic Design</h3>
            <p className={`mt-3 max-w-3xl ${bodyClass}`}>
              The schematic brings together USB-C power, USB-to-UART communication, 5 V to 3.3 V regulation, boot and reset controls, status LEDs, an LCD interface, and debug access.
            </p>
          </section>
          <section className="py-6">
            <h3 className="text-2xl font-bold tracking-tight sm:text-[1.7rem]">PCB Layout</h3>
            <p className={`mt-3 max-w-3xl ${bodyClass}`}>
              Component placement and routing accounted for power delivery, grounding, signal paths, connector accessibility, and the ESP32 antenna keep-out area. I used the 3D model to check clearances, component orientation, connectors, and silkscreen before fabrication.
            </p>
          </section>
          <section className="grid gap-6 py-6 md:grid-cols-2 md:gap-10">
            <div>
              <h3 className="text-2xl font-bold tracking-tight sm:text-[1.7rem]">Hardware Bring-Up</h3>
              <p className={`mt-3 ${bodyClass}`}>
                After fabrication and assembly, I powered the board and connected a 1.3-inch LCD. Getting the display running provided an end-to-end check of the PCB connections, hardware interface, and firmware running on the ESP32-S3.
              </p>
            </div>
            {renderFigure(projectImages.hardware, 'h-72 sm:h-96')}
          </section>
        </div>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>Schematic Overview</h2>
        <div className="mt-6">
          {renderFigure(projectImages.schematic)}
        </div>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>Takeaways</h2>
        <p className={`mt-4 max-w-3xl ${bodyClass}`}>
          This project gave me my first experience taking a PCB from the initial schematic to a working physical board.
        </p>
      </section>
    </article>
  );
}

function Contact() {
  return (
    <section id="contact" className="portfolio-contact">
      <BotanicalFoil composition="contact" />
      <div className="herbarium-wrap py-24 sm:py-32">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-end lg:gap-24">
          <div>
            <span className="font-semibold uppercase tracking-[0.14em] text-[var(--folio-muted)]">Contact</span>
            <p className="mt-4 max-w-sm text-xl leading-relaxed text-[var(--folio-copy)] sm:text-2xl">I’m always open to connecting, collaborating, and exploring new opportunities.</p>
          </div>
          <div>
             <h2 className="max-w-3xl text-5xl font-bold leading-[0.9] tracking-[-0.075em] text-[var(--ink)] sm:text-7xl">Let&apos;s build<br /><span className="text-[var(--foil)]">something</span></h2>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <a href="mailto:markust0112@gmail.com" className="group inline-flex items-center justify-between gap-4 rounded-full bg-[var(--sage)] px-5 py-4 text-base font-semibold leading-normal sm:text-lg text-[var(--paper)] transition-transform hover:-translate-y-1 sm:justify-start" data-testid="link-contact-email">
                <span className="flex min-w-0 items-center gap-2 sm:gap-3"><Mail size={16} strokeWidth={1.5} className="shrink-0" aria-hidden="true" /><span className="min-w-0 break-all lining-nums">markust0112@gmail.com</span></span>
                <ArrowUpRight size={17} strokeWidth={1.5} className="shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <a href="https://www.linkedin.com/in/markus-tai/" target="_blank" rel="noreferrer" className="group inline-flex items-center justify-between gap-4 rounded-full border border-[var(--hairline)] px-5 py-4 text-base font-semibold leading-normal sm:text-lg text-[var(--ink)] transition-colors hover:border-[var(--foil)] sm:justify-start" data-testid="link-contact-linkedin">
                LinkedIn <ExternalLink size={16} strokeWidth={1.5} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <a href="https://github.com/Markus-Tai" target="_blank" rel="noreferrer" className="group inline-flex items-center justify-between gap-4 rounded-full border border-[var(--hairline)] px-5 py-4 text-base font-semibold leading-normal sm:text-lg text-[var(--ink)] transition-colors hover:border-[var(--foil)] sm:justify-start" data-testid="link-contact-github">
                GitHub <ExternalLink size={16} strokeWidth={1.5} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-[var(--hairline)] bg-[var(--folio-panel)]">
      <div className="mx-auto flex max-w-[1360px] flex-col gap-4 px-5 py-7 text-sm text-[var(--folio-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-16">
        <span className="font-semibold text-[var(--foil)]" data-testid="text-footer-name">Markus Tai</span>
        <a href="#top" className="inline-flex items-center gap-2 font-semibold text-[var(--foil)] hover:text-[#66a48f]" data-testid="link-back-to-top">Back to top <MoveUpRight size={14} strokeWidth={1.5} /></a>
      </div>
    </footer>
  );
}

function Home() {
  useLayoutEffect(() => {
    const anchor = window.location.hash.slice(1);
    document.getElementById(anchor)?.scrollIntoView({ behavior: 'instant' });
  }, []);
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    let active = true;
    let scroller: { destroy: () => void } | undefined;

    function syncScrolling() {
      scroller?.destroy();
      scroller = undefined;
      if (!motion.matches) return;
      void import('lenis').then(({ default: Lenis }) => {
        if (active && motion.matches && !scroller) {
          scroller = new Lenis({ autoRaf: true, anchors: true, syncTouch: false });
        }
      });
    }

    syncScrolling();
    motion.addEventListener('change', syncScrolling);
    return () => {
      active = false;
      motion.removeEventListener('change', syncScrolling);
      scroller?.destroy();
    };
  }, []);

  return (
    <div className="portfolio-shell herbarium min-h-[100dvh]">
      <Navbar />
      <main>
        <Hero />
        <HomeProjects />
        <About />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

function ProjectDetailPage({ bms = false }: { bms?: boolean }) {
  const [selection, setSelection] = useState<ImageSelection | null>(null);
  const openImage: OpenProjectImage = (image, thumbnail) => setSelection({ image, thumbnail });
  const closeImage = useCallback(() => setSelection(null), []);
  useLayoutEffect(() => {
    if (bms && window.location.hash === '#thermistor') {
      document.getElementById('thermistor')?.scrollIntoView({ behavior: 'instant' });
      return;
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [bms]);
  return (
    <div id="top" className="portfolio-shell herbarium min-h-[100dvh]">
      <Navbar />
      <main className="pt-24">
        {bms ? <BmsProject ImageButton={ImageButton} onOpen={openImage} /> : <Esp32Project onOpen={openImage} />}
      </main>
      <Footer />
      <Lightbox selection={selection} onClose={closeImage} />
    </div>
  );
}

function ProjectsPage() {
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <div id="top" className="portfolio-shell herbarium min-h-[100dvh]">
      <Navbar />
      <main className="pt-24">
        <HomeProjects indexPage />
      </main>
      <Footer />
    </div>
  );
}

function Router() {
  return (
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/projects" component={ProjectsPage} />
        <Route path={bmsPath}><ProjectDetailPage bms /></Route>
        <Route path={espPath}><ProjectDetailPage /></Route>
        <Route component={NotFound} />
      </Switch>
    </RoutedErrorBoundary>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  useEffect(() => {
    const path = (location.replace(/\/$/, '') || '/') as PagePath;
    const knownPage = Object.hasOwn(pageMetadata, path);
    const metadata = knownPage ? pageMetadata[path] : notFoundMetadata;
    document.title = metadata.title;
    for (const selector of ['meta[property="og:title"]', 'meta[name="twitter:title"]']) {
      document.querySelector(selector)?.setAttribute('content', metadata.title);
    }
    for (const selector of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) {
      document.querySelector(selector)?.setAttribute('content', metadata.description);
    }
    document.querySelector('meta[name="robots"]')?.setAttribute('content', knownPage ? 'index, follow' : 'noindex');
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    const ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');

    if (knownPage) {
      const url = siteUrl + path;
      const link = canonical ?? document.head.appendChild(document.createElement('link'));
      link.rel = 'canonical';
      link.href = url;
      const meta = ogUrl ?? document.head.appendChild(document.createElement('meta'));
      meta.setAttribute('property', 'og:url');
      meta.content = url;
    } else {
      canonical?.remove();
      ogUrl?.remove();
    }
  }, [location]);
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
