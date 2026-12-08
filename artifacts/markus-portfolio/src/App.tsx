import { type PointerEvent, type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronRight,
  CircuitBoard,
  ExternalLink,
  Mail, 
  Maximize2,
  Menu,
  MoveUpRight,
  X,
} from 'lucide-react';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import BmsProject, { bmsCover, bmsPath, bmsTitle, type OpenProjectImage, type ProjectImage } from '@/pages/bms-project';
import { Link, Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import schematicImage from '@assets/image-9c8f448d-ebc3-4d07-9ed9-de0a30a64cad_1787178496935.png';
import layoutImage from '@assets/image-37d06da9-ab7d-445e-8187-565c1d2f5ef8_1787178501631.png';
import modelImage from '@assets/image-1afcb48c-0b02-46d9-832c-f01ff533c470_1787178492486.png';
import hardwareImage from '@assets/image-66100a1c-b435-438e-a237-dc1894d93ecd_1787178505773.png';

const queryClient = new QueryClient();

const espPath = '/projects/esp32-s3-development-board';

const projectImages: Record<string, ProjectImage> = {
  schematic: {
    src: schematicImage,
    alt: 'Altium schematic for an ESP32-S3 development board with USB-C, USB to UART, power, buttons, LED, LCD header, and debug header circuits.',
    label: 'Altium schematic',
  },
  layout: {
    src: layoutImage,
    alt: 'Altium PCB layout showing routed red and blue traces, component footprints, board outline, and ESP32-S3 module placement.',
    label: 'PCB routing',
  },
  model: {
    src: modelImage,
    alt: 'Altium 3D render of the green custom ESP32-S3 board with USB-C, buttons, headers, antenna module, and labeled components.',
    label: '3D board model',
  },
  hardware: {
    src: hardwareImage,
    alt: 'Manufactured custom ESP32-S3 development board connected to a 1.3 inch LCD, displaying an image during hardware bring-up.',
    label: 'Hardware bring-up',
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
      className={`image-frame group relative block w-full cursor-zoom-in overflow-hidden rounded-[1.4rem] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#66a48f] focus-visible:ring-offset-4 focus-visible:ring-offset-[#f6f3eb] ${className}`}
      onClick={() => {
        if (thumbnail.current) onOpen(image, thumbnail.current);
      }}
      data-testid={`button-expand-${image.label.toLowerCase().replaceAll(' ', '-')}`}
      aria-label={`Expand ${image.label}`}
    >
      <img ref={thumbnail} src={image.src} alt={image.alt} className="block h-full w-full object-contain" loading="lazy" />
      <span className="pointer-events-none absolute inset-x-4 bottom-4 flex items-center justify-between rounded-full border border-white/30 bg-[#173c39]/75 px-4 py-2 text-[11px] text-[#f6f3eb] opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
        <span className="font-mono uppercase tracking-[0.12em]">{image.label}</span>
        <Maximize2 size={14} strokeWidth={1.5} />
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
      if (event.key === 'Escape') closeViewer();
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#102e2b]/90 p-4 backdrop-blur-xl sm:p-10"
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
        className="absolute right-5 top-5 z-10 rounded-full border border-[#dce9df]/30 bg-[#173c39]/80 p-3 text-[#f6f3eb] transition-colors hover:bg-[#66a48f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dce9df]"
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
          className="h-auto max-h-[82vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
        />
        <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#dce9df]/75">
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
      <nav className="mx-auto flex max-w-[1360px] items-center justify-between rounded-full border border-[#b9c5b9]/60 bg-[#f6f3eb]/80 px-4 py-3 shadow-[0_8px_28px_rgba(31,58,54,0.06)] backdrop-blur-xl sm:px-5" aria-label="Primary navigation">
        <a href="/" onClick={handleNav} className="flex items-center gap-2.5" data-testid="link-home">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-[#20534e] text-[#f6f3eb]">
            <CircuitBoard size={14} strokeWidth={1.5} />
          </span>
          <span className="text-sm font-semibold tracking-[-0.03em] text-[#173c39]">Markus Tai</span>
        </a>
        <div className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <a key={link.href} href={link.href} className="text-sm font-semibold text-[#355c55] transition-colors hover:text-[#173c39]" data-testid={`link-nav-${link.label.toLowerCase()}`}>
              {link.label}
            </a>
          ))}
          <a href="mailto:markust0112@gmail.com" className="inline-flex items-center gap-2 rounded-full bg-[#20534e] px-4 py-2 text-sm font-semibold text-[#f6f3eb] transition-transform hover:-translate-y-0.5" data-testid="link-nav-email">
            Say hello <ArrowUpRight size={14} strokeWidth={1.7} />
          </a>
        </div>
        <button
          type="button"
          className="grid h-9 w-9 place-items-center rounded-full border border-[#b9c5b9] text-[#20534e] md:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          data-testid="button-mobile-menu"
        >
          {open ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
        </button>
      </nav>
      {open && (
        <div className="mx-auto mt-2 max-w-[1360px] rounded-3xl border border-[#b9c5b9]/60 bg-[#f6f3eb]/95 p-3 shadow-lg backdrop-blur-xl md:hidden">
          {links.map((link) => (
            <a key={link.href} href={link.href} onClick={handleNav} className="block rounded-2xl px-4 py-3 text-sm font-semibold text-[#20534e] hover:bg-[#e8eee7]" data-testid={`link-mobile-${link.label.toLowerCase()}`}>
              {link.label}
            </a>
          ))}
          <a href="mailto:markust0112@gmail.com" onClick={handleNav} className="mt-1 flex items-center justify-between rounded-2xl bg-[#20534e] px-4 py-3 text-sm font-semibold text-[#f6f3eb]" data-testid="link-mobile-email">
            Say hello <ArrowUpRight size={16} strokeWidth={1.5} />
          </a>
        </div>
      )}
    </header>
  );
}

