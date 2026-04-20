export const projectMeta = {
  courseName: "Networks and Complexes",
  studentName: "Susmita R, BTech 4th year, Department of Chemical Engineering",
  professorName: "Prof.Udit Bhatia",
  rollNumber: "22110265",
  subtitle: "Interactive LPG Trade Network Analysis and Geospatial Visualization",
  description:
    "This project analyzes directed trade relationships between countries using network science metrics and geospatial overlays. The interface combines exporter rankings, centrality analysis, resilience simulations, and recovery insights for presentation-ready exploration.",
};

export const dataSourceConfig = {
  defaultCsvPath: "/trade-data.csv",
  mapProvider: {
    name: "Leaflet + OpenStreetMap",
    tileUrl: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  },
};

export const expectedSchema = [
  {
    field: "reporterISO",
    required: true,
    description: "ISO-3 code for the reporting country.",
  },
  {
    field: "reporterDesc",
    required: true,
    description: "Readable reporter country name.",
  },
  {
    field: "partnerISO",
    required: true,
    description: "ISO-3 code for the trade partner country.",
  },
  {
    field: "partnerDesc",
    required: true,
    description: "Readable partner country name.",
  },
  {
    field: "flowCode / flowDesc",
    required: true,
    description: "Trade direction. Export rows become source -> target.",
  },
  {
    field: "primaryValue",
    required: true,
    description: "Primary trade value used as the edge weight.",
  },
  {
    field: "fobvalue / cifvalue",
    required: false,
    description: "Fallback numeric trade value fields when primaryValue is missing.",
  },
  {
    field: "cmdCode / cmdDesc",
    required: false,
    description: "Commodity metadata displayed in edge tooltips and descriptions.",
  },
  {
    field: "refYear / period",
    required: false,
    description: "Time metadata shown in the dataset summary.",
  },
  {
    field: "latitude / longitude",
    required: false,
    description:
      "Not present in the provided CSV; map coordinates are supplied through an ISO-based centroid lookup.",
  },
];
