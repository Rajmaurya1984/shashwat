export const jodi34MapViewBox = [50, 185, 910, 300];

// Radar offsets align each panorama heading with the room?s doors and windows on the plan.
const scenes = [
  ["Living Room", "WING A_Jodi Flat_03 & 04_Living Room", 50, 26, 270],
  ["Living Room TV", "WING A_Jodi Flat_03 & 04_Living Room_Tv", 57, 26, 70],
  [
    "Living Room Passage",
    "WING A_Jodi Flat_03 & 04_Living Room_Passage",
    38,
    18,
    0,
  ],
  [
    "Mandir Passage",
    "WING A_Jodi Flat_03 & 04_Living Room_Mandir_Passage",
    63,
    35,
    180,
  ],
  ["Kitchen", "WING A_Jodi Flat_03 & 04_Kitchen", 32, 35, 270],
  ["Study Room", "WING A_Jodi Flat_03 & 04_Study Room", 67, 50, 288],
  ["Kid's Bedroom", "WING A_Jodi Flat_03 & 04_Kids Bedroom", 77, 50, 260],
  ["Master Bedroom", "WING A_Jodi Flat_03 & 04_M Bedroom_Cam_01", 12, 49, 338],
  [
    "Master Bedroom (View 2)",
    "WING A_Jodi Flat_03 & 04_M Bedroom_Cam_02",
    23,
    38,
    306,
  ],
  ["Master Bathroom", "WING A_Jodi Flat_03 & 04_M.Bedroom Toilet", 9, 19, 104],
  ["Master Bedroom 2", "WING A_Jodi Flat_03 & 04_M.bedroom 02", 85, 35, 202],
  [
    "Master Bathroom 2",
    "WING A_Jodi Flat_03 & 04_M.bedroom 02 Toilet",
    91,
    19,
    100,
  ],
  ["Common Bathroom", "WING A_Jodi Flat_03 & 04_Common Toilet", 74, 17, 52],
];

export const jodi34Rooms = scenes.map(
  ([name, file, left, top, radarOffset]) => ({
    name,
    src: "/assets/residences/joldiFlat/" + encodeURI(file + ".jpg"),
    cameraPosition: { left, top },
    radarOffset,
  }),
);

const sourceByRoom = Object.fromEntries(
  jodi34Rooms.map(({ name, src }) => [name, src]),
);
const roomLinks = [
  [
    "Living Room TV",
    [
      ["Living Room", 159.64377984065374, -24.296767986922987],
      ["Mandir Passage", -13.082936472868665, -19.568882691638922],
    ],
  ],
  [
    "Living Room",
    [
      ["Living Room TV", 157.8319067678636, -22.304951996318177],
      ["Living Room Passage", -3.4588096247542968, -14.164701978338432],
    ],
  ],
  [
    "Living Room Passage",
    [
      ["Living Room", -85.21678964361696, -19.664023438538187],
      ["Kitchen", 177.79518536116188, -9.389010565822089],
      ["Master Bedroom (View 2)", 108.20503677203806, -5.328206973542861],
    ],
  ],
  [
    "Mandir Passage",
    [
      ["Study Room", 20.475610060129455, 2.086476691353703],
      ["Master Bedroom 2", 87.59065653693509, -3.8533282110256613],
      ["Common Bathroom", 103.16218994268117, -4.507892346233],
      ["Living Room TV", -100.62560864169824, -30.49828225575887],
      ["Kid's Bedroom", 78.14152899165559, -2.3533795311316577],
    ],
  ],
  [
    "Study Room",
    [["Mandir Passage", -90.72760712288641, 1.0369776102111137]],
  ],
  [
    "Kitchen",
    [["Living Room Passage", -137.22076786241428, -13.091271846591773]],
  ],
  [
    "Master Bedroom",
    [
      ["Master Bedroom (View 2)", -106.41902439914466, -27.207282157291406],
      ["Master Bathroom", 52.05618707058814, -7.944667696043924],
    ],
  ],
  [
    "Master Bedroom (View 2)",
    [
      ["Master Bedroom", 59.93859781971314, -14.693724907790257],
      ["Living Room Passage", -73.57788134869648, 3.375762354956726],
    ],
  ],
  [
    "Master Bathroom",
    [["Master Bedroom", -76.48318506373195, 0.8640159988189912]],
  ],
  [
    "Common Bathroom",
    [["Mandir Passage", -128.91912872962217, 12.230808203366799]],
  ],
  [
    "Master Bedroom 2",
    [
      ["Master Bathroom 2", 113.78238964207677, -5.600029548951112],
      ["Mandir Passage", -88.68303447876715, -2.3445906268877956],
    ],
  ],
  [
    "Master Bathroom 2",
    [["Master Bedroom 2", -112.77752005078266, 5.027087963399563]],
  ],
  [
    "Kid's Bedroom",
    [["Mandir Passage", -102.61235721679799, 3.8120370951584355]],
  ],
];

export const jodi34Pointers = Object.fromEntries(
  roomLinks.map(([room, links]) => [
    sourceByRoom[room],
    links.map(([destination, yaw, pitch]) => ({
      to: sourceByRoom[destination],
      yaw,
      pitch,
    })),
  ]),
);

export const jodi34Radar = Object.fromEntries(
  jodi34Rooms.map(({ src, cameraPosition, radarOffset }) => [
    src,
    { ...cameraPosition, offset: radarOffset },
  ]),
);
