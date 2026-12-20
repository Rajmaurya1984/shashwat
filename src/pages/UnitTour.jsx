import { useEffect, useRef, useState } from 'react';
import PanoViewer from '../components/panorama/PanoViewer.jsx';
import { UNIT_04_MAP_VIEWBOX, UNIT_04_ROOMS, unit04RoomSrc, LIGHTS, UNIT_VIEW_YAW, UNITS, UNIT_FACING, currentFloorLight, ordinal, unitViewOf, viewSrc } from './floorData.js';
import { normalizeBearing, unit04Pointers, unit04Radar } from '../data/unit04Tour.js';
import { unit05MapViewBox, unit05Rooms, unit05Pointers, unit05Radar } from '../data/unit05Tour.js';
import { jodi34MapViewBox, jodi34Rooms, jodi34Pointers, jodi34Radar } from '../data/jodi34Tour.js';
import { jodi56MapViewBox, jodi56Rooms, jodi56Radar, jodi56Pointers } from '../data/jodi56Tour.js';
import './unit04-tour.css';

export const tours = {
  u4: { label: 'Unit 04', rooms: UNIT_04_ROOMS, viewBox: UNIT_04_MAP_VIEWBOX, pointers: unit04Pointers, radar: unit04Radar },
  u5: { label: 'Unit 05', rooms: unit05Rooms, viewBox: unit05MapViewBox, pointers: unit05Pointers, radar: unit05Radar },
  j34: { label: 'Units 03 & 04 Jodi Flat', rooms: jodi34Rooms, viewBox: jodi34MapViewBox, pointers: jodi34Pointers, radar: jodi34Radar },
  j56: { label: 'Units 05 & 06 Jodi Flat', rooms: jodi56Rooms, viewBox: jodi56MapViewBox, pointers: jodi56Pointers, radar: jodi56Radar },
};
for (const tour of Object.values(tours)) {
  tour.panoramas = tour.rooms.map(({ src }) => src);
}
const emptyDraft = { pointers: {}, radar: {} };
const exteriorPanoramas = new WeakMap();

function exteriorSources(view) {
  if (!exteriorPanoramas.has(view)) exteriorPanoramas.set(view, LIGHTS.map(({ id }) => viewSrc(view, id)));
  return exteriorPanoramas.get(view);
}

function readDraft(storageKey, defaultPointers, unitId) {
  const currentSource = (src) => {
    if (typeof src !== 'string') return src;
    if (unitId === 'j34') {
      return src.replace('Jodi%20Fla_03', 'Jodi%20Flat_03')
        .replace('/residences/joldiFlat/Jodi%20Flat_3%20&%204_Living%20Room',
        '/residences/joldiFlat/WING%20A_Jodi%20Flat_03%20&%2004_Living%20Room');
    }
    return unitId === 'u4'
      ? src.replace('/residences/1bhk/WING%20A_Flat_04_', '/residences/2bhk/WING%20A_Flat_04_')
        .replace(/^\/assets\/residences\/2bhk\/WING%20A_Flat_04_Living%20Room\.jpg$/, unit04RoomSrc('Living Room'))
      : src;
  };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    const radar = Object.fromEntries(Object.entries(saved?.radar ?? {}).flatMap(([src, placement]) => {
      if (!placement) return [];
      // Older drafts stored percentages of the original, uncropped image.
      const left = saved.version >= 3 ? placement.left : (placement.x - 12) / .75;
      const top = saved.version >= 3 ? placement.top : (placement.y - 16) / .63;
      if (!Number.isFinite(left) || !Number.isFinite(top)) return [];
      const offset = Number.isFinite(placement.offset) ? normalizeBearing(placement.offset) : undefined;
      const source = currentSource(src);
      // Older exports could save the previous default as a room's offset.
      const previousOffsets = unitId === 'u5' && source === unit05Rooms.find(room => room.id === 'passage').src ? [264.593307979977] :
        unitId !== 'u4' ? [] :
        source === unit04RoomSrc('Kids Bedroom') ? [45.48310541583629] :
        source === unit04RoomSrc('Living Room') ? [1.8374064196282234, 176.79533624237635] :
        source === unit04RoomSrc('Living Room (View 2)') ? [0, 263.51521572938285] : [];
      const oldRoomOffset = previousOffsets.some((value) => Math.abs(offset - value) < 1e-10);
      // Earlier Jodi drafts exported zero for every unaligned room.
      const oldJodiOffset = unitId === 'j34' && saved.version < 4 && offset === 0;
      return [[source, { left, top, offset: oldRoomOffset || oldJodiOffset ? undefined : offset }]];
    }));
    const pointers = Object.fromEntries(Object.entries(saved?.pointers ?? {}).flatMap(([src, links]) => {
      if (!Array.isArray(links)) return [];
      const validLinks = links.filter((link) => link && Number.isFinite(link.yaw) && Number.isFinite(link.pitch))
        .map((link) => ({ ...link, to: currentSource(link.to) }));
      if (unitId === 'u4') {
        const source = currentSource(src);
        const oldYaw = source === unit04RoomSrc('Kids Bedroom') ? -0.8811600077708592
          : source === unit04RoomSrc('Living Room') ? 11.705120740270667 : null;
        const passage = unit04RoomSrc('Living Passage');
        const original = validLinks.find(link => link.to === passage && link.yaw === oldYaw);
        if (original) Object.assign(original, defaultPointers[source].find(link => link.to === passage));
      }
      // Correct the original passage destination in saved Jodi 03 & 04 drafts too.
      if (unitId === 'j34' && currentSource(src).endsWith('_Living%20Room_Passage.jpg')) {
        for (const link of validLinks) {
          if (!link.to.endsWith('_M%20Bedroom_Cam_01.jpg')) continue;
          const corrected = defaultPointers[currentSource(src)]?.find(item => item.yaw === link.yaw && item.pitch === link.pitch);
          if (corrected) link.to = corrected.to;
        }
      }
      if (saved.version >= 2) return [[currentSource(src), validLinks]];
      const missingLinks = (defaultPointers[currentSource(src)] ?? []).filter(({ to }) => !validLinks.some((link) => link.to === to));
      return [[currentSource(src), [...validLinks, ...missingLinks]]];
    }));
    return { pointers, radar };
  } catch {
    return emptyDraft;
  }
}

