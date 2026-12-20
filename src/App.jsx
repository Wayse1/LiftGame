import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { generateQuestion, themeForFloor } from './gameLogic';

const floors = Array.from({ length: 51 }, (_, i) => i).reverse();

function useGameSound(enabled) {
  const ctxRef = useRef(null);
  const tone = (frequency, duration = 0.12, type = 'sine') => {
    if (!enabled) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = ctxRef.current || new AudioContext();
    ctxRef.current = ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.07, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  };
  return { tone, ding: () => tone(880, 0.28, 'sine'), button: () => tone(420, 0.08, 'triangle') };
}

function Mascot({ small = false }) {
  return (
    <div className={`mascot ${small ? 'mascot-small' : ''}`} aria-hidden="true">
      <div className="mascot-ear left" /><div className="mascot-ear right" />
      <div className="mascot-face"><div className="mascot-eye left" /><div className="mascot-eye right" /><div className="mascot-nose" /><div className="mascot-smile" /></div>
    </div>
  );
}

function Welcome({ onStart }) {
  return (
    <motion.main className="welcome" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="welcome-cloud cloud-a">☁</div><div className="welcome-cloud cloud-b">☁</div>
      <motion.div className="welcome-card" initial={{ y: 30, scale: .92 }} animate={{ y: 0, scale: 1 }}>
        <Mascot />
        <p className="eyebrow">A magical math journey</p>
        <h1>Lift Adventure</h1>
        <p>Solve little sums, ride the lift, and discover every exciting floor!</p>
        <motion.button className="start-button" whileHover={{ scale: 1.05 }} whileTap={{ scale: .96 }} onClick={onStart}>
          Start Adventure <span>→</span>
        </motion.button>
      </motion.div>
    </motion.main>
  );
}

function Building({ elevatorFloor, movingFloor, isMoving, destination }) {
  const shownFloor = isMoving ? movingFloor : elevatorFloor;
  const cameraFloor = isMoving ? movingFloor : elevatorFloor;
  const cameraOffset = cameraFloor > 10
    ? (cameraFloor - 10) * 9.2
    : 0;
  return (
    <section className="building-wrap">
      <div className="sky-decor"><span className="bird">⌁</span><span className="cloud">☁</span></div>
      <motion.div
        className="building"
        animate={{ y: `${cameraOffset}vh` }}
        transition={{ duration: isMoving ? 0.1 : 0.35, ease: 'linear' }}
      >
        <div className="building-roof"><div className="roof-triangle" /></div>
        <div className="building-wing left-wing" /><div className="building-wing right-wing" />
        <div className="floors">
          {floors.map((floor) => (
            <div className={`building-floor ${floor % 2 ? 'cool' : 'warm'} ${destination === floor ? 'destination' : ''}`} key={floor}>
              <span className="floor-number">{floor}</span>
              <div className="window" /><div className="window" />
              {floor % 7 === 0 && <span className="floor-decoration">✦</span>}
            </div>
          ))}
        </div>
        <div className="shaft">
          {floors.map((floor) => <div className="shaft-guide" key={floor} />)}
          <motion.div
            className={`elevator ${isMoving ? 'moving' : ''}`}
            animate={{ bottom: `${shownFloor * (98 / 50) - (98 / 100) + (98 / 200)}%` }}
            transition={{ duration: isMoving ? 0.1 : 0.35, ease: 'linear' }}
          >
            <div className="elevator-top">▲</div>
            <div className="elevator-cabin">
              <div className="elevator-door left" /><div className="elevator-door right" />
              <div className="cab-light" />
            </div>
          </motion.div>
        </div>
      </motion.div>
      <div className="ground"><div className="tree t1">♣</div><div className="tree t2">♣</div><div className="person">●</div></div>
    </section>
  );
}

function ControlPanel({ selected, elevatorFloor, onSelect, disabled, isMoving, direction }) {
  return (
    <aside className="control-panel">
      <div className="panel-title">ELEVATOR</div>
      <div className="panel-display">
        <div className="direction">{direction === 'up' ? '▲' : direction === 'down' ? '▼' : '•'}</div>
        <div className="digital">{String(elevatorFloor).padStart(2, '0')}</div>
        <div className="destination-display"><small>TO</small><strong>{selected ?? '--'}</strong></div>
      </div>
      <div className="floor-grid">
        {Array.from({ length: 51 }, (_, floor) => (
          <button
            key={floor}
            className={`floor-button ${selected === floor ? 'selected' : ''}`}
            onClick={() => onSelect(floor)}
            disabled={disabled}
            aria-label={`Select floor ${floor}`}
          >
            {floor}
          </button>
        ))}
      </div>
      <div className="panel-status">{isMoving ? 'Moving...' : 'Choose a floor'}</div>
    </aside>
  );
}

