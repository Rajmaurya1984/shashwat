export const jodi56MapViewBox = [76, 171, 865, 306];

const scenes = [
  ['Master Bedroom', 'M.Bedroom', 19, 47],
  ["Kid's Bedroom", 'Kids Bedroom', 77, 32],
  ['Master Bathroom', 'M.Bedroom Toilet', 11, 82],
  ['Master Bathroom 2', 'M.Bedroom 01 Toilet', 80, 82],
  ['Common Bathroom', 'Common Toilet', 68, 82],
];

export const jodi56Rooms = scenes.map(([name, file, left, top]) => ({
  name,
  src: '/assets/residences/jodiFlat05&06/' + encodeURI('WING A_Jodi Flat_05 & 06_' + file + '.jpg'),
  cameraPosition: { left, top },
}));

export const jodi56Radar = Object.fromEntries(jodi56Rooms.map(({ src, cameraPosition }) => [
  src, { ...cameraPosition, offset: 0 },
]));