export default function UnitTour({ unitId = 'u4', plan, floor = 20, startOutside = false, onClose }) {
  const { label, rooms, viewBox, panoramas, pointers: defaultPointers, radar: defaultRadar } = tours[unitId];
  const [, , mapWidth, mapHeight] = viewBox;
  const isJodi = unitId.startsWith('j');
  const storageKey = isJodi
    ? 'shashwat-jodi-' + unitId.slice(1) + '-tour'
    : 'shashwat-unit-' + unitId.slice(1).padStart(2, '0') + '-tour';
  const dialog = useRef(null);
  const cone = useRef(null);
  const cameraHeading = useRef(0);
  const [room, setRoom] = useState(rooms[0]);
  const [arrivalYaw, setArrivalYaw] = useState(rooms[0].startYaw ?? 0);
  const [active, setActive] = useState(null);
  const [error, setError] = useState('');
  const [draft] = useState(() => readDraft(storageKey, defaultPointers, unitId));
  const [outside, setOutside] = useState(startOutside);
  const [light, setLight] = useState(currentFloorLight);
  const [outReady, setOutReady] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const roomList = useRef(null);
  useEffect(() => { roomList.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }, [room]);
  const out = unitViewOf(floor);
  const outCone = useRef(null);
  const unit = UNITS.find(item => item.id === unitId);
  function outRadar(heading, fov) {
    if (!outCone.current) return;
    const bearing = (unit?.planFacing ?? UNIT_FACING[unitId]) + heading + UNIT_VIEW_YAW[unitId];
    outCone.current.style.setProperty('--radar-bearing', bearing + 'deg');
    outCone.current.style.setProperty('--radar-fov', fov + 'deg');
  }

  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);

  const pointers = { ...defaultPointers, ...draft.pointers };
  const radar = Object.fromEntries(rooms.map(({ src }) => {
    const saved = draft.radar[src];
    const fallback = defaultRadar[src];
    return [src, saved ? { ...saved, offset: saved.offset ?? fallback.offset } : fallback];
  }));
  const currentPointers = pointers[active?.src] ?? [];
  const position = active && radar[active.src];
  const hotspots = active === room && !error
    ? currentPointers.flatMap(({ to, yaw, pitch }) => {
        const destination = rooms.find(({ src }) => src === to);
        return destination ? [{ yaw, pitch, label: destination.name, onClick: () => selectRoom(destination, true) }] : [];
      }) : [];

  function selectRoom(next, throughHotspot = false) {
    if (next === room) return;
    const returnLink = unitId === 'j34' && throughHotspot
      ? pointers[next.src]?.find(({ to }) => to === room.src)
      : undefined;
    // The return hotspot points back through the doorway. Face into the destination.
    setArrivalYaw(returnLink ? normalizeBearing(returnLink.yaw + 180) : (next.startYaw ?? 0));
    setError('');
    setRoom(next);
  }

  function updateRadar(heading, fov) {
    cameraHeading.current = normalizeBearing(heading);
    if (!cone.current) return;
    const bearing = normalizeBearing(cameraHeading.current + (position?.offset ?? 0));
    cone.current.style.setProperty('--radar-bearing', bearing + 'deg');
    cone.current.style.setProperty('--radar-fov', fov + 'deg');
  }

  return (
    <dialog ref={dialog} className={isJodi ? 'fp-flat-tour fp-flat-tour-jodi' : 'fp-flat-tour'} aria-label={label + ' flat tour'}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onKeyDown={(event) => event.stopPropagation()}>
      {outside && <section className="unit-view unit-outside" aria-label={'View from ' + label + ', ' + out.label}>
        <PanoViewer src={viewSrc(out, light)} preload={exteriorSources(out)}
          startYaw={UNIT_VIEW_YAW[unitId]} autoRotate={1.2}
          onView={outRadar} onReady={() => setOutReady(true)} onError={() => setOutReady(true)} />
        <aside className="unit-out-map" aria-label="Where you are looking">
          <div className="unit-out-key">
            <img src={plan} alt={label + ' plan'} />
            <span className="unit-radar" style={unitId === 'u5' ? { left: '77%', top: '45%' } : { left: '49%', top: '53%' }}><i ref={outCone} /></span>
          </div>
          <p>{label}</p>
        </aside>
        {!outReady && <p className="unit-status" role="status">Loading the view…</p>}
        <div className="unit-out-head"><span>View from {label}</span><b>{ordinal(floor)} floor</b>
          {out.floor !== floor && <em>Shot from the {out.label}, the nearest height</em>}</div>
        <div className="unit-light" role="radiogroup" aria-label="Time of day">
          {LIGHTS.map((l) => <button key={l.id} type="button" role="radio" aria-checked={l.id === light}
            onClick={() => setLight(l.id)}>{l.label}</button>)}
        </div>
      </section>}
      <section className="unit-view" hidden={outside} aria-label={room.name + ' 360° panorama'}>
        <PanoViewer sceneMotion resetViewOnSceneChange={isJodi} startYaw={arrivalYaw}
          startFov={95} src={room.src} preload={panoramas} autoRotate={3}
          hotspots={hotspots} onView={updateRadar}
          onReady={() => setActive(room)}
          onError={() => setError(room.name + ' could not be loaded.')} />
      </section>
      <div className="unit-controls" hidden={outside}>
        <button className="unit-back" type="button" aria-label="Back to floor plan" onClick={onClose}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13 8H3m4-4L3 8l4 4" /></svg>
          Back
        </button>
        <nav className="unit-room-menu" aria-label="Explore rooms">
          <ul className="unit-room-list" ref={roomList}>
            {rooms.map((item) => (
              <li key={item.src}>
                <button type="button" aria-pressed={item === room} onClick={() => selectRoom(item)}>
                  {item.name}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <aside hidden={outside} className={'unit-map-panel unit-room-map' + (mapOpen ? ' open' : '')} aria-label={label + ' room map'}>
        <button type="button" className="unit-map-toggle" aria-expanded={mapOpen} onClick={() => setMapOpen((v) => !v)}>
          {mapOpen ? 'Close map' : 'Map'}
        </button>
        <div className="unit-map" style={{ aspectRatio: mapWidth / mapHeight }}
          onClick={() => { if (!mapOpen && matchMedia('(max-width: 700px)').matches) setMapOpen(true); }}>
          <svg className="unit-map-drawing" viewBox={viewBox.join(' ')} role="img" aria-label={label + ' floor plan'}>
            <image href={plan} width="1000" height="707" />
          </svg>
          {position && <span className="unit-radar" aria-hidden="true"
            style={{ left: position.left + '%', top: position.top + '%' }}>
            <i ref={cone} style={{ '--radar-bearing': normalizeBearing(cameraHeading.current + (position.offset ?? 0)) + 'deg' }} />
          </span>}
          {rooms.map((item) => {
            const pin = radar[item.src];
            return <button key={item.src} className="unit-pin" type="button"
              aria-label={'Explore ' + item.name} aria-pressed={item === (active ?? room)}
              style={{ left: pin.left + '%', top: pin.top + '%' }} onClick={() => selectRoom(item)}>
              <span className="unit-pin-label" aria-hidden="true">{item.name}</span>
            </button>;
          })}
        </div>
      </aside>
      {!active && !error && <p className="unit-status" role="status">Loading room…</p>}
      {error && <p className="unit-status" role="alert">{error}</p>}
    </dialog>
  );
}
