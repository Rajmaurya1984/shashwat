import { useState } from 'react';
import { JODI, UNITS } from './floorData.js';
import UnitTour, { tours } from './UnitTour.jsx';
import Img from '../components/ui/Img.jsx';

const A = (p) => '/assets/residences/' + p;

const HOMES = [
  { unitId: 'u5', name: '1 BHK Residence', img: A('bedroom.jpg') },
  { unitId: 'u4', name: '2 BHK Residence', img: A('living.jpg') },
  ...['j34', 'j56'].map((unitId) => ({ unitId, name: tours[unitId].label, img: tours[unitId].rooms[0].src })),
];
const TOURED_HOMES = [...UNITS, ...JODI];
const TOUR_FLOOR = 20;

export default function Residences() {
  const [tour, setTour] = useState(null);
  const plan = tour && TOURED_HOMES.find(({ id }) => id === tour)?.plan;

  return (
    <div className="page plum-bg homes">
      <div className="homes-in">
        <div className="eyebrow homes-orn rise">The Residences</div>
        <h1 className="title homes-title rise d1">Step inside your home</h1>
        <div className="script homes-tag rise d1">Choose a residence to begin</div>

        <div className="homes-grid">
          {HOMES.map((h, k) => (
            <article key={h.unitId} className={'home-card rise d' + Math.min(k + 2, 4)}>
              <button className="home-pic" onClick={() => setTour(h.unitId)} aria-label={'Start ' + h.name + ' tour'}>
                <Img src={h.img} alt={h.name} />
              </button>
              <h2 className="home-name">{h.name}</h2>
              <div className="home-sub">360° Virtual Tour</div>
              <button className="cta" onClick={() => setTour(h.unitId)}>Start tour</button>
            </article>
          ))}
        </div>
      </div>

      {tour && <UnitTour unitId={tour} plan={plan} floor={TOUR_FLOOR} onClose={() => setTour(null)} />}
    </div>
  );
}
