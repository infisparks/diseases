export type Severity = "Mild" | "Moderate" | "Critical";
export type PatientStatus = "ICU" | "Admitted" | "OPD Observation" | "Recovering";
export type Gender = "M" | "F";

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: Gender;
  severity: Severity;
  status: PatientStatus;
  admittedDate: string;
  oxygenLevel: number; // SpO2 %
  localityId: string;
  hospital: string;
}

export interface Locality {
  id: string;
  name: string;
  coordinates: [number, number]; // [lng, lat]
  description: string;
  landmark: string;
  hospitalNearby: string;
  patients: Patient[];
}

// Cleanly spaced, verified geographic coordinates spanning the 5 km Mumbra North-to-South corridor
export const MUMBRA_LOCALITIES: Locality[] = [
  {
    id: "mumbra-station-road",
    name: "Mumbra Station Road",
    coordinates: [73.0233, 19.1898], // North: Mumbra Central Railway Station & Bazar
    description: "North transportation and commercial corridor adjacent to Central Railway station.",
    landmark: "Mumbra Railway Station West & Bazar Galli",
    hospitalNearby: "TMC Mumbra General Hospital",
    patients: [
      {
        id: "P-STN-01",
        name: "Sanjay Sonawane",
        age: 48,
        gender: "M",
        severity: "Moderate",
        status: "Admitted",
        admittedDate: "2026-11-20",
        oxygenLevel: 93,
        localityId: "mumbra-station-road",
        hospital: "TMC Mumbra Hospital",
      },
      {
        id: "P-STN-02",
        name: "Rehana Batliwala",
        age: 33,
        gender: "F",
        severity: "Mild",
        status: "OPD Observation",
        admittedDate: "2026-11-21",
        oxygenLevel: 96,
        localityId: "mumbra-station-road",
        hospital: "Station Road Diagnostic Center",
      },
    ],
  },
  {
    id: "amrut-nagar",
    name: "Amrut Nagar",
    coordinates: [73.0212, 19.1742], // Amrut Nagar Circle & Dargah Road
    description: "Central residential hub along Dargah Road connecting Parsik hills to main bypass.",
    landmark: "Amrut Nagar Circle & Reliance Smart Point",
    hospitalNearby: "Rehman Hospital & Lifecare Nursing Home",
    patients: [
      {
        id: "P-AMR-01",
        name: "Iqbal Choudhary",
        age: 67,
        gender: "M",
        severity: "Critical",
        status: "ICU",
        admittedDate: "2026-11-18",
        oxygenLevel: 88,
        localityId: "amrut-nagar",
        hospital: "Rehman Hospital ICU",
      },
      {
        id: "P-AMR-02",
        name: "Sultana Qureshi",
        age: 52,
        gender: "F",
        severity: "Moderate",
        status: "Admitted",
        admittedDate: "2026-11-19",
        oxygenLevel: 91,
        localityId: "amrut-nagar",
        hospital: "Lifecare Nursing Home",
      },
      {
        id: "P-AMR-03",
        name: "Arif Patel",
        age: 38,
        gender: "M",
        severity: "Moderate",
        status: "Admitted",
        admittedDate: "2026-11-20",
        oxygenLevel: 93,
        localityId: "amrut-nagar",
        hospital: "Rehman Hospital",
      },
      {
        id: "P-AMR-04",
        name: "Humaira Sayyed",
        age: 22,
        gender: "F",
        severity: "Mild",
        status: "Recovering",
        admittedDate: "2026-11-17",
        oxygenLevel: 98,
        localityId: "amrut-nagar",
        hospital: "Amrut Poly Clinic",
      },
    ],
  },
  {
    id: "tanwar-nagar",
    name: "Tanwar Nagar",
    coordinates: [73.0246, 19.1701], // Tanwar Nagar Valley & MM Valley Road
    description: "Populous residential valley pocket adjacent to green hillsides and MM Valley.",
    landmark: "Tanwar Nagar High School & MM Valley gate",
    hospitalNearby: "City Care Multi-Speciality Clinic",
    patients: [
      {
        id: "P-TAN-01",
        name: "Rashid Hashmi",
        age: 61,
        gender: "M",
        severity: "Critical",
        status: "ICU",
        admittedDate: "2026-11-17",
        oxygenLevel: 86,
        localityId: "tanwar-nagar",
        hospital: "City Care Critical Center",
      },
      {
        id: "P-TAN-02",
        name: "Nasreen Bano",
        age: 55,
        gender: "F",
        severity: "Critical",
        status: "ICU",
        admittedDate: "2026-11-19",
        oxygenLevel: 89,
        localityId: "tanwar-nagar",
        hospital: "City Care Critical Center",
      },
      {
        id: "P-TAN-03",
        name: "Hamza Siddiqui",
        age: 34,
        gender: "M",
        severity: "Moderate",
        status: "Admitted",
        admittedDate: "2026-11-19",
        oxygenLevel: 93,
        localityId: "tanwar-nagar",
        hospital: "Tanwar Welfare Medical Ward",
      },
      {
        id: "P-TAN-04",
        name: "Gulshan Shaikh",
        age: 47,
        gender: "F",
        severity: "Moderate",
        status: "Admitted",
        admittedDate: "2026-11-20",
        oxygenLevel: 92,
        localityId: "tanwar-nagar",
        hospital: "City Care Ward 2",
      },
      {
        id: "P-TAN-05",
        name: "Danish Memon",
        age: 19,
        gender: "M",
        severity: "Mild",
        status: "OPD Observation",
        admittedDate: "2026-11-21",
        oxygenLevel: 97,
        localityId: "tanwar-nagar",
        hospital: "TMC Urban Primary Center",
      },
    ],
  },
  {
    id: "almas-colony",
    name: "Almas Colony",
    coordinates: [73.0238, 19.1658], // West of Kausa along Almas Colony Road
    description: "Vibrant community quarter along Almas Colony Road with educational institutes and clinics.",
    landmark: "Almas Colony Road & Symbiosis School",
    hospitalNearby: "Almas Medicare & Daycare",
    patients: [
      {
        id: "P-ALM-01",
        name: "Khadija Ansari",
        age: 50,
        gender: "F",
        severity: "Moderate",
        status: "Admitted",
        admittedDate: "2026-11-20",
        oxygenLevel: 91,
        localityId: "almas-colony",
        hospital: "Almas Medicare General Ward",
      },
      {
        id: "P-ALM-02",
        name: "Zubair Shaikh",
        age: 35,
        gender: "M",
        severity: "Mild",
        status: "OPD Observation",
        admittedDate: "2026-11-21",
        oxygenLevel: 96,
        localityId: "almas-colony",
        hospital: "Almas Daycare Clinic",
      },
    ],
  },
  {
    id: "kausa",
    name: "Kausa",
    coordinates: [73.0305, 19.1645], // Core Kausa, Kausa Talao & Jama Masjid
    description: "High-density residential and commercial center around Kausa Talao and Old Mumbai-Pune road.",
    landmark: "Kausa Talao & Jama Masjid Junction",
    hospitalNearby: "Bilal Hospital & Prime Criticare",
    patients: [
      {
        id: "P-KAU-01",
        name: "Ayaan Shaikh",
        age: 58,
        gender: "M",
        severity: "Critical",
        status: "ICU",
        admittedDate: "2026-11-18",
        oxygenLevel: 87,
        localityId: "kausa",
        hospital: "Bilal Hospital ICU",
      },
      {
        id: "P-KAU-02",
        name: "Fatima Bi Khan",
        age: 64,
        gender: "F",
        severity: "Critical",
        status: "ICU",
        admittedDate: "2026-11-19",
        oxygenLevel: 89,
        localityId: "kausa",
        hospital: "Prime Criticare Hospital",
      },
      {
        id: "P-KAU-03",
        name: "Rizwan Ansari",
        age: 42,
        gender: "M",
        severity: "Moderate",
        status: "Admitted",
        admittedDate: "2026-11-20",
        oxygenLevel: 92,
        localityId: "kausa",
        hospital: "Bilal Hospital General Ward",
      },
      {
        id: "P-KAU-04",
        name: "Zainab Merchant",
        age: 31,
        gender: "F",
        severity: "Moderate",
        status: "Admitted",
        admittedDate: "2026-11-20",
        oxygenLevel: 94,
        localityId: "kausa",
        hospital: "Al-Shifa Diagnostic & Care",
      },
      {
        id: "P-KAU-05",
        name: "Mohammad Irfan",
        age: 26,
        gender: "M",
        severity: "Mild",
        status: "OPD Observation",
        admittedDate: "2026-11-21",
        oxygenLevel: 97,
        localityId: "kausa",
        hospital: "Kausa Civic Health Post",
      },
      {
        id: "P-KAU-06",
        name: "Shabana Begum",
        age: 49,
        gender: "F",
        severity: "Mild",
        status: "Recovering",
        admittedDate: "2026-11-16",
        oxygenLevel: 96,
        localityId: "kausa",
        hospital: "Bilal Hospital Step-Down",
      },
    ],
  },
  {
    id: "shimla-park",
    name: "Shimla Park",
    coordinates: [73.0285, 19.1633], // Kausa South / Millenium Hospital & Shimla Park
    description: "Residential enclave nestled at Millenium Hospital & Shimla Park view.",
    landmark: "Millenium Hospital & Shimla Park Complex",
    hospitalNearby: "Noor Hospital & Medicare",
    patients: [
      {
        id: "P-SHM-01",
        name: "Abdul Qadir",
        age: 70,
        gender: "M",
        severity: "Critical",
        status: "ICU",
        admittedDate: "2026-11-18",
        oxygenLevel: 87,
        localityId: "shimla-park",
        hospital: "Noor Critical Care Unit",
      },
      {
        id: "P-SHM-02",
        name: "Sameera Inamdar",
        age: 41,
        gender: "F",
        severity: "Moderate",
        status: "Admitted",
        admittedDate: "2026-11-20",
        oxygenLevel: 93,
        localityId: "shimla-park",
        hospital: "Noor Hospital Ward A",
      },
      {
        id: "P-SHM-03",
        name: "Farhan Malik",
        age: 25,
        gender: "M",
        severity: "Mild",
        status: "Recovering",
        admittedDate: "2026-11-17",
        oxygenLevel: 97,
        localityId: "shimla-park",
        hospital: "Shimla Park Medical Center",
      },
    ],
  },
  {
    id: "rashid-compound",
    name: "Rashid Compound",
    coordinates: [73.0265, 19.1585], // South Kausa along Mumbai-Pune Road
    description: "Dense community cluster along Old Mumbai-Pune road leading towards Shilphata.",
    landmark: "Rashid Compound Link Road & Al Baqui",
    hospitalNearby: "Al-Hidayah Medicare Center",
    patients: [
      {
        id: "P-RAS-01",
        name: "Mustafa Rangwala",
        age: 72,
        gender: "M",
        severity: "Critical",
        status: "ICU",
        admittedDate: "2026-11-18",
        oxygenLevel: 85,
        localityId: "rashid-compound",
        hospital: "Al-Hidayah Intensive Unit",
      },
      {
        id: "P-RAS-02",
        name: "Farzana Khatoon",
        age: 44,
        gender: "F",
        severity: "Moderate",
        status: "Admitted",
        admittedDate: "2026-11-19",
        oxygenLevel: 92,
        localityId: "rashid-compound",
        hospital: "Rashid Compound Community Clinic",
      },
      {
        id: "P-RAS-03",
        name: "Tariq Jamil",
        age: 29,
        gender: "M",
        severity: "Mild",
        status: "Recovering",
        admittedDate: "2026-11-15",
        oxygenLevel: 98,
        localityId: "rashid-compound",
        hospital: "Al-Hidayah General Ward",
      },
    ],
  },
  {
    id: "shilphata",
    name: "Shilphata",
    coordinates: [73.0465, 19.1435], // Shilphata Flyover & Junction
    description: "Major highway junction with rapid urban expansion connecting Thane, Navi Mumbai, and Kalyan.",
    landmark: "Shilphata Flyover & Mahape Junction",
    hospitalNearby: "Symbiosis Multi-Speciality & Apex Trauma Center",
    patients: [
      {
        id: "P-SHI-01",
        name: "Balkrishna Patil",
        age: 69,
        gender: "M",
        severity: "Critical",
        status: "ICU",
        admittedDate: "2026-11-17",
        oxygenLevel: 84,
        localityId: "shilphata",
        hospital: "Symbiosis ICU Wing",
      },
      {
        id: "P-SHI-02",
        name: "Meera Mhatre",
        age: 62,
        gender: "F",
        severity: "Critical",
        status: "ICU",
        admittedDate: "2026-11-19",
        oxygenLevel: 88,
        localityId: "shilphata",
        hospital: "Apex Trauma Intensive Care",
      },
      {
        id: "P-SHI-03",
        name: "Vijay Gaikwad",
        age: 58,
        gender: "M",
        severity: "Critical",
        status: "Admitted",
        admittedDate: "2026-11-19",
        oxygenLevel: 89,
        localityId: "shilphata",
        hospital: "Symbiosis Respiratory Center",
      },
      {
        id: "P-SHI-04",
        name: "Sunita Jadhav",
        age: 46,
        gender: "F",
        severity: "Moderate",
        status: "Admitted",
        admittedDate: "2026-11-20",
        oxygenLevel: 92,
        localityId: "shilphata",
        hospital: "Symbiosis Multi-Speciality",
      },
      {
        id: "P-SHI-05",
        name: "Ashok Bhoir",
        age: 51,
        gender: "M",
        severity: "Moderate",
        status: "Admitted",
        admittedDate: "2026-11-20",
        oxygenLevel: 94,
        localityId: "shilphata",
        hospital: "Apex Trauma Center",
      },
      {
        id: "P-SHI-06",
        name: "Pooja Wankhede",
        age: 28,
        gender: "F",
        severity: "Mild",
        status: "OPD Observation",
        admittedDate: "2026-11-21",
        oxygenLevel: 97,
        localityId: "shilphata",
        hospital: "Shilphata Polyclinic",
      },
      {
        id: "P-SHI-07",
        name: "Naveen Shinde",
        age: 36,
        gender: "M",
        severity: "Mild",
        status: "Recovering",
        admittedDate: "2026-11-16",
        oxygenLevel: 98,
        localityId: "shilphata",
        hospital: "Apex Medical Ward",
      },
    ],
  },
];