function Hero() {
  const intro = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = intro.current;
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    if (!root || !motion.matches || window.location.hash) return;

    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(root.children, { opacity: 0.65, y: 12, duration: 0.45, stagger: 0.07, ease: 'power2.out', clearProps: 'opacity,transform' });
    });

    return () => media.revert();
  }, []);
  return (
    <section id="top" className="relative mx-auto flex min-h-[100svh] max-w-[1360px] flex-col justify-center px-5 pb-16 pt-28 sm:px-8 sm:pb-20 lg:min-h-[760px] lg:justify-end lg:px-16 lg:pb-24">
      <div className="hero-grid pointer-events-none absolute inset-0 -z-0 opacity-70" />
      <div className="relative z-10">
        <div ref={intro}>
          <div className="mb-8 flex items-center gap-3 text-[#668079]">
            <span className="h-px w-9 bg-[#66a48f]" />
            <span className="eyebrow">Electrical engineering</span>
          </div>
          <h1 className="max-w-4xl text-[clamp(3.9rem,11vw,9.2rem)] font-extrabold leading-[0.86] tracking-[-0.085em] text-[#173c39]">
            Hey, I&apos;m
            <br />
            <span className="text-[#66a48f]">Markus.</span>
          </h1>
          <p className="mt-9 max-w-md text-lg leading-8 text-[#355c55] sm:text-xl">
            I&apos;m a second-year Electrical Engineering student at UBC interested in hardware and PCB design.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a href="/projects" className="group inline-flex items-center gap-3 rounded-full bg-[#20534e] px-5 py-3.5 text-sm font-semibold text-[#f6f3eb] transition-transform hover:-translate-y-1" data-testid="link-hero-project">
              View my work <ArrowDownRight size={17} strokeWidth={1.5} className="transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </a>
            <a href="#about" className="inline-flex items-center gap-2 px-2 py-3.5 text-sm font-semibold text-[#20534e] hover:text-[#66a48f]" data-testid="link-hero-about">
              About me <ChevronRight size={16} strokeWidth={1.5} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function About() {
  const reveal = useReveal();

  return (
    <section
      id="about"
      className="mx-auto max-w-[1360px] px-5 py-24 sm:px-8 lg:px-16 lg:py-32"
    >
      <div ref={reveal.ref} className={reveal.className}>

        <h2 className="mt-5 text-4xl font-medium tracking-[-0.04em] text-[#173c39] sm:text-5xl">
          A little about me.
        </h2>

        <div className="mt-8 max-w-2xl space-y-5 text-[17px] leading-8 text-[#355c55] sm:text-[18px]">
          <p className="about-paragraph">
            <span className="cursor-text">
              I&apos;m a second-year Electrical Engineering student at UBC interested in electronics and PCB design.
              I enjoy learning through hands-on projects and turning ideas into working hardware.
            </span>
          </p>
          <div className="my-5 h-px w-16 bg-[#9fb5ad]" />
          <p className="about-paragraph">
            <span className="cursor-text">
              Recently, I&apos;ve been exploring these areas through PCB design, while taking on new challenges that
              push me beyond what I already know. Outside of engineering, I spend a lot of my time at the gym
              and playing sports.
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}

function HomeProjects() {
  const reveal = useReveal();
  return (
    <section id="projects" className="border-t border-[#c5d5c8] bg-gradient-to-br from-[#edf1e9] via-[#e5ece3] to-[#dce9df]">
      <div ref={reveal.ref} className={`${reveal.className} mx-auto grid max-w-[1360px] gap-8 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-20 lg:px-16 lg:py-24`}>
        <div>
          <span className="eyebrow text-[#4b6961]">Projects</span>
          <h2 className="mt-5 max-w-sm text-5xl font-bold leading-[0.92] tracking-[-0.07em] text-[#173c39] sm:text-6xl">Selected work.</h2>
          <p className="mt-6 text-[18px] leading-8 text-[#355c55] sm:text-xl">
            Cell monitoring and temperature sensing hardware for UBC Formula Electric’s 600 V accumulator.
          </p>
          <Link href="/projects" className="mt-6 inline-flex rounded-full bg-[#20534e] px-5 py-3.5 text-base font-semibold text-[#f6f3eb] motion-safe:transition-transform motion-safe:hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-[#66a48f] focus-visible:ring-offset-2" data-testid="link-home-projects">
            All projects
          </Link>
        </div>
        <div className="max-w-2xl">
          <ProjectCard title={bmsTitle} image={bmsCover} href={bmsPath} wideImage featured />
        </div>
      </div>
    </section>
  );
}

function moveSpotlight(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse') return;
  const link = event.currentTarget;
  const bounds = link.getBoundingClientRect();
  link.style.setProperty('--spotlight-x', `${event.clientX - bounds.left}px`);
  link.style.setProperty('--spotlight-y', `${event.clientY - bounds.top}px`);
}

function ProjectCard({ title, image, href, wideImage = false, featured = false }: {
  title: string;
  image: ProjectImage;
  href: string;
  wideImage?: boolean;
  featured?: boolean;
}) {
  const Heading = featured ? 'h3' : 'h2';
  return (
    <Link
      href={href}
      className="project-card-spotlight group block rounded-[1.4rem] border border-[#b9c5b9] bg-[#f6f3eb] p-6 transition-colors hover:border-[#66a48f] focus-visible:ring-2 focus-visible:ring-[#66a48f] sm:p-8"
      onPointerMove={moveSpotlight}
    >
      {featured && <span className="eyebrow mb-4 block text-[#4b6961]">Selected build</span>}
      <div className={`overflow-hidden rounded-xl bg-[#e5ece3] ${wideImage ? 'aspect-[3/1]' : 'aspect-[2/1]'}`}>
        <img
          src={image.src}
          alt={image.alt}
          className={`h-full w-full ${wideImage ? 'object-cover object-[center_73%]' : 'object-contain'}`}
          loading="lazy"
        />
      </div>
      <Heading className="mt-5 flex items-start justify-between gap-4 text-2xl font-bold tracking-tight text-[#173c39]">
        {title}
        <span className="project-arrow-hover shrink-0 text-[#20534e]" aria-hidden="true">
          <ArrowUpRight size={20} />
        </span>
      </Heading>
    </Link>
  );
}

function Esp32Project({ onOpen }: { onOpen: OpenProjectImage }) {
  const sectionClass = 'border-t border-[#c5d5c8] py-12 sm:py-16';
  const headingClass = 'text-3xl font-bold tracking-tight sm:text-4xl';
  const bodyClass = 'text-base leading-7 text-[#355c55]';

  function renderFigure(image: ProjectImage, className = 'aspect-[2/1]') {
    return (
      <figure className="min-w-0">
        <ImageButton image={{ ...image, showOriginalLink: true }} onOpen={onOpen} className={className} />
        <figcaption className="mt-3 text-sm text-[#4b6961]">{image.label}</figcaption>
      </figure>
    );
  }

  return (
    <article className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-16">
      <header className="pb-12 pt-12 sm:pb-16 sm:pt-20">
        <Link href="/projects" className="text-sm font-semibold text-[#20534e] underline underline-offset-4">All projects</Link>
        <h1 className="mt-6 max-w-5xl text-5xl font-bold leading-[0.95] tracking-[-0.07em] sm:text-7xl">Custom ESP32-S3 Development Board</h1>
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
            <section key={title} className="rounded-[1.4rem] border border-[#c5d5c8] bg-[#e5ece3] p-5">
              <h3 className="text-lg font-semibold">{title}</h3>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-6 text-[#355c55]">
                {items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </section>
          ))}
        </div>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>Design and Bring-Up</h2>
        <div className="mt-6 divide-y divide-[#c5d5c8]">
          <section className="py-6">
            <h3 className="text-xl font-semibold tracking-tight">Schematic Design</h3>
            <p className={`mt-3 max-w-3xl ${bodyClass}`}>
              The schematic brings together USB-C power, USB-to-UART communication, 5 V to 3.3 V regulation, boot and reset controls, status LEDs, an LCD interface, and debug access.
            </p>
          </section>
          <section className="py-6">
            <h3 className="text-xl font-semibold tracking-tight">PCB Layout</h3>
            <p className={`mt-3 max-w-3xl ${bodyClass}`}>
              Component placement and routing accounted for power delivery, grounding, signal paths, connector accessibility, and the ESP32 antenna keep-out area. I used the 3D model to check clearances, component orientation, connectors, and silkscreen before fabrication.
            </p>
          </section>
          <section className="grid gap-6 py-6 md:grid-cols-2 md:gap-10">
            <div>
              <h3 className="text-xl font-semibold tracking-tight">Hardware Bring-Up</h3>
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
  const reveal = useReveal();
  return (
    <section id="contact" className="bg-[#e5ece3]">
      <div ref={reveal.ref} className={`${reveal.className} mx-auto max-w-[1360px] px-5 py-28 sm:px-8 sm:py-36 lg:px-16 lg:py-44`}>
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-end lg:gap-24">
          <div>
            <span className="eyebrow text-[#668079]">Contact</span>
            <p className="mt-5 max-w-xs text-lg leading-8 text-[#4b6961]">I’m always open to connecting, collaborating, and exploring new opportunities.</p>
          </div>
          <div>
             <h2 className="max-w-3xl text-5xl font-bold leading-[0.9] tracking-[-0.075em] text-[#173c39] sm:text-7xl">Let&apos;s build<br /><span className="text-[#66a48f]">something.</span></h2>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <a href="mailto:markust0112@gmail.com" className="group inline-flex items-center justify-between gap-8 rounded-full bg-[#20534e] px-5 py-4 text-sm font-semibold text-[#f6f3eb] transition-transform hover:-translate-y-1 sm:justify-start" data-testid="link-contact-email">
                <span className="flex items-center gap-3"><Mail size={16} strokeWidth={1.5} /> markust0112@gmail.com</span>
                <ArrowUpRight size={17} strokeWidth={1.5} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <a href="https://www.linkedin.com/in/markus-tai/" target="_blank" rel="noreferrer" className="group inline-flex items-center justify-between gap-8 rounded-full border border-[#a8bcb0] px-5 py-4 text-sm font-semibold text-[#20534e] transition-colors hover:border-[#20534e] sm:justify-start" data-testid="link-contact-linkedin">
                LinkedIn <ExternalLink size={16} strokeWidth={1.5} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <a href="https://github.com/Markus-Tai" target="_blank" rel="noreferrer" className="group inline-flex items-center justify-between gap-8 rounded-full border border-[#a8bcb0] px-5 py-4 text-sm font-semibold text-[#20534e] transition-colors hover:border-[#20534e] sm:justify-start" data-testid="link-contact-github">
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
    <footer className="border-t border-[#d4dbd1] bg-[#f6f3eb]">
      <div className="mx-auto flex max-w-[1360px] flex-col gap-4 px-5 py-7 text-sm text-[#4b6961] sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-16">
        <span className="font-semibold text-[#20534e]" data-testid="text-footer-name">Markus Tai</span>
        <a href="#top" className="inline-flex items-center gap-2 font-semibold text-[#20534e] hover:text-[#66a48f]" data-testid="link-back-to-top">Back to top <MoveUpRight size={14} strokeWidth={1.5} /></a>
      </div>
    </footer>
  );
}

function Home() {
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
    <div className="portfolio-shell min-h-[100dvh] text-[#173c39]">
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
  return (
    <div className="portfolio-shell min-h-[100dvh] text-[#173c39]">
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
  return (
    <div className="portfolio-shell min-h-[100dvh] text-[#173c39]">
      <Navbar />
      <main className="mx-auto min-h-[75vh] max-w-[1360px] px-5 pb-20 pt-36 sm:px-8 lg:px-16">
        <h1 className="text-5xl font-bold tracking-[-0.07em] sm:text-7xl">Projects</h1>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <ProjectCard title={bmsTitle} image={bmsCover} href={bmsPath} wideImage />
          <ProjectCard title="Custom ESP32-S3 Development Board" image={projectImages.model} href={espPath} />
        </div>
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
