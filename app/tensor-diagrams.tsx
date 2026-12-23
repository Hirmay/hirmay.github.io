'use client';

import { useEffect, useState } from 'react';
import { reducedMotion } from './scroll';
import { useWidth } from './use-width';
import { Pause, Play, RotateCcw } from 'lucide-react';

const updateSteps = [
  {
    label: 'Read charges',
    title: 'Read the old prefix charges.',
    description: 'The endpoint signs use the parity accumulated before each endpoint. These charges must be read before changing the interval.',
  },
  {
    label: 'Apply endpoints',
    title: 'Apply the endpoint maps and signs.',
    description: 'The two endpoint tensors receive the local maps and the signs from the old prefix charges. No numerical parity string is applied to the tensors in between.',
  },
  {
    label: 'Flip the interval',
    title: 'Flip the virtual charges between the endpoints.',
    description: 'Every bond between the endpoints changes parity. After the right endpoint the charge is as before, and the middle tensors keep their numbers.',
  },
];

export function ChargeFlowDiagram() {
  const [playhead, setPlayhead] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [sequence, setSequence] = useState(0);
  const [touched, setTouched] = useState(false);
  const [ref, width] = useWidth<HTMLDivElement>(1040);
  const small = width < 640;
  // Centres of the two endpoints and of the middle tensor, and the ends of the chain.
  const g = small ? { w: 480, l: 6, a: 90, m: 240, b: 390, r: 474 } : { w: 1040, l: 44, a: 256, m: 520, b: 784, r: 996 };
  const signB = small ? g.b - 104 : g.b + 13;
  const step = Math.min(updateSteps.length - 1, Math.floor(playhead));
  const completed = playhead >= updateSteps.length;
  const playbackLabel = playing ? 'Pause update' : completed ? 'Replay update' : playhead > 0 ? 'Resume update' : 'Play update';

  useEffect(() => {
    if (!playing) return;
    let previous = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const elapsed = (now - previous) / 2200;
      previous = now;
      setPlayhead((position) => Math.min(updateSteps.length, position + elapsed));
    }, 50);
    return () => window.clearInterval(timer);
  }, [playing]);

  // Plays once by itself when most of the drawing is in view. The button pauses it.
  useEffect(() => {
    if (touched || reducedMotion() || !ref.current) return;
    const watch = new IntersectionObserver(([seen]) => {
      if (!seen.isIntersecting) return;
      watch.disconnect();
      setPlaying(true);
    }, { threshold: 0.7 });
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [ref, touched]);

  useEffect(() => {
    if (completed) setPlaying(false);
  }, [completed]);

  function togglePlayback() {
    setTouched(true);
    if (playing) {
      setPlaying(false);
      return;
    }
    if (completed) setPlayhead(0);
    setSequence(sequence + 1);
    setPlaying(true);
  }

  function selectStep(index: number) {
    setTouched(true);
    setPlaying(false);
    setPlayhead(index);
    setSequence(sequence + 1);
  }

  return (
    <figure className="charge-diagram" data-step={step} data-playing={playing}>
      <div className="diagram-heading">
        <span>One long-range term, step by step</span>
      </div>
      <div className="diagram-toolbar">
        <button className="play-update" type="button" onClick={togglePlayback} aria-label={playbackLabel}>
          {playing ? <Pause size={16} aria-hidden="true" /> : completed ? <RotateCcw size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          {playing ? 'Pause' : completed ? 'Replay update' : playhead > 0 ? 'Resume' : 'Play update'}
        </button>
        <div className="diagram-steps" role="group" aria-label="Explore the Majorana update">
          {updateSteps.map((item, index) => (
            <button
              key={item.label}
              type="button"
              aria-pressed={step === index}
              aria-controls="charge-flow-panel"
              data-passed={index < step}
              onClick={() => selectStep(index)}
            >
              <span aria-hidden="true">{index + 1}</span>
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className="walkthrough-progress" aria-hidden="true">
        <span style={{ width:`${playhead / updateSteps.length * 100}%`}} />
      </div>
      <div className="diagram-scroll" ref={ref}>
        <svg viewBox={`0 0 ${g.w} 360`} data-small={small} role="img" aria-labelledby="charge-flow-title charge-flow-description">
          <title id="charge-flow-title">Virtual charge flow through a long-range MPS update</title>
          <desc id="charge-flow-description">{updateSteps[step].title} {updateSteps[step].description}</desc>
          <defs>
            <pattern id="paper-dots" width="18" height="18" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.2" className="diagram-dot" />
            </pattern>
            <marker id="charge-arrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" className="arrow-head" />
            </marker>
          </defs>
          <rect width={g.w} height="360" fill="url(#paper-dots)" opacity="0.52" />
          <path className="diagram-bond" d={`M${g.l} 205H${g.a - 32}`} />
          <path className={`diagram-bond interval-bond${step === 2 ? ' toggled' : ''}`} d={`M${g.a + 32} 205H${g.m - 32}`} />
          <path className={`diagram-bond interval-bond${step === 2 ? ' toggled' : ''}`} d={`M${g.m + 32} 205H${g.b - 32}`} />
          <path className="diagram-bond" d={`M${g.b + 32} 205H${g.r}`} />
          <text className="bond-copy active" x={(g.a + g.m) / 2} y={small ? 164 : 178}>{step === 2 ? 'Q₁ ⊕ 1' : 'Q₁'}</text>
          <text className="bond-copy active" x={(g.m + g.b) / 2} y={small ? 164 : 178}>{step === 2 ? 'Q₂ ⊕ 1' : 'Q₂'}</text>
          {!small && <text className="bond-copy" x="119" y="180">unchanged</text>}
          {!small && <text className="bond-copy" x="904" y="180">{step === 2 ? 'restored' : 'unchanged'}</text>}

          <g className="phase-visual" key={`${sequence}-${step}`} aria-hidden="true">
            {step === 0 && <>
              <path className="signal-trace" pathLength="100" d={`M${g.l} 205 L${g.a - 32} 205`} />
              <path className="signal-trace delayed" pathLength="100" d={`M${g.m + 32} 205 L${g.b - 32} 205`} />
              <rect className="sign-highlight" x={g.a + 13} y="110" width="91" height="34" rx="3" />
              <rect className="sign-highlight" x={signB} y="110" width="91" height="34" rx="3" />
            </>}
            {step === 1 && <>
              <path className="signal-trace" pathLength="100" d={`M${g.a} 99 L${g.a} 170`} />
              <path className="signal-trace delayed" pathLength="100" d={`M${g.b} 99 L${g.b} 170`} />
              <circle className="phase-halo" cx={g.a} cy="205" r="46" />
              <circle className="phase-halo delayed" cx={g.b} cy="205" r="46" />
            </>}
            {step === 2 && <>
              <path className="signal-trace interval-signal" pathLength="100" d={`M${g.a + 32} 205 L${g.b - 32} 205`} />
              <path className="interval-bracket" pathLength="100" d={`M${g.a + 32} 259 V272 H${g.b - 32} V259`} />
              {!small && <text className="interval-status" x={g.m} y="142">charges flipped, numbers unchanged</text>}
            </>}
          </g>

          <rect className="diagram-tensor endpoint-tensor" x={g.a - 32} y="173" width="64" height="64" rx="3" />
          <rect className="diagram-tensor middle" x={g.m - 32} y="173" width="64" height="64" rx="3" />
          <rect className="diagram-tensor endpoint-tensor" x={g.b - 32} y="173" width="64" height="64" rx="3" />
          <text className="tensor-copy" x={g.a} y="212">A<tspan baselineShift="super" fontSize="14">[i]</tspan></text>
          <text className="tensor-copy dots" x={g.m} y="210">⋯</text>
          <text className="tensor-copy" x={g.b} y="212">A<tspan baselineShift="super" fontSize="14">[j]</tspan></text>

          <g className="endpoint-maps">
            <circle className="endpoint-node" cx={g.a} cy="66" r="31" />
            <circle className="endpoint-node" cx={g.b} cy="66" r="31" />
            <text className="endpoint-copy" x={g.a} y="73">ℓ<tspan baselineShift="sub" fontSize="14">a</tspan></text>
            <text className="endpoint-copy" x={g.b} y="73">ℓ<tspan baselineShift="sub" fontSize="14">b</tspan></text>
            <path className="endpoint-flow" markerEnd="url(#charge-arrow)" d={`M${g.a} 99 V164`} />
            <path className="endpoint-flow" markerEnd="url(#charge-arrow)" d={`M${g.b} 99 V164`} />
          </g>
          <g className="prefix-signs">
            <text className="sign-copy" x={g.a + 20} y="134">(−1)<tspan baselineShift="super" fontSize="13">Q</tspan><tspan baselineShift="super" fontSize="10">i−1</tspan></text>
            <text className="sign-copy" x={signB + 7} y="134">(−1)<tspan baselineShift="super" fontSize="13">Q</tspan><tspan baselineShift="super" fontSize="10">j−1</tspan></text>
            {!small && step !== 2 && <text className="prefix-note" x={g.m} y="132">signs from the old charges</text>}
          </g>
          {[g.a, g.m, g.b].map((x, index) => (
            <g key={x}>
              <path className="physical-leg" d={`M${x} 237V302`} />
              <text className="physical-copy" x={x} y="327">s<tspan baselineShift="sub" fontSize="12">{'ikj'[index]}</tspan></text>
            </g>
          ))}
        </svg>
      </div>
      <figcaption id="charge-flow-panel" aria-live={touched ? 'polite' : 'off'} aria-atomic="true">
        <span className="stage-caption" key={step}><strong>{updateSteps[step].title}</strong> {updateSteps[step].description}</span>
      </figcaption>
    </figure>
  );
}
