import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { amenityHotspots } from '../data/amenityHotspots.js';
import { project } from '../data/project.js';
import { centreOf } from '../menu/trefoilPortal.js';
import { useTransition } from '../lib/transition.jsx';
import Img from '../components/ui/Img.jsx';
import PanoViewer from '../components/panorama/PanoViewer.jsx';
import './amenities.css';

const STORAGE_KEY = 'shashwat-amenity-pointer-drafts';
const items = project.amenities.items;
const scenes = items.filter((item) => item.pano);

function readPointers() {
  try {
    return { ...amenityHotspots, ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') };
  } catch {
    return amenityHotspots;
  }
}

export default function AmenityView() {
  const { id } = useParams();
  if (id === 'lobby') return <Navigate to="/lobby/360" replace />;
  if (id === 'gym-3') return <Navigate to="/amenities/gym" replace />;
  const amenity = items.find((item) => item.id === id) ?? items[0];
  return <AmenityScene amenity={amenity} />;
}

function AmenityScene({ amenity }) {
  const { go } = useTransition();
  const [pointers] = useState(readPointers);
  const scenePointers = (pointers[amenity.id] ?? []).filter(({ to }) => scenes.some((scene) => scene.id === to));
  const hotspots = scenePointers.map(({ to, yaw, pitch }) => ({
    label: scenes.find((scene) => scene.id === to).name,
    yaw,
    pitch,
    onClick: (event) => go('/amenities/' + to, centreOf(event.currentTarget)),
  }));

  return (
    <div className="page" aria-label={amenity.name} style={{ background: '#12040a' }}>
      {amenity.pano
        ? <PanoViewer sceneMotion startFov={95} src={amenity.pano} fallback={amenity.image ?? amenity.pano} hotspots={hotspots}
            autoRotate={0} />
        : <div className="pan-still"><Img src={amenity.image} alt={amenity.name} /></div>}
      <div className="view-shade" />
      <div className="amenity-tour-menu">
        <Link className="amenity-tour-menu__back" to="/amenities">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
          Back to The E-Deck
        </Link>
        <nav aria-label="E-Deck amenities">
          <ul>
            {items.map((scene) => (
              <li key={scene.id}>
                <Link to={'/amenities/' + scene.id}
                  aria-current={scene.id === amenity.id ? 'page' : undefined}>
                  {scene.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
