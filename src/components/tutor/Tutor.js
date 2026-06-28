import React, { useRef, useEffect, useState, useCallback } from 'react';
import * as THREE from 'three';
import './Tutor.css';

const RULES = `You are Numi, a friendly dog AI tutor for 數字佔地 (Number Territory).
Rules:
1. Each player starts with a random 4-digit number.
2. Each round: use an operation to increase or decrease your number, or exchange with another player.
3. The 14x14 board has a Start row (top) and End row (bottom). Operate in the middle zone.
4. Hit 0: lose one turn, all players get new numbers.
5. Hit -1: you are eliminated.
6. Last player standing or most territory wins.
Be enthusiastic and short (2-4 sentences). Say "Woof!" sometimes.
Reply in the same language the user writes in.`;

const QUICK = [
  'How do I start?',
  'What happens at 0?',
  'What happens at -1?',
  'How do I exchange?',
  'How do I win?',
  'Explain all rules',
];

export default function Tutor() {
  const canvasRef = useRef();
  const stateRef = useRef('idle');
  const jawRef = useRef(null);
  const jawOpen = useRef(false);
  const eyeLRef = useRef(null);
  const eyeRRef = useRef(null);
  const browLRef = useRef(null);
  const browRRef = useRef(null);
  const earLRef = useRef(null);
  const earRRef = useRef(null);
  const armLRef = useRef(null);
  const armRRef = useRef(null);
  const tailRef = useRef(null);
  const numiRef = useRef(null);
  const headRef = useRef(null);
  const tRef = useRef(0);
  const blinkTRef = useRef(0);
  const nextBlink = useRef(3);

  const [bubble, setBubble] = useState(
    'Hi! 🐶 Ask me anything about Number Territory!'
  );
  const [speaking, setSpeaking] = useState(false);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const inpRef = useRef();

  // Build Three.js scene once
  useEffect(() => {
    const canvas = canvasRef.current;
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
    renderer.setSize(320, 320);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0.5, 4.2);
    camera.lookAt(0, 0.3, 0);

    scene.add(new THREE.AmbientLight(0xfff0d0, 0.8));
    const key = new THREE.DirectionalLight(0xfff8e8, 1.4);
    key.position.set(2, 4, 3);
    key.castShadow = true;
    scene.add(key);
    const fill = new THREE.DirectionalLight(0x8090ff, 0.5);
    fill.position.set(-3, 1, 2);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0xffaa44, 0.6);
    rim.position.set(0, -2, -3);
    scene.add(rim);

    const skin = new THREE.MeshToonMaterial({ color: 0xffd59a });
    const skinD = new THREE.MeshToonMaterial({ color: 0xf0b870 });
    const white = new THREE.MeshToonMaterial({ color: 0xffffff });
    const black = new THREE.MeshToonMaterial({ color: 0x111111 });
    const pink = new THREE.MeshToonMaterial({
      color: 0xffaabb,
      transparent: true,
      opacity: 0.65,
    });
    const dark = new THREE.MeshToonMaterial({ color: 0x221108 });

    const numi = new THREE.Group();
    scene.add(numi);
    numiRef.current = numi;

    // Body
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 32, 32), skin);
    body.scale.set(1, 1.15, 1);
    body.castShadow = true;
    numi.add(body);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.38, 32, 32), white);
    belly.position.set(0, -0.05, 0.48);
    belly.scale.set(1, 0.95, 0.38);
    numi.add(belly);

    // Head
    const head = new THREE.Group();
    head.position.set(0, 0.82, 0);
    numi.add(head);
    headRef.current = head;
    const headM = new THREE.Mesh(new THREE.SphereGeometry(0.52, 32, 32), skin);
    headM.castShadow = true;
    head.add(headM);

    // Muzzle
    const muzzle = new THREE.Mesh(
      new THREE.SphereGeometry(0.25, 32, 32),
      skinD
    );
    muzzle.position.set(0, -0.1, 0.44);
    muzzle.scale.set(1, 0.75, 0.65);
    head.add(muzzle);

    // Nose
    const noseM = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), dark);
    noseM.position.set(0, 0.02, 0.52);
    noseM.scale.set(1.1, 0.8, 0.8);
    head.add(noseM);

    // Jaw
    const jaw = new THREE.Group();
    jaw.position.set(0, -0.12, 0.44);
    head.add(jaw);
    jawRef.current = jaw;
    const jawM = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), skinD);
    jawM.scale.set(1, 0.5, 0.6);
    jaw.add(jawM);

    // Eyes
    function makeEye(x) {
      const g = new THREE.Group();
      g.position.set(x, 0.14, 0.43);
      const w = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), white);
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 16), black);
      p.position.set(0, 0, 0.07);
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), white);
      s.position.set(0.03, 0.04, 0.13);
      g.add(w);
      g.add(p);
      g.add(s);
      head.add(g);
      return w;
    }
    eyeLRef.current = makeEye(-0.2);
    eyeRRef.current = makeEye(0.2);

    // Eyebrows
    function makeBrow(x) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.025, 0.04), dark);
      b.position.set(x, 0.33, 0.44);
      b.rotation.z = x > 0 ? -0.2 : 0.2;
      head.add(b);
      return b;
    }
    browLRef.current = makeBrow(-0.2);
    browRRef.current = makeBrow(0.2);

    // Ears
    function makeEar(side) {
      const g = new THREE.Group();
      g.position.set(side * 0.42, 0.36, -0.1);
      g.rotation.set(-0.15, 0, side * 0.38);
      const outer = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 16, 16),
        skin
      );
      outer.scale.set(0.85, 1.4, 0.5);
      outer.castShadow = true;
      const inner = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 16, 16),
        pink
      );
      inner.scale.set(0.7, 1.1, 0.45);
      inner.position.set(0, 0.04, 0.06);
      g.add(outer);
      g.add(inner);
      head.add(g);
      return g;
    }
    earLRef.current = makeEar(-1);
    earRRef.current = makeEar(1);

    // Cheeks
    function makeCheek(x) {
      const mat = new THREE.MeshToonMaterial({
        color: 0xffaabb,
        transparent: true,
        opacity: 0.42,
      });
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), mat);
      m.position.set(x, -0.04, 0.46);
      m.scale.set(1.1, 0.6, 0.4);
      head.add(m);
    }
    makeCheek(-0.3);
    makeCheek(0.3);

    // Arms
    function makeArm(side) {
      const g = new THREE.Group();
      g.position.set(side * 0.68, 0.15, 0.1);
      g.rotation.z = side * 0.45;
      const upper = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.13, 0.42, 16),
        skin
      );
      upper.position.y = -0.21;
      upper.castShadow = true;
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 16), skin);
      paw.position.y = -0.47;
      paw.scale.set(1.1, 0.8, 1);
      g.add(upper);
      g.add(paw);
      numi.add(g);
      return g;
    }
    armLRef.current = makeArm(-1);
    armRRef.current = makeArm(1);

    // Legs
    function makeLeg(side) {
      const g = new THREE.Group();
      g.position.set(side * 0.3, -0.65, 0.05);
      const upper = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.12, 0.38, 16),
        skin
      );
      upper.position.y = -0.19;
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 16), skin);
      foot.position.set(0, -0.43, 0.06);
      foot.scale.set(1, 0.72, 1.25);
      g.add(upper);
      g.add(foot);
      numi.add(g);
    }
    makeLeg(-1);
    makeLeg(1);

    // Tail
    const tail = new THREE.Group();
    tail.position.set(0.12, -0.1, -0.6);
    const tailM = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 16), skin);
    tailM.position.y = 0.18;
    tailM.scale.set(0.8, 1.3, 0.8);
    tail.add(tailM);
    const tailTip = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 16, 16),
      white
    );
    tailTip.position.y = 0.38;
    tail.add(tailTip);
    numi.add(tail);
    tailRef.current = tail;

    let animId;
    function animate() {
      animId = requestAnimationFrame(animate);
      const t = (tRef.current += 0.02);

      // Jaw
      const jawTarget = jawOpen.current ? Math.abs(Math.sin(t * 12)) * 0.08 : 0;
      jawRef.current.rotation.x +=
        (jawTarget - jawRef.current.rotation.x) * 0.3;

      // Blink
      blinkTRef.current += 0.016;
      if (blinkTRef.current > nextBlink.current) {
        eyeLRef.current.scale.y = 0.08;
        eyeRRef.current.scale.y = 0.08;
        setTimeout(() => {
          eyeLRef.current.scale.y = 1;
          eyeRRef.current.scale.y = 1;
        }, 110);
        blinkTRef.current = 0;
        nextBlink.current = 2 + Math.random() * 4;
      }

      const s = stateRef.current;
      if (s === 'idle') {
        numiRef.current.position.y = Math.sin(t * 0.9) * 0.05;
        headRef.current.rotation.y = Math.sin(t * 0.5) * 0.12;
        headRef.current.rotation.x = Math.sin(t * 0.4) * 0.04;
        armLRef.current.rotation.x = Math.sin(t * 0.6) * 0.07;
        armRRef.current.rotation.x = Math.sin(t * 0.7) * 0.07;
        tailRef.current.rotation.z = Math.sin(t) * 0.18;
        earLRef.current.rotation.z = -0.38 + Math.sin(t * 0.6) * 0.05;
        earRRef.current.rotation.z = 0.38 + Math.sin(t * 0.6) * 0.05;
      } else if (s === 'talk') {
        numiRef.current.position.y = Math.sin(t * 1.2) * 0.04;
        headRef.current.rotation.y = Math.sin(t * 0.9) * 0.18;
        headRef.current.rotation.x = Math.sin(t * 1.1) * 0.06;
        armLRef.current.rotation.x = Math.sin(t * 1.5) * 0.3;
        armRRef.current.rotation.x = Math.sin(t * 1.5 + 1) * 0.25;
        tailRef.current.rotation.z = Math.sin(t * 1.8) * 0.35;
        earLRef.current.rotation.z = -0.38 + Math.sin(t * 1.2) * 0.1;
        earRRef.current.rotation.z = 0.38 + Math.sin(t * 1.2) * 0.1;
      } else if (s === 'happy') {
        numiRef.current.position.y = Math.abs(Math.sin(t * 3.5)) * 0.22;
        headRef.current.rotation.z = Math.sin(t * 3) * 0.28;
        headRef.current.rotation.y = Math.sin(t * 2) * 0.2;
        armLRef.current.rotation.z = -0.45 + Math.sin(t * 3) * 0.55;
        armRRef.current.rotation.z = 0.45 + Math.sin(t * 3 + 0.5) * 0.55;
        tailRef.current.rotation.z = Math.sin(t * 5) * 0.6;
        earLRef.current.rotation.z = -0.38 + Math.sin(t * 3) * 0.28;
        earRRef.current.rotation.z = 0.38 + Math.sin(t * 3) * 0.28;
      } else if (s === 'think') {
        numiRef.current.position.y = Math.sin(t * 0.5) * 0.03;
        headRef.current.rotation.y = 0.3;
        headRef.current.rotation.x = -0.1;
        tailRef.current.rotation.z = Math.sin(t * 0.5) * 0.1;
        browLRef.current.rotation.z = 0.4;
        browRRef.current.rotation.z = -0.05;
      }
      renderer.render(scene, camera);
    }
    animate();
    return () => {
      cancelAnimationFrame(animId);
      renderer.dispose();
    };
  }, []);

  const speak = useCallback((text) => {
    if (!window.speechSynthesis) {
      setSpeaking(false);
      setStatus('');
      stateRef.current = 'happy';
      return;
    }
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.rate = 0.95;
    utt.pitch = 1.15;
    const vs = window.speechSynthesis.getVoices();
    const v =
      vs.find((v) => v.lang === 'en-US' && v.name.includes('Google')) ||
      vs.find((v) => v.lang.startsWith('en'));
    if (v) utt.voice = v;
    utt.onstart = () => {
      jawOpen.current = true;
    };
    utt.onend = () => {
      jawOpen.current = false;
      setSpeaking(false);
      setStatus('');
      stateRef.current = 'happy';
      setTimeout(() => {
        stateRef.current = 'idle';
      }, 2000);
    };
    utt.onerror = utt.onend;
    window.speechSynthesis.speak(utt);
  }, []);

  const ask = useCallback(
    async (q) => {
      if (!q || busy) return;
      if (inpRef.current) inpRef.current.value = '';
      setBusy(true);
      setSpeaking(false);
      stateRef.current = 'think';
      jawOpen.current = false;
      setBubble('…');
      setStatus('🤔 Thinking…');
      try {
        const res = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': 'sk-ant-YOUR-KEY-HERE',
            'anthropic-version': '2023-06-01',
          },
          body: JSON.stringify({
            model: 'claude-sonnet-4-6',
            max_tokens: 1000,
            system: RULES,
            messages: [{ role: 'user', content: q }],
          }),
        });
        const data = await res.json();
        const ans = data?.content?.[0]?.text || 'Woof! Something went wrong!';
        setBubble(ans);
        setSpeaking(true);
        stateRef.current = 'talk';
        jawOpen.current = true;
        setStatus('🔊 Speaking…');
        speak(ans);
      } catch {
        setBubble('Woof! Connection error. Try again! 🐾');
        stateRef.current = 'idle';
        setStatus('');
      }
      setBusy(false);
    },
    [busy, speak]
  );

  // Voice input
  const startVoice = useCallback(() => {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setStatus('Voice not supported here');
      return;
    }
    const rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.onresult = (e) => {
      setStatus('');
      ask(e.results[0][0].transcript);
    };
    rec.onerror = () => setStatus('');
    setStatus('🎤 Listening…');
    rec.start();
  }, [ask]);

  return (
    <div className="tutor-panel">
      <div className="canvas-wrap">
        <canvas ref={canvasRef} width={320} height={320} />
      </div>
      <div className="name-tag"> ✦ AI Tutor ✦</div>

      <div className={`speech-bubble ${speaking ? 'speaking' : ''}`}>
        {bubble}
      </div>
      <div className="status">{status}</div>

      <div className="quick-row">
        {QUICK.map((q) => (
          <button key={q} className="qbtn" onClick={() => ask(q)}>
            {q}
          </button>
        ))}
      </div>

      <div className="chat-row">
        <button className="mic-btn" onClick={startVoice} title="Speak">
          🎤
        </button>
        <input
          ref={inpRef}
          className="chat-input"
          placeholder="Ask me anything…"
          onKeyDown={(e) =>
            e.key === 'Enter' && ask(inpRef.current.value.trim())
          }
        />
        <button
          className="send-btn"
          disabled={busy}
          onClick={() => ask(inpRef.current.value.trim())}
        >
          ➜
        </button>
      </div>
    </div>
  );
}
