export const unit05MapViewBox = [200, 80, 560, 460];

const scenes = [
  ['living', 'Living Room', 'WING A_Flat_05_Living Room_Cam_01', 89, 76],
  ['living-alt', 'Living Room (View 2)', 'A Wing Flat_05_Living Room_Cam_02', 89, 44],
  ['passage', 'Living Passage', 'A Wing Flat_05_Living Passage', 62, 63],
  ['kitchen', 'Kitchen', 'A Wing Flat_05_Kitchen', 50, 50],
  ['bedroom', 'Master Bedroom', 'A Wing Flat_05_M. Bedroom', 30, 63],
  ['main-bath', 'Master Bathroom', 'A Wing Flat_05_M. Toilet', 29, 76],
  ['bath', 'Bathroom', 'A Wing Flat_05_Toilet', 50, 75],
];

export const unit05Rooms = scenes.map(([id, name, file, left, top]) => ({
  id,
  name,
  src: '/assets/residences/1bhk/' + encodeURIComponent(file + '.jpg'),
  cameraPosition: { left, top },
}));

const links = {
  living: [
    ['passage', 165.43552103490916, -10.602060218059698],
    ['living-alt', 85.79514243153726, -18.52069436985624],
  ],
  'living-alt': [
    ['living', -176.17181768206615, -19.63585508352483],
    ['passage', 125.86007067432195, -7.965645075914135],
  ],
  passage: [
    ['kitchen', 64.35313824124937, -18.576289082958272],
    ['bedroom', 90.69633490495764, -1.6339503748134785],
    ['bath', 111.78680991153553, -13.938654369524125],
    ['living', -118.82522816280783, -4.766717931470174],
    ['living-alt', -49.23857025708639, -15.928899707671501],
  ],
  kitchen: [
    ['bath', -83.7827518932174, -9.112693353537246],
    ['passage', -36.60574170148066, -11.576018635714961],
    ['bedroom', -129.25144072002604, -9.978826255117554],
  ],
  bedroom: [
    ['main-bath', -171.59019418892248, 8.871924029696896],
    ['passage', -111.28521999289907, -2.6438300545620854],
  ],
  'main-bath': [['bedroom', -107.7616510207892, 10.389214978128775]],
  bath: [['passage', -84.729592103149, -0.7109562700716827]],
};
const byId = new Map(unit05Rooms.map((room) => [room.id, room]));
export const unit05Pointers = Object.fromEntries(unit05Rooms.map(({ id, src }) => [
  src,
  links[id].map(([to, yaw, pitch]) => ({ to: byId.get(to).src, yaw, pitch })),
]));

const offsets = {
  living: 108,
  'living-alt': 338,
  passage: 264.593307979977,
  kitchen: 120.31921241897828,
  bedroom: 61.53166034790888,
  'main-bath': 297.7432464843058,
  bath: 310.48327146899766,
};

export const unit05Radar = Object.fromEntries(unit05Rooms.map(({ id, src, cameraPosition }) => [
  src, { ...cameraPosition, offset: offsets[id] },
]));
