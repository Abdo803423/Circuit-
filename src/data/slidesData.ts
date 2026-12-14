export interface SlideMeta {
  id: number;
  title: string;
  navSection: 'Overview' | 'Theory' | 'Hardware' | 'Results';
  layoutTag: string;
}

export const SLIDE_LIST: SlideMeta[] = [
  { id: 1, title: 'Cover — Digital Power Factor Meter', navSection: 'Overview', layoutTag: 'Hero Sphere & Prototype' },
  { id: 2, title: 'Project Idea & Objectives', navSection: 'Overview', layoutTag: 'Two-Column Briefing' },
  { id: 3, title: 'Theoretical Background (Circuits II)', navSection: 'Theory', layoutTag: '2×2 Formula Matrix' },
  { id: 4, title: 'Components & Their Function (Top View)', navSection: 'Hardware', layoutTag: '7-Point Annotated Callout' },
  { id: 5, title: 'System Block Diagram & Working Principle', navSection: 'Hardware', layoutTag: 'Signal Flow Architecture' },
  { id: 6, title: 'Voltage Measurement Stage', navSection: 'Hardware', layoutTag: 'Proteus Conditioning Network' },
  { id: 7, title: 'Complete Schematic & Current Measurement', navSection: 'Hardware', layoutTag: 'Full Proteus Simulation' },
  { id: 8, title: 'How the Prototype Was Assembled', navSection: 'Hardware', layoutTag: '6-Stage Build Sequence' },
  { id: 9, title: 'Software Algorithm & Operating Procedure', navSection: 'Results', layoutTag: 'Firmware Math & Safety' },
  { id: 10, title: 'Demonstration, Results & Conclusion', navSection: 'Results', layoutTag: 'Live LCD Check & Summary' },
];

export const PROJECT_IMAGES = {
  prototypeFront: '/assets/slides/prototype-front.png',
  prototypeTopClean: '/assets/slides/prototype-top-clean.png',
  componentsAnnotated: '/assets/slides/components-top-annotated.png',
  voltageCircuit: '/assets/slides/voltage-circuit-proteus.png',
  completeSchematic: '/assets/slides/complete-schematic-proteus.png',
  prototypeDemoLcd: '/assets/slides/prototype-demo-lcd.png',
} as const;

export const TEAM_MEMBERS = [
  'Ammar Yasser Mohamed',
  'Moamen Mohamed',
  'Adham Mohamed',
  'Abdelrahman Adel',
  'Omar Fathy',
];

