import {
  ECO_ONE_BLOCKED_PLOTS,
  ECO_ONE_MORTGAGE_PLOTS,
  ECO_ONE_SOLD_PLOTS,
  ECO_ONE_TOTAL_PLOTS,
} from './showcaseProperties';

export type EcoOnePlotStatus = 'Available' | 'Sold Out' | 'Mortgage' | 'Blocked';

export interface EcoOnePlotSpec {
  plotNumber: number;
  status: EcoOnePlotStatus;
  sector: string;
  areaSqYards: string;
  dimensions: string;
  roadWidth: string;
  facing: string;
  isCorner: boolean;
  highlightNote: string;
  approvals: string;
}

const SOLD_SET = new Set<number>(ECO_ONE_SOLD_PLOTS);
const MORTGAGE_SET = new Set<number>(ECO_ONE_MORTGAGE_PLOTS);
const BLOCKED_SET = new Set<number>(ECO_ONE_BLOCKED_PLOTS);

const CORNER_PLOTS = new Set<number>([
  1, 6, 7, 15, 16, 29, 30, 43, 44, 52, 53, 61, 62, 75, 76, 89, 90, 98, 99, 107, 108, 121,
]);

const SPECIAL_AREAS: Record<number, { area: string; dims: string }> = {
  1: { area: '340+ Sq. Yards (Avenue)', dims: 'Custom Avenue Frontage' },
  2: { area: '320+ Sq. Yards (Avenue)', dims: 'Custom Avenue Frontage' },
  3: { area: '310+ Sq. Yards (Avenue)', dims: 'Custom Avenue Frontage' },
  4: { area: '300+ Sq. Yards (Avenue)', dims: 'Custom Avenue Frontage' },
  5: { area: '295+ Sq. Yards (Avenue)', dims: 'Custom Avenue Frontage' },
  6: { area: '290+ Sq. Yards (Avenue)', dims: 'Custom Avenue Frontage' },
  7: { area: '222.2 Sq. Yards', dims: "33'4\" × 60'" },
  18: { area: '200 Sq. Yards', dims: "30' × 60'" },
  19: { area: '200 Sq. Yards', dims: "30' × 60'" },
  40: { area: '200 Sq. Yards', dims: "30' × 60'" },
  41: { area: '200 Sq. Yards', dims: "30' × 60'" },
  52: { area: '222.2 Sq. Yards', dims: "33'4\" × 60'" },
  53: { area: '204 Sq. Yards', dims: "33'4\" × 55'" },
  64: { area: '183.33 Sq. Yards', dims: "30' × 55'" },
  87: { area: '183.33 Sq. Yards', dims: "30' × 55'" },
  98: { area: '204 Sq. Yards', dims: "33'4\" × 55'" },
  99: { area: '205 Sq. Yards', dims: "33'4\" × 55'5\"" },
  110: { area: '186 Sq. Yards', dims: "30' × 55'10\"" },
  111: { area: '186 Sq. Yards', dims: "30'5\" × 55'11\"" },
  121: { area: '264.18 Sq. Yards', dims: 'Corner Irregular Frontage' },
};