// Clean perimeter coordinates tracing the natural Mumbra valley
export const MUMBRA_PERIMETER_COORDS: [number, number][] = [
  [73.0215, 19.1940], // North Retibunder
  [73.0255, 19.1930], // North Railway curve
  [73.0280, 19.1870], // Mumbra Creek shoreline
  [73.0295, 19.1805],
  [73.0335, 19.1750],
  [73.0360, 19.1685],
  [73.0350, 19.1605],
  [73.0375, 19.1525],
  [73.0450, 19.1455], // Shilphata East
  [73.0485, 19.1415], // Shilphata Junction
  [73.0440, 19.1390],
  [73.0360, 19.1410], // South Daighar border
  [73.0290, 19.1460],
  [73.0240, 19.1510], // Foot of Parsik hills
  [73.0210, 19.1570], // Tanwar Valley slope
  [73.0190, 19.1640], // Kausa slope
  [73.0185, 19.1720], // Amrut Nagar slope
  [73.0195, 19.1800], // Shimla slope
  [73.0205, 19.1880],
  [73.0215, 19.1940], // Close perimeter
];

// Professional GIS Territory Polygon
export const MUMBRA_BOUNDARY_POLYGON = {
  type: "Feature" as const,
  properties: {
    name: "Mumbra Administrative Zone",
    city: "Thane",
    state: "Maharashtra",
  },
  geometry: {
    type: "Polygon" as const,
    coordinates: [MUMBRA_PERIMETER_COORDS],
  },
};

