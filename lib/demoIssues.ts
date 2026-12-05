import Issue from "@/models/issue";

const now = Date.now();
const day = 24 * 60 * 60 * 1000;

export const DEMO_ISSUES_PATNA = [
  {
    referenceId: "CR-PTN-1001",
    title: "Deep potholes near Boring Road Crossing",
    description:
      "Multiple water-filled potholes along the main carriageway near Boring Road Crossing causing heavy evening traffic slowdown and two-wheeler skids.",
    category: "Road & Potholes",
    priority: "high",
    status: "in-progress",
    images: [],
    createdByType: "anonymous",
    createdByName: "Citizen Demo (Patna)",
    isDemo: true,
    location: {
      type: "Point",
      coordinates: [85.1189, 25.6127],
      address: "Boring Road Crossing, Sri Krishna Puri, Patna, Bihar 800001",
    },
    statusHistory: [
      {
        status: "open",
        note: "Demo complaint registered with geo-tagged location.",
        updatedAt: new Date(now - 5 * day),
      },
      {
        status: "in-progress",
        note: "Assigned to Patna Municipal Road Maintenance Crew.",
        updatedAt: new Date(now - 2 * day),
      },
    ],
    createdAt: new Date(now - 5 * day),
    updatedAt: new Date(now - 2 * day),
  },
  {
    referenceId: "CR-PTN-1002",
    title: "Garbage accumulation near Kankarbagh Main Road",
    description:
      "Overflowing waste collection point outside residential blocks in Kankarbagh Sector B for the last 3 days, creating foul odor and stray animal hazard.",
    category: "Garbage & Sanitation",
    priority: "urgent",
    status: "open",
    images: [],
    createdByType: "anonymous",
    createdByName: "Citizen Demo (Patna)",
    isDemo: true,
    location: {
      type: "Point",
      coordinates: [85.1585, 25.5988],
      address: "Kankarbagh Main Road, Kankarbagh, Patna, Bihar 800020",
    },
    statusHistory: [
      {
        status: "open",
        note: "Demo complaint logged for sanitation clearance.",
        updatedAt: new Date(now - 3 * day),
      },
    ],
    createdAt: new Date(now - 3 * day),
    updatedAt: new Date(now - 3 * day),
  },
  {
    referenceId: "CR-PTN-1003",
    title: "Damaged streetlights along Bailey Road service lane",
    description:
      "Five consecutive LED streetlights near Sheikhpura More on Bailey Road have been non-functional since last week, making pedestrian crossing unsafe after dusk.",
    category: "Streetlights",
    priority: "medium",
    status: "open",
    images: [],
    createdByType: "anonymous",
    createdByName: "Citizen Demo (Patna)",
    isDemo: true,
    location: {
      type: "Point",
      coordinates: [85.0987, 25.6083],
      address: "Bailey Road, Sheikhpura More, Patna, Bihar 800014",
    },
    statusHistory: [
      {
        status: "open",
        note: "Demo complaint registered for electrical inspection.",
        updatedAt: new Date(now - 9 * day),
      },
    ],
    createdAt: new Date(now - 9 * day),
    updatedAt: new Date(now - 9 * day),
  },
  {
    referenceId: "CR-PTN-1004",
    title: "Water pipeline leakage at Rajendra Nagar Road No. 2",
    description:
      "Continuous clean water leakage from an underground supply valve wasting drinking water and flooding the adjoining footpath.",
    category: "Water Supply",
    priority: "high",
    status: "resolved",
    images: [],
    createdByType: "anonymous",
    createdByName: "Citizen Demo (Patna)",
    isDemo: true,
    location: {
      type: "Point",
      coordinates: [85.1642, 25.6064],
      address: "Road No. 2, Rajendra Nagar, Patna, Bihar 800016",
    },
    statusHistory: [
      {
        status: "open",
        note: "Demo complaint submitted with location pin.",
        updatedAt: new Date(now - 6 * day),
      },
      {
        status: "in-progress",
        note: "Water supply engineering team dispatched to site.",
        updatedAt: new Date(now - 4 * day),
      },
      {
        status: "resolved",
        note: "Damaged valve replaced and pressure restored.",
        updatedAt: new Date(now - 1 * day),
      },
    ],
    createdAt: new Date(now - 6 * day),
    updatedAt: new Date(now - 1 * day),
  },
  {
    referenceId: "CR-PTN-1005",
    title: "Stormwater drainage blockage near Fraser Road",
    description:
      "Clogged roadside storm drain near Dakbungalow Chauraha causing stagnant water accumulation even after light rainfall.",
    category: "Drainage & Sewage",
    priority: "urgent",
    status: "in-progress",
    images: [],
    createdByType: "anonymous",
    createdByName: "Citizen Demo (Patna)",
    isDemo: true,
    location: {
      type: "Point",
      coordinates: [85.1376, 25.6119],
      address: "Fraser Road, Dakbungalow Chauraha, Patna, Bihar 800001",
    },
    statusHistory: [
      {
        status: "open",
        note: "Demo complaint logged for urgent desilting.",
        updatedAt: new Date(now - 4 * day),
      },
      {
        status: "in-progress",
        note: "Desilting suction tanker scheduled for clearance.",
        updatedAt: new Date(now - 1 * day),
      },
    ],
    createdAt: new Date(now - 4 * day),
    updatedAt: new Date(now - 1 * day),
  },
  {
    referenceId: "CR-PTN-1006",
    title: "Road maintenance & damaged divider at Gandhi Maidan",
    description:
      "Cracked road divider curb and faded zebra crossing markings on the Ashok Rajpath side of Gandhi Maidan requiring resurfacing.",
    category: "Road Maintenance",
    priority: "medium",
    status: "resolved",
    images: [],
    createdByType: "anonymous",
    createdByName: "Citizen Demo (Patna)",
    isDemo: true,
    location: {
      type: "Point",
      coordinates: [85.1445, 25.6194],
      address: "Gandhi Maidan Marg, Ashok Rajpath, Patna, Bihar 800001",
    },
    statusHistory: [
      {
        status: "open",
        note: "Demo complaint logged for civic maintenance.",
        updatedAt: new Date(now - 11 * day),
      },
      {
        status: "in-progress",
        note: "Repair work initiated by local works division.",
        updatedAt: new Date(now - 7 * day),
      },
      {
        status: "resolved",
        note: "Curb repaired and road markings repainted.",
        updatedAt: new Date(now - 2 * day),
      },
    ],
    createdAt: new Date(now - 11 * day),
    updatedAt: new Date(now - 2 * day),
  },
];

let seededInProcess = false;

export async function ensureDemoIssuesSeeded() {
  if (seededInProcess) return;
  try {
    const count = await Issue.countDocuments();
    if (count === 0) {
      seededInProcess = true;
      await Issue.insertMany(DEMO_ISSUES_PATNA);
    }
  } catch (err) {
    console.error("Demo seed check skipped:", err);
  } finally {
    seededInProcess = false;
  }
}