function buildPlotSpec(plotNumber: number): EcoOnePlotSpec {
  let status: EcoOnePlotStatus = 'Available';
  if (MORTGAGE_SET.has(plotNumber)) {
    status = 'Mortgage';
  } else if (BLOCKED_SET.has(plotNumber)) {
    status = 'Blocked';
  } else if (SOLD_SET.has(plotNumber)) {
    status = 'Sold Out';
  }

  const isCorner = CORNER_PLOTS.has(plotNumber);

  let sector = '30ft Residential Block';
  let areaSqYards = '202 Sq. Yards';
  let dimensions = "33' × 55'";
  let roadWidth = "30' Wide CC Road";
  let facing = 'West Facing';
  let highlightNote = 'Vaastu-compliant plot with underground drainage & water tap.';

  if (plotNumber >= 1 && plotNumber <= 6) {
    sector = '60ft Avenue · Mortgage Block';
    roadWidth = "60' Wide Divided CC Road";
    facing = isCorner ? 'East / Road Corner' : 'East Facing';
    highlightNote = 'DTCP Mortgage Block plot (Plots 1–6) adjacent to Social Infrastructure & 60ft avenue.';
  } else if (plotNumber >= 7 && plotNumber <= 29) {
    sector = '60ft Main Boulevard Block';
    areaSqYards = '220 Sq. Yards';
    dimensions = "33' × 60'";
    roadWidth = "60' Wide Divided CC Road";
    facing = isCorner ? 'West / 30ft Road Corner' : 'West Facing';
    highlightNote = 'Direct frontage on the 60ft boulevard facing Open Space Park & Play Area.';
  } else if (plotNumber >= 30 && plotNumber <= 52) {
    sector = 'Upper 30ft Residential Block';
    areaSqYards = '220 Sq. Yards';
    dimensions = "33' × 60'";
    roadWidth = "30' Wide CC Road";
    facing = isCorner ? 'East / 30ft Road Corner' : 'East Facing';
    highlightNote = 'Spacious 220 Sq. Yard residential plot with completed CC road & curbs.';
  } else if (plotNumber >= 53 && plotNumber <= 75) {
    sector = 'Central 30ft Avenue Block';
    areaSqYards = '202 Sq. Yards';
    dimensions = "33' × 55'";
    roadWidth = "30' Wide CC Road";
    facing = isCorner ? 'West / 30ft Road Corner' : 'West Facing';
    highlightNote = 'Centrally positioned plot with quick access to Yoga Centre & Gazebo.';
  } else if (plotNumber >= 76 && plotNumber <= 98) {
    sector = 'Mid-Venture 30ft Block';
    areaSqYards = '202 Sq. Yards';
    dimensions = "33' × 55'";
    roadWidth = "30' Wide CC Road";
    facing = isCorner ? 'East / 30ft Road Corner' : 'East Facing';
    highlightNote = 'Ready-to-build East-facing plot with installed electricity poles & water line.';
  } else {
    sector = 'Approach Road Frontage Block';
    areaSqYards = '205 Sq. Yards';
    dimensions = "33' × 56'";
    roadWidth = "30' Wide Internal Approach Road";
    facing = isCorner ? 'East / Corner Access' : 'East Facing';
    highlightNote =
      plotNumber === 99
        ? 'Corner approach-road plot #99 — Available for immediate booking beside block 100–106.'
        : 'Positioned along the venture internal approach corridor near entrance.';
  }

  if (status === 'Blocked') {
    highlightNote = 'Currently held in Blocked status (Plot 15 & Plots 100–106). Contact our advisory desk for release updates.';
  }

  const override = SPECIAL_AREAS[plotNumber];
  if (override) {
    areaSqYards = override.area;
    dimensions = override.dims;
  }

  return {
    plotNumber,
    status,
    sector,
    areaSqYards,
    dimensions,
    roadWidth,
    facing,
    isCorner,
    highlightNote,
    approvals: 'DTCP Approved · TG RERA P02700011204',
  };
}

export const ECO_ONE_PLOTS_DATA: EcoOnePlotSpec[] = Array.from(
  { length: ECO_ONE_TOTAL_PLOTS },
  (_, idx) => buildPlotSpec(idx + 1)
);

export function getEcoOnePlotSpec(plotNumber: number): EcoOnePlotSpec | undefined {
  return ECO_ONE_PLOTS_DATA[plotNumber - 1];
}

// Spatial row definitions matching Page 3 of the Eco One Master Layout Plan
export const ECO_ONE_LAYOUT_BANDS = {
  avenueTop: [1, 2, 3, 4, 5, 6],
  block1Left: [7, 8, 9, 10, 11, 12, 13, 14, 15],
  block1Right: [16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29],
  block2Left: [52, 51, 50, 49, 48, 47, 46, 45, 44],
  block2Right: [43, 42, 41, 40, 39, 38, 37, 36, 35, 34, 33, 32, 31, 30],
  block3Left: [53, 54, 55, 56, 57, 58, 59, 60, 61],
  block3Right: [62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75],
  block4Left: [98, 97, 96, 95, 94, 93, 92, 91, 90],
  block4Right: [89, 88, 87, 86, 85, 84, 83, 82, 81, 80, 79, 78, 77, 76],
  block5Left: [99, 100, 101, 102, 103, 104, 105, 106, 107],
  block5Right: [108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121],
};