function Challenge({ question, answer, setAnswer, onSubmit, feedback, onClose }) {
  const keys = [1,2,3,4,5,6,7,8,9,0];
  return (
    <motion.div className="challenge-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.section className="challenge" initial={{ y: 35, scale: .9 }} animate={{ y: 0, scale: 1 }}>
        <button className="challenge-close" onClick={onClose} aria-label="Close challenge">×</button>
        <div className="challenge-mascot"><Mascot small /></div>
        <p className="challenge-kicker">Power the elevator!</p>
        <h2>Solve the floor puzzle</h2>
        <div className="equation">
          {question.left === '?' ? <span className="unknown">?</span> : <span>{question.left}</span>}
          <b>{question.operation}</b>
          {question.right === '?' ? <span className="unknown">?</span> : <span>{question.right}</span>}
          <b>=</b><strong>{question.target}</strong>
        </div>
        <div className={`answer-box ${feedback ? 'has-feedback' : ''}`}>{answer || '?'}</div>
        {feedback && <p className={`feedback ${feedback.correct ? 'correct' : 'try'}`}>{feedback.text}</p>}
        <div className="keypad">
          {keys.map((key) => <button key={key} onClick={() => setAnswer((a) => (String(a).length < 2 ? String(a) + key : String(a)))}>{key}</button>)}
          <button className="key-clear" onClick={() => setAnswer('')}>Clear</button>
        </div>
        <motion.button className="go-button" whileTap={{ scale: .96 }} onClick={onSubmit}>GO! <span>★</span></motion.button>
      </motion.section>
    </motion.div>
  );
}

function AttractionArt({ floor }) {
  const theme = themeForFloor(floor);
  const imageIndex = floor <= 12 ? floor : 12;
  return (
    <div className="attraction-art photographic" style={{ '--theme': theme.color }}>
      <img src={`/floors/${imageIndex}-${[
        'lobby',
        'icecream',
        'toys',
        'pizza',
        'playground',
        'aquarium',
        'candy',
        'cinema',
        'dinosaur',
        'amusement',
        'mcdonalds',
        'yoyoland',
        'carwash',
      ][imageIndex]}.jpg`} alt={`${theme.name} photograph`} />
      <div className="photo-caption"><span>{theme.icon}</span>{theme.name}</div>
    </div>
  );
}

function DoorScene({ floor, doorsPhase, onReplay, onReturn }) {
  const theme = themeForFloor(floor);
  const open = doorsPhase === 'open' || doorsPhase === 'attraction';
  return (
    <motion.main className="door-screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="door-header">
        <div className="floor-badge">INSIDE LIFT • FLOOR {floor}</div>
        <h2>{theme.icon} {theme.name}</h2>
        <button onClick={onReplay}>Replay scene</button>
      </div>
      <div className="door-stage">
        <div className="lift-cabin">
          <div className="lift-ceiling"><span /><span /><span /></div>
          <div className="lift-wall left" />
          <div className="lift-wall right" />
          <div className="lift-floor-marker"><small>NOW ARRIVING</small><strong>{floor}</strong></div>
          <div className={`attraction-reveal ${open ? 'revealed' : ''}`}><AttractionArt floor={floor} /></div>
          <div className={`elevator-doors ${open ? 'open' : ''}`}><div className="door-leaf left" /><div className="door-leaf right" /></div>
        </div>
      </div>
      {doorsPhase === 'attraction' && <button className="return-button" onClick={onReturn}>Back to building</button>}
    </motion.main>
  );
}

