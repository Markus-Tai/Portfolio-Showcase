export const siteUrl = 'https://markus-tai.vercel.app';
export const bmsPath = '/projects/bms-cell-monitoring-modules-thermistor';
export const espPath = '/projects/esp32-s3-development-board';

export const bmsTitle = 'BMS Cell Monitoring Modules & Thermistor';
export const espTitle = 'Custom ESP32-S3 Development Board';

export const bmsCaseStudy = {
  hook: 'Revising UBC Formula Electric’s 600 V accumulator monitoring boards for higher passive-balancing current and thermistor open-wire detection.',
  specs: ['ADBMS6830B', 'isoSPI', 'Altium Designer', 'LTspice'],
  evidence: [
    ['Constraints', 'Fit the existing accumulator, connect to the BMS Core, and account for balancing resistor power dissipation.'],
    ['Key design decisions', 'External MOSFETs support a higher balancing-current target. Removing op-amps from the module’s thermistor signal path enables open-wire detection.'],
    // TODO: Add approved simulation conditions, balancing-current targets, resistor temperatures, and bench results for balancing and open-wire detection.
    ['Testing and validation', 'I used LTspice and power-dissipation calculations to evaluate the design. Hardware validation is pending.'],
    ['Results', 'Revised schematics and PCB layouts are documented. The hardware is in development.'],
  ],
};

export const espCaseStudy = {
  hook: 'Designed a four-layer ESP32-S3 board in Altium Designer and brought it up with a working 1.3-inch LCD.',
  specs: ['ESP32-S3-MINI', 'Four-layer PCB', 'USB-C', 'USB-to-UART', '5 V to 3.3 V', '1.3-inch LCD', 'Altium Designer'],
  evidence: [
    ['Constraints', 'Fit the USB-C connector, controls, and headers around the module’s antenna keep-out area.'],
    // TODO: Document an actual placement or routing alternative and explain why it was rejected.
    ['Key design decisions', 'I checked connector access, component orientation, and clearance in the 3D model before fabrication.'],
    // TODO: Add the bench setup, test firmware reference, and interfaces checked beyond the LCD bring-up.
    ['Testing and validation', 'I powered the assembled board on the bench and connected an external LCD to check the display interface.'],
    ['Results', 'The fabricated board displayed an image on the LCD during bring-up.'],
  ],
};

export const pageMetadata = {
  '/': {
    title: 'Markus Tai | Electrical Hardware & PCB Design',
    description: 'UBC Electrical Engineering student working on battery monitoring, PCB design in Altium Designer, circuit simulation in LTspice, and hardware bring-up.',
  },
  '/projects': {
    title: 'Engineering Projects | Markus Tai',
    description: 'Two hardware case studies covering UBC Formula Electric battery monitoring and a custom four-layer ESP32-S3 board brought up with an LCD.',
  },
  [bmsPath]: { title: `${bmsTitle} | Markus Tai`, description: bmsCaseStudy.hook },
  [espPath]: { title: `${espTitle} | Markus Tai`, description: espCaseStudy.hook },
};

export type PagePath = keyof typeof pageMetadata;
export const notFoundMetadata = {
  title: 'Page Not Found | Markus Tai',
  description: 'Return to the portfolio or browse Markus Tai’s engineering projects.',
};
