import { CircuitBoard } from 'lucide-react';
import { Link } from 'wouter';
import type { ComponentType } from 'react';
import adbmsSchematic from '@assets/ADBMS.png';
import moduleBalancing from '@assets/Modules Balancing.png';
import moduleMux from '@assets/Modules Mux.png';
import moduleTopLevel from '@assets/Modules top level.png';
import moduleRender from '@assets/Module.png';
import moduleRouting from '@assets/ModulesLayout.png';
import thermistorRender from '@assets/ThermistorBoard.png';
import thermistorRouting from '@assets/Thermistor Layout.png';

export const bmsTitle = 'BMS Cell Monitoring Modules & Thermistor';
export const bmsPath = '/projects/bms-cell-monitoring-modules-thermistor';

export type ProjectImage = { src: string; alt: string; label: string; showOriginalLink?: boolean };
export type OpenProjectImage = (image: ProjectImage, thumbnail: HTMLImageElement) => void;
export const bmsCover: ProjectImage = {
  src: moduleRender,
  alt: '3D render of the UBC Formula Electric cell monitoring module',
  label: 'Cell monitoring module 3D PCB render',
};
type Figure = { file: string; caption: string };
type Topic = { title: string; text: string; figure?: Figure };

// Add team-approved PNG exports in src/assets/bms using the filenames below.
const images = import.meta.glob<string>('../assets/bms/*.png', {
  eager: true,
  import: 'default',
  query: '?url',
});
const suppliedImages: Record<string, string> = {
  'module-render': moduleRender,
  'module-layout': moduleRouting,
  'module-top-level': moduleTopLevel,
  'thermistor-render': thermistorRender,
  'thermistor-layout': thermistorRouting,
  'cell-voltage-monitoring': adbmsSchematic,
  'cell-balancing': moduleBalancing,
  'thermistor-mux': moduleMux,
};

const moduleLayout = { file: 'module-layout', caption: 'Cell monitoring module PCB routing and component placement' };
const thermistorLayout = { file: 'thermistor-layout', caption: 'Thermistor PCB routing and board outline' };
const gallery = [
  { file: 'module-render', caption: 'Cell monitoring module 3D PCB render' },
  moduleLayout,
  { file: 'thermistor-render', caption: 'Thermistor 3D PCB render' },
  thermistorLayout,
];

const summary = [
  {
    title: 'Hardware Specifications',
    items: ['600 V accumulator', 'ADBMS6830B battery monitoring IC', 'Passive cell balancing', 'isoSPI communication', 'Thermistor multiplexers', 'Temperature sensing'],
  },
  {
    title: 'Key Design Changes',
    items: ['External MOSFET cell-balancing circuitry', 'Increased balancing current target', 'Removal of emeter signals', 'Revised thermistor multiplexing to enable open-wire detection', 'isoSPI filtering revisions', 'Connector and PCB layout updates'],
  },
  {
    title: 'My Contributions',
    items: ['Schematic design and revisions', 'PCB layout', 'LTspice circuit simulation', 'Component evaluation and selection', 'Power dissipation and thermal calculations', 'Electrical and mechanical design considerations'],
  },
];

const moduleTopics: Topic[] = [
  {
    title: 'Cell Voltage Monitoring',
    text: 'Each module uses an ADBMS6830B to measure individual cell voltages. The revision retains the monitoring IC while updating the surrounding circuitry.',
    figure: { file: 'cell-voltage-monitoring', caption: 'ADBMS6830B cell voltage monitoring schematic' },
  },
  {
    title: 'External MOSFET Cell Balancing',
    text: 'The previous design used the ADBMS6830B’s internal MOSFETs for passive balancing. This revision uses external MOSFETs to support a higher balancing current target.',
    figure: { file: 'cell-balancing', caption: 'External MOSFET passive cell balancing schematic' },
  },
  {
    title: 'Balancing Resistor Selection and Thermal Considerations',
    text: 'I evaluated balancing resistors using the current target and estimated power dissipation. The thermal calculations inform component selection and PCB layout.',
  },
  {
    title: 'Thermistor Multiplexing and Open-Wire Detection',
    text: 'The module board uses PI5A3257 multiplexers to select thermistor signals for readout. We removed the op-amps from the thermistor signal path to enable open-wire detection on the thermistor inputs.',
    figure: { file: 'thermistor-mux', caption: 'PI5A3257 thermistor multiplexing schematic on the cell monitoring module' },
  },
  {
    title: 'isoSPI Communication',
    text: 'The modules form an isoSPI daisy chain that interfaces with the BMS Core board. This revision updates the filtering on the communication path.',
  },
  {
    title: 'PCB Layout and Integration',
    text: 'I revised component placement and routing in Altium Designer to accommodate the updated circuitry and account for the board’s electrical and mechanical constraints.',
    figure: moduleLayout,
  },
];

