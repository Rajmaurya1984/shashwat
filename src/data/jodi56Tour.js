export const jodi56MapViewBox = [76, 171, 865, 306];

// Name, image suffix, pin percentages, clockwise bearing of the image center.
// The mirrored Three.js sphere shows 75% of the image width at yaw zero.
const scenes = [
  ['Living Room', 'Living Room', 45, 68, 0],
  ['Living Room TV', 'Living Room_Tv', 38, 53, 180],
  ['Kitchen Passage', 'Living Room_Kitchen_passage', 61, 64, 90],
  ['Kitchen', 'Kitchen', 64, 49, 0],
  ['Master Bedroom', 'M.Bedroom', 86, 59, 52],
  ['Master Bathroom', 'M.Bedroom Toilet', 85, 80, 120],
  ['Master Bedroom 2', 'M.Bedroom 01', 21, 57, 270],
  ['Master Bathroom 2', 'M.Bedroom 01 Toilet', 14, 81, 270],
  ["Kid's Bedroom", 'Kids Bedroom', 74, 42, 0],
  ['Common Bathroom', 'Common Toilet', 71, 80, 180],
];

export const jodi56Rooms = scenes.map(([name, file, left, top, bearing]) => ({
  name,
  src: '/assets/residences/jodiFlat05&06/' + encodeURI('WING A_Jodi Flat_05 & 06_' + file + '.jpg'),
  cameraPosition: { left, top },
  startYaw: 90,
  radarOffset: (bearing + 90) % 360,
}));

export const jodi56Radar = Object.fromEntries(jodi56Rooms.map(({ src, cameraPosition, radarOffset }) => [
  src, { ...cameraPosition, offset: radarOffset },
]));

// Destination, yaw and pitch in degrees from the pointer editor.
const sources = Object.fromEntries(jodi56Rooms.map(({ name, src }) => [name, src]));
const links = {
  "Living Room": [
    ["Living Room TV", 126, -25],
    ["Kitchen Passage", 23.400000000000006, -15],
    ["Master Bedroom 2", 160.65172092767762, -4.261029086744599],
  ],
  "Living Room TV": [
    ["Living Room", 154.8, -24],
    ["Kitchen Passage", 183.6, -12],
    ["Master Bedroom 2", -26.100000000000023, -11],
  ],
  "Kitchen Passage": [
    ["Living Room", -81, -19],
    ["Kitchen", 167.85, -22],
    ["Kid's Bedroom", 104.85, -9],
    ["Master Bedroom", 89.55000000000001, -7],
    ["Common Bathroom", 72.9, -11],
  ],
  "Kitchen": [
    ["Kitchen Passage", -85.5, -24],
  ],
  "Master Bedroom": [
    ["Kitchen Passage", -85.05225035484388, -12.598193540356265],
    ["Master Bathroom", 10.689193613880413, -6.638223099861093],
  ],
  "Master Bathroom": [
    ["Master Bedroom", 270, -17],
  ],
  "Master Bedroom 2": [
    ["Master Bathroom 2", 126.04073198228456, -8.674651786195408],
    ["Living Room", -94.05419421765774, -8.829975087944895],
  ],
  "Master Bathroom 2": [
    ["Master Bedroom 2", 256.5, -17],
  ],
  "Kid's Bedroom": [
    ["Kitchen Passage", -73.35000000000002, -16],
  ],
  "Common Bathroom": [
    ["Kitchen Passage", -52.962695814517225, -6.524924448430689],
  ],
};

export const jodi56Pointers = Object.fromEntries(Object.entries(links).map(([name, targets]) => [
  sources[name], targets.map(([destination, yaw, pitch]) => ({ to: sources[destination], yaw, pitch })),
]));
