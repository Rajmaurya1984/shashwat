import { UNIT_04_ROOMS, unit04RoomSrc } from '../pages/floorData.js';

export function normalizeBearing(degrees) {
  return ((degrees % 360) + 360) % 360;
}

const roomLinks = {
  'Living Room': [
    ['Living Passage', 7.2, -5],
    ['Living Room (View 2)', 86.79533624237635, -20.11084058180026],
  ],
  'Living Room (View 2)': [
    ['Living Room', -6.484784270617152, -15.703491846589733],
    ['Living Passage', 49.90962648761247, -9.766385689950152],
  ],
  'Living Passage': [
    ['Living Room', -70.92687544497235, -5.504983655623286],
    ['Kids Bedroom', 103.11961773822053, -5.449228548095574],
    ['M_Bedroom', 90.90936247778924, 2.896401599231405],
    ['Toilet', 71.55183560141356, -3.804882136978153],
    ['Kitchen', 166.4505308548763, -15.970672939588752],
  ],
  'Kids Bedroom': [
    ['Living Passage', -97, -5],
  ],
  M_Bedroom: [
    ['Living Passage', -90.76717103759971, -5.6839830121469035],
    ['M Toilet', 65.46937188544851, 1.5977154641000726],
  ],
  'M Toilet': [
    ['M_Bedroom', -91.98756119185593, 6.4301558173661],
  ],
  Toilet: [
    ['Living Passage', -82.3709376760849, 17.44471272844392],
  ],
  Kitchen: [
    ['Toilet', -47.459738926895994, -2.6313472994306526],
    ['Living Passage', -124.93799994807671, -14.705597533700592],
  ],
};

export const unit04Pointers = Object.fromEntries(Object.entries(roomLinks).map(([room, links]) => [
  unit04RoomSrc(room),
  links.map(([to, yaw, pitch]) => ({ to: unit04RoomSrc(to), yaw, pitch })),
]));

const offsets = {
  // Match the living-room views to the entry door, window, and passage on the plan.
  [unit04RoomSrc('Living Room')]: 274.2,
  [unit04RoomSrc('Living Room (View 2)')]: 356.8,
  [unit04RoomSrc('Living Passage')]: 26.268648259585916,
  [unit04RoomSrc('Kitchen')]: 265.084089883547,
  [unit04RoomSrc('M_Bedroom')]: 350.73758122029835,
  [unit04RoomSrc('Kids Bedroom')]: 270,
  [unit04RoomSrc('M Toilet')]: 72.1007344487009,
  [unit04RoomSrc('Toilet')]: 43.66467957903683,
};

export const unit04Radar = Object.fromEntries(UNIT_04_ROOMS.map(({ src, cameraPosition }) => [
  src, { ...cameraPosition, offset: offsets[src] },
]));