// Outer Mask Polygon (Inverts Mumbra so outside land is gently dimmed)
export const MUMBRA_OUTER_MASK = {
  type: "Feature" as const,
  properties: {},
  geometry: {
    type: "Polygon" as const,
    coordinates: [
      [
        [72.85, 19.00],
        [73.20, 19.00],
        [73.20, 19.35],
        [72.85, 19.35],
        [72.85, 19.00],
      ],
      MUMBRA_PERIMETER_COORDS.slice().reverse(),
    ],
  },
};

export const getAllPatients = (): Patient[] => {
  return MUMBRA_LOCALITIES.flatMap((loc) => loc.patients);
};

export const getTotalStats = (filterSeverity: string = "All") => {
  const all = getAllPatients();
  const filtered =
    filterSeverity === "All"
      ? all
      : all.filter((p) => p.severity === filterSeverity);

  const critical = all.filter((p) => p.severity === "Critical").length;
  const moderate = all.filter((p) => p.severity === "Moderate").length;
  const mild = all.filter((p) => p.severity === "Mild").length;
  const icu = all.filter((p) => p.status === "ICU").length;

  return {
    total: all.length,
    filteredTotal: filtered.length,
    critical,
    moderate,
    mild,
    icu,
  };
};

export const MUMBRA_DEFAULT_CENTER: [number, number] = [73.0285, 19.1670];
export const MUMBRA_DEFAULT_ZOOM = 14.0;
export const MUMBRA_DEFAULT_PITCH = 52;
export const MUMBRA_DEFAULT_BEARING = -14;

export const MUMBRA_BOUNDS: [[number, number], [number, number]] = [
  [73.008, 19.135],
  [73.058, 19.205],
];