export const SLIDE_CONTENT = {
  slide1: {
    titleLine1: 'DIGITAL POWER',
    titleLine2: 'FACTOR METER',
    course: 'Circuits II (Electrical Circuits) - Course Project',
    subtitle: 'Measuring voltage, current, real power and power factor with Arduino',
    teamHeading: 'PROJECT TEAM',
    team: TEAM_MEMBERS,
    imageCaption: 'Working prototype: the LCD shows V, I, P and PF',
  },
  slide2: {
    title: 'PROJECT IDEA & OBJECTIVES',
    whatIsTitle: 'WHAT IS THE PROJECT?',
    whatIsText:
      'In AC circuits, the voltage and current are not always in phase, so the power a load draws is not simply V × I. The Digital Power Factor Meter measures the AC voltage and the load current at the same time, samples both waveforms with an Arduino Uno, and calculates the RMS values, the real power and the power factor. The results are shown live on a 16x2 LCD. The project turns the Circuits II theory of AC power (RMS, real/apparent power, power factor) into a working measuring device.',
    objectivesTitle: 'OBJECTIVES',
    objectives: [
      'Step down and sense the AC voltage and current safely',
      'Condition both signals for the Arduino 0-5 V analog inputs',
      'Compute the RMS values, P, S and PF in software',
      'Display V, I, P and PF on the LCD in real time',
    ],
    linkTitle: 'LINK TO CIRCUITS II',
    linkItems: [
      'Sinusoidal steady state & phasors',
      'RMS (effective) values',
      'Average, reactive & apparent power',
      'Power triangle and power factor',
    ],
    whyTitle: 'WHY MEASURE PF?',
    whyText:
      'A low power factor means the load draws more current for the same useful power. This increases I²R losses in lines and transformers, so PF is a key indicator of load quality.',
  },
  slide3: {
    title: 'THEORETICAL BACKGROUND (CIRCUITS II)',
    cards: [
      {
        num: '1.',
        heading: 'RMS VALUE',
        body: 'Effective value of a periodic signal: the DC value that gives the same heating.',
        plainEq: 'V_rms = √( (1/T) ∫₀ᵀ v²(t) dt ) = V_m / √2',
      },
      {
        num: '2.',
        heading: 'REAL (AVERAGE) POWER P',
        body: 'Average of the instantaneous power p(t) = v(t)·i(t): the useful power turned into heat or work.',
        plainEq: 'P = (1/T) ∫₀ᵀ v(t) i(t) dt = V_rms I_rms cos φ',
      },
      {
        num: '3.',
        heading: 'APPARENT & REACTIVE POWER',
        body: 'Apparent power S is what the source supplies; reactive power Q is exchanged with L and C.',
        plainEq: 'S = V_rms I_rms [VA]   |   Q = V_rms I_rms sin φ [VAR] , S² = P² + Q²',
      },
      {
        num: '4.',
        heading: 'POWER FACTOR',
        body: 'PF = 1 for a resistive load; PF < 1 (lagging or leading) when v and i are out of phase. The meter uses the true definition P/S.',
        plainEq: 'PF = P / S = cos φ  ,  0 ≤ PF ≤ 1',
      },
    ],
  },
  slide4: {
    title: 'COMPONENTS & THEIR FUNCTION (TOP VIEW)',
    leftItems: [
      {
        num: 1,
        name: 'Step-down transformer',
        desc: '220 V / 12-0-12 V, 2 A, 50 Hz. Isolates from the mains and gives a safe AC voltage.',
        pin: { x: 52, y: 31 },
      },
      {
        num: 2,
        name: 'Arduino Uno',
        desc: 'ATmega328P with 10-bit ADC. Samples the V and I signals and computes P and PF.',
        pin: { x: 32, y: 54 },
      },
      {
        num: 5,
        name: 'Connecting wires',
        desc: 'Jumper wires link the transformer, sensor, breadboard and Arduino.',
        pin: { x: 20, y: 63 },
      },
      {
        num: 7,
        name: '16x2 LCD + I²C module',
        desc: 'Displays V, I, P and PF; the I²C module needs only SDA and SCL wires.',
        pin: { x: 48, y: 81 },
      },
    ],
    rightItems: [
      {
        num: 4,
        name: 'ACS712-05B module',
        desc: 'Hall-effect sensor, ±5 A, 185 mV/A. Outputs a voltage proportional to the load current.',
        pin: { x: 83, y: 58 },
      },
      {
        num: 3,
        name: 'Breadboard network',
        desc: 'Holds C1, R1, R6, R2, R5, C2 and the 330 Ω load resistors with LED and diode.',
        pin: { x: 66, y: 58 },
      },
      {
        num: 6,
        name: 'Indicator LED',
        desc: 'Lights up when the circuit is energised.',
        pin: { x: 72, y: 66 },
      },
    ],
  },
  slide5: {
    title: 'SYSTEM BLOCK DIAGRAM & WORKING PRINCIPLE',
    blocks: {
      mains: '220 V AC mains',
      transformer: 'Step-down transformer 12 V',
      voltageCond: 'Voltage conditioning (C1, R1, R6, R2, R5, C2)',
      currentSensor: 'Load + ACS712 current sensor',
      arduino: 'Arduino Uno ADC + calculation',
      lcd: '16x2 LCD  V | I | P | PF',
    },
    steps: [
      { num: '1.', text: 'The transformer steps 220 V down to a safe AC voltage.' },
      { num: '2.', text: 'The voltage branch scales and biases the waveform; the load current flows through the ACS712, which outputs a voltage proportional to it.' },
      { num: '3.', text: 'The Arduino samples both waveforms many times per cycle.' },
      { num: '4.', text: 'It computes the RMS values, real power P, apparent power S and PF = P/S.' },
      { num: '5.', text: 'The values are refreshed on the LCD.' },
    ],
  },
  slide6: {
    title: 'VOLTAGE MEASUREMENT STAGE',
    caption: 'Voltage-conditioning network as drawn in Proteus',
    keyIdeaTitle: 'KEY IDEA',
    keyIdeaText:
      'The Arduino ADC cannot read negative voltages, so the signal is centred at 2.5 V and swings between 0 and 5 V.',
    keyIdeaEq: 'V_bias = 5 · R5 / (R2 + R5) = 2.5 V  ⇒  ADC ≈ 512',
    blocks: [
      {
        title: 'C1 (10 µF) - AC COUPLING',
        desc: 'Blocks any DC component and lets only the AC waveform into the network.',
      },
      {
        title: 'R1 (4 kΩ) + R6 (440 Ω) - SCALING',
        desc: 'Series resistors form a divider with the bias node, so the signal at A0 is much smaller than the transformer voltage.',
      },
      {
        title: 'R2 = R5 = 10 kΩ AND C2 - BIAS & FILTER',
        desc: 'R2 and R5 give the 2.5 V reference; C2 stabilises it. Software converts each sample (k = attenuation):',
        eq: 'v_n = ((ADC_n − 512) × 5 / 1023) / k',
      },
    ],
  },
  slide7: {
    title: 'COMPLETE SCHEMATIC & CURRENT MEASUREMENT',
    caption: 'Proteus simulation of the whole circuit',
    sensorTitle: 'ACS712-05B (U2)',
    sensorBullets: [
      'Load current passes through IP+ / IP-',
      'Range ±5 A, supply 5 V; output goes to input v0',
    ],
    sensorEq: 'V_OUT = 2.5 + 0.185 I  ⇒  I = (V_OUT − 2.5) / 0.185',
    loadTitle: 'LOAD & LCD',
    loadBullets: [
      'RL, RS, RS2 (330 Ω) with LED/diode form the test load',
      'PCF8574 links Arduino SDA/SCL (A4/A5) to the LCD',
    ],
  },
  slide8: {
    title: 'HOW THE PROTOTYPE WAS ASSEMBLED',
    stages: [
      {
        num: '01',
        title: 'Design & simulate:',
        desc: 'Draw the circuit in Proteus and check the voltage and current signals.',
      },
      {
        num: '02',
        title: 'Mount the power part:',
        desc: 'Fix the 220V/12-0-12V transformer in the box; insulate the mains wires with tape.',
      },
      {
        num: '03',
        title: 'Build the conditioning network:',
        desc: 'Place C1, R1, R6, R2, R5, C2 on the breadboard as in the schematic.',
      },
      {
        num: '04',
        title: 'Connect the ACS712:',
        desc: 'Wire VCC/GND/VOUT to the Arduino and put the load in series with IP+ / IP-.',
      },
      {
        num: '05',
        title: 'Connect Arduino & LCD:',
        desc: 'A0 = voltage, current signal to analog input, SDA/SCL to the I²C LCD.',
      },
      {
        num: '06',
        title: 'Upload code & enclose:',
        desc: 'Upload the sketch over USB, cut a window for the LCD in the front panel.',
      },
    ],
  },
  slide9: {
    title: 'SOFTWARE ALGORITHM & OPERATING PROCEDURE',
    algoTitle: 'ARDUINO ALGORITHM (PER MEASUREMENT CYCLE)',
    algoBullets: [
      'Take N samples of v and i over whole 50 Hz cycles (ADC 0-1023).',
      'Remove the 2.5 V bias and convert to volts and amps (ACS712: 185 mV/A).',
      'Calculate:',
    ],
    algoEquationsPlain: [
      'V_rms = √( (1/N) Σ_{n=1}^N v_n² ) ,   I_rms = √( (1/N) Σ_{n=1}^N i_n² )',
      'P = (1/N) Σ_{n=1}^N v_n i_n ,   S = V_rms I_rms ,   PF = P / S',
    ],
    algoFooter: 'Finally V, I, P and PF are printed on the LCD.',
    operateTitle: 'HOW TO OPERATE THE METER',
    operateSteps: [
      'Check all wiring and insulation before powering.',
      'Connect the Arduino to USB (5 V) and plug the transformer to the mains.',
      'The LCD starts and the indicator LED lights.',
      'Connect the load; read V, I, P and PF from the LCD.',
      'Change the load to see PF change.',
    ],
    safetyTitle: 'SAFETY NOTE',
    safetyText:
      'The transformer primary is connected to 220 V mains. Keep it insulated and disconnect power before changing wires.',
  },
  slide10: {
    title: 'DEMONSTRATION, RESULTS & CONCLUSION',
    demoCaption: 'Demo of the working device — live LCD output',
    sampleTitle: 'SAMPLE LCD READING (CHECK)',
    sampleReading: 'V = 10.3 V, I = 0.27 A, P = 1.8 W, PF = 0.66',
    sampleEq: 'S = 10.3 × 0.27 ≈ 2.78 VA  ⇒  PF = 1.8 / 2.78 ≈ 0.65',
    conclusionTitle: 'CONCLUSION',
    conclusionBullets: [
      'The device measures AC voltage and current and shows V, I, P and PF on an LCD.',
      'PF = 0.66 shows that the load current is not fully in phase with the voltage (or is distorted), so only part of S is real power.',
      'The project applies Circuits II concepts: sinusoids, RMS, real/apparent power and power factor.',
      'Possible improvements: calibrate against a reference meter, use a PCB instead of a breadboard, add a mains-rated voltage sensor.',
    ],
  },
} as const;
