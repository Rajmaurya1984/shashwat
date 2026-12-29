// Share decoded images between the route that preloads them and the viewer.
const standardImages = new Map();
const floorImages = new Map();

const floorPath = '/assets/plans/360/';
const isFloorPanorama = (url) => url.startsWith(floorPath);
const compactFloor = (url) => url.replace(floorPath, floorPath + 'web/');

function preferredFloor(url) {
  // A 14400 × 7200 original needs about 396 MiB just for decoded pixels.
  return window.matchMedia('(pointer: coarse), (max-width: 1024px)').matches ||
    navigator.deviceMemory <= 4 ? compactFloor(url) : url;
}

export function preloadPanorama(url) {
  if (!isFloorPanorama(url)) return loadPanorama(url, 'low');
  // Warm the browser cache without decoding multiple full-resolution floor images.
  return fetch(preferredFloor(url), { cache: 'force-cache', priority: 'low' }).then((response) => response.blob()).catch(() => {});
}

export function loadPanorama(url, priority = 'high') {
  const floor = isFloorPanorama(url);
  const images = floor ? floorImages : standardImages;
  const limit = floor ? 1 : 8;
  const cached = images.get(url);
  if (cached) {
    if (priority === 'high') cached.image.fetchPriority = 'high';
    images.delete(url);
    images.set(url, cached);
    return cached.ready;
  }

  const image = new Image();
  image.fetchPriority = priority;
  image.src = floor ? preferredFloor(url) : url;
  const decoded = image.decode().catch((error) => {
    if (!floor) throw error;
    // Fall back to the smaller asset, or retry it once on mobile.
    image.src = compactFloor(url);
    return image.decode();
  });
  const entry = { image, ready: decoded.then(() => image, () => {
    if (images.get(url) === entry) images.delete(url);
    return null;
  }) };
  images.set(url, entry);
  if (images.size > limit) images.delete(images.keys().next().value);
  return entry.ready;
}