export default function App() {
  const [started, setStarted] = useState(false);
  const [sound, setSound] = useState(true);
  const [selected, setSelected] = useState(null);
  const [elevatorFloor, setElevatorFloor] = useState(0);
  const [movingFloor, setMovingFloor] = useState(0);
  const [isMoving, setIsMoving] = useState(false);
  const [direction, setDirection] = useState('');
  const [question, setQuestion] = useState(null);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [score, setScore] = useState(0);
  const [stars, setStars] = useState([]);
  const [phase, setPhase] = useState('building');
  const [doorsPhase, setDoorsPhase] = useState('closed');
  const travelStartingRef = useRef(false);
  const travelStartTimerRef = useRef(null);
  const travelTimerRef = useRef(null);
  const sounds = useGameSound(sound);

  const selectFloor = (floor) => {
    if (isMoving || phase !== 'building') return;
    sounds.button();
    setSelected(floor);
    setQuestion(generateQuestion(floor));
    setAnswer('');
    setFeedback(null);
  };

  const submitAnswer = () => {
    if (!question || answer === '' || travelStartingRef.current) return;
    if (Number(answer) === question.answer) {
      travelStartingRef.current = true;
      sounds.ding();
      setFeedback({ correct: true, text: 'Amazing! The lift is ready!' });
      setScore((s) => s + 1);
      setStars([{ id: Date.now(), left: 42 + Math.random() * 16 }]);
      setTimeout(() => setStars([]), 1300);
      travelStartTimerRef.current = setTimeout(beginTravel, 550);
    } else {
      sounds.tone(180, .18, 'sine');
      setFeedback({ correct: false, text: 'Good try! Check the numbers and have another go.' });
    }
  };

  const beginTravel = () => {
    travelStartTimerRef.current = null;
    if (selected === null) {
      travelStartingRef.current = false;
      return;
    }
    setQuestion(null);
    setIsMoving(true);
    setDirection(selected > elevatorFloor ? 'up' : selected < elevatorFloor ? 'down' : '');
    setMovingFloor(elevatorFloor);
    const start = elevatorFloor;
    const distance = Math.abs(selected - start);
    const duration = Math.min(4000, Math.max(2200, 2200 + distance * 34));
    const startedAt = performance.now();
    travelTimerRef.current = window.setInterval(() => {
      const progress = Math.min(1, (performance.now() - startedAt) / duration);
      const floor = Math.round(start + (selected - start) * progress);
      setMovingFloor(floor);
      if (progress >= 1) {
        window.clearInterval(travelTimerRef.current);
        travelTimerRef.current = null;
        travelStartingRef.current = false;
        setElevatorFloor(selected);
        setMovingFloor(selected);
        setIsMoving(false);
        setDirection('');
        sounds.ding();
        setTimeout(() => openDoors(selected), 250);
      }
    }, 70);
  };

  const cancelPendingTravel = () => {
    if (travelStartTimerRef.current !== null) {
      window.clearTimeout(travelStartTimerRef.current);
      travelStartTimerRef.current = null;
    }
    travelStartingRef.current = false;
  };

  const openDoors = () => {
    setPhase('doors');
    setDoorsPhase('closed');
    setTimeout(() => setDoorsPhase('open'), 450);
    setTimeout(() => setDoorsPhase('attraction'), 1550);
  };

  useEffect(() => {
    if (phase !== 'doors' || doorsPhase !== 'attraction') return;
    const timer = setTimeout(() => closeDoors(), 5000);
    return () => clearTimeout(timer);
  }, [phase, doorsPhase]);

  const closeDoors = () => {
    setDoorsPhase('open');
    setTimeout(() => setDoorsPhase('closed'), 400);
    setTimeout(() => { setPhase('building'); setSelected(null); }, 1350);
  };

  const replay = () => {
    if (phase === 'doors') {
      setDoorsPhase('closed');
      setTimeout(() => setDoorsPhase('open'), 350);
      setTimeout(() => setDoorsPhase('attraction'), 1450);
    }
  };

  if (!started) return <Welcome onStart={() => setStarted(true)} />;

  return (
    <div className="game">
      <header className="topbar">
        <div className="brand"><Mascot small /><span>Lift Adventure</span></div>
        <div className="score"><span>★</span> Score <strong>{score}</strong></div>
        <button className="sound-button" onClick={() => setSound((v) => !v)} aria-label="Toggle sound">{sound ? '🔊' : '🔇'}</button>
      </header>
      {phase === 'building' ? (
        <main className="game-screen">
          <Building elevatorFloor={elevatorFloor} movingFloor={movingFloor} isMoving={isMoving} destination={selected} />
          <ControlPanel selected={selected} elevatorFloor={isMoving ? movingFloor : elevatorFloor} onSelect={selectFloor} disabled={isMoving || Boolean(question)} isMoving={isMoving} direction={direction} />
          <AnimatePresence>
            {question && <Challenge question={question} answer={answer} setAnswer={setAnswer} onSubmit={submitAnswer} feedback={feedback} onClose={() => { cancelPendingTravel(); setQuestion(null); setSelected(null); }} />}
          </AnimatePresence>
          {stars.map((star) => <motion.div className="reward-star" key={star.id} style={{ left: `${star.left}%` }} initial={{ y: 300, scale: 0, rotate: -30 }} animate={{ y: -80, scale: 1.5, rotate: 20 }} transition={{ duration: 1.2 }}>★</motion.div>)}
        </main>
      ) : (
        <DoorScene floor={selected ?? elevatorFloor} doorsPhase={doorsPhase} onReplay={replay} onReturn={closeDoors} />
      )}
    </div>
  );
}