const thermistorTopics: Topic[] = [
  {
    title: 'Battery Temperature Sensing',
    text: 'Thermistors measure temperature at locations throughout the accumulator for the BMS.',
  },
  {
    title: 'Removal of Emeter Signals',
    text: 'The previous architecture included thermistor boards with and without emeter connections. The current revision removes emeter signals from the thermistor interface.',
  },
  {
    title: 'Connector Selection',
    text: 'Connector evaluation considers the revised sensing interface and mechanical fit within the accumulator. The final connector configuration is pending.',
  },
  {
    title: 'PCB Layout and Mechanical Integration',
    text: 'The thermistor PCB layout accounts for sensing locations, connector access, and fit within the accumulator.',
    figure: thermistorLayout,
  },
];

const sectionClass = 'border-t border-[var(--hairline)] py-12 sm:py-16';
const headingClass = 'text-3xl font-bold tracking-tight sm:text-4xl';
const bodyClass = 'text-lg leading-relaxed text-[var(--folio-copy)] sm:text-xl';

export default function BmsProject({ ImageButton, onOpen }: {
  ImageButton: ComponentType<{ image: ProjectImage; onOpen: OpenProjectImage; className?: string }>;
  onOpen: OpenProjectImage;
}) {
  function renderFigure({ file, caption }: Figure, fullWidth = false) {
    const src = suppliedImages[file] ?? images[`../assets/bms/${file}.png`];
    return (
      <figure key={file} className="min-w-0">
        {src ? (
          <ImageButton image={{ src, label: caption, alt: caption, showOriginalLink: true }} onOpen={onOpen} className={fullWidth ? 'h-72 sm:h-[30rem]' : 'h-56 sm:h-72'} />
        ) : (
          <div className={`grid place-content-center justify-items-center gap-3 rounded-[1.4rem] border border-dashed border-[var(--hairline)] bg-[var(--folio-panel)] p-6 text-center text-sm text-[var(--folio-copy)] ${fullWidth ? 'min-h-56 sm:min-h-80' : 'min-h-40 sm:min-h-52'}`}>
            <CircuitBoard size={26} aria-hidden="true" />
            <span>Image placeholder</span>
          </div>
        )}
        <figcaption className="mt-3 text-base leading-snug text-[var(--folio-muted)] sm:text-lg">{caption}</figcaption>
      </figure>
    );
  }

  return (
    <article className="herbarium-wrap project-document">
      <header className="pb-12 pt-12 sm:pb-16 sm:pt-20">
        <Link href="/projects" className="text-sm font-semibold text-[var(--foil)] underline underline-offset-4">All projects</Link>
        <h1 className="mt-6 max-w-5xl text-5xl font-bold leading-[0.95] tracking-[-0.07em] sm:text-7xl">{bmsTitle}</h1>
        <dl className="mt-8 grid max-w-3xl grid-cols-2 gap-x-5 gap-y-4 md:grid-cols-3">
          {[
            ['Organization', 'UBC Formula Electric'],
            ['Duration', 'September 2026 – Present'],
            ['Status', 'In Development'],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="font-mono text-sm uppercase text-[var(--folio-muted)]">{label}</dt>
              <dd className="mt-1 font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <section className={sectionClass}>
        <h2 className={headingClass}>Project Overview</h2>
        <div className={`mt-5 max-w-3xl space-y-3 ${bodyClass}`}>
          <p>The cell monitoring modules and thermistor PCBs are part of UBC Formula Electric’s custom battery management system for its 600 V accumulator. This project revises the previous generation of both boards.</p>
          <p>The modules use ADBMS6830B battery monitoring ICs for individual cell voltage monitoring and passive cell balancing. They are daisy-chained over isoSPI and interface with the BMS Core board. Thermistors provide temperature sensing throughout the accumulator.</p>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2">{gallery.map((figure) => renderFigure(figure))}</div>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>Summary</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {summary.map(({ title, items }) => (
            <section key={title} className="project-notes p-5">
              <h3 className="text-xl font-bold sm:text-2xl">{title}</h3>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-base leading-relaxed text-[var(--folio-copy)] sm:text-lg">
                {items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </section>
          ))}
        </div>
      </section>

      {[
        { title: 'Module Boards', topics: moduleTopics },
        { title: 'Thermistor', topics: thermistorTopics },
      ].map(({ title, topics }) => (
        <section key={title} id={title === 'Thermistor' ? 'thermistor' : undefined} className={`scroll-mt-24 ${sectionClass}`}>
          <h2 className={headingClass}>{title}</h2>
          <div className="mt-6 divide-y divide-[var(--hairline)]">
            {topics.map((topic) => (
              <section key={topic.title} className="grid gap-4 py-6 md:grid-cols-2 md:gap-10">
                <div>
                  <h3 className="text-2xl font-bold tracking-tight sm:text-[1.7rem]">{topic.title}</h3>
                  <p className={`mt-3 ${bodyClass}`}>{topic.text}</p>
                </div>
                {topic.figure && renderFigure(topic.figure)}
              </section>
            ))}
          </div>
        </section>
      ))}

      <section className={sectionClass}>
        <h2 className={headingClass}>Top-Level Schematic Overview</h2>
        <div className="mt-6">
          {renderFigure({ file: 'module-top-level', caption: 'Cell monitoring module top-level schematic' }, true)}
        </div>
      </section>

    </article>
  );
}
