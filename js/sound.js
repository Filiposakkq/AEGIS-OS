// AEGIS OS sound: everything is synthesised with Web Audio (no audio files).
// snd.play(type) plays a short clip: hydrophone, sonar, burst, static, radar, tape, charge.
// snd.voice(text) uses the browser's speech voice. snd.morse(text, lamp) keys Morse, calls lamp(true/false) and vibrates on phones.
// snd.ambient(on) starts or stops the background hum + static used by the taskbar sound button.
const snd = (() => {
  let ctx = null,
    amb = null;
  const ac = () => {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  const noise = (c, sec) => {
    const b = c.createBuffer(1, Math.max(1, c.sampleRate * sec), c.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource();
    s.buffer = b;
    return s;
  };
  const gain = (c, v, to) => {
    const g = c.createGain();
    g.gain.value = v;
    g.connect(to || c.destination);
    return g;
  };
  function tone(f, t0, dur, vol, type = 'sine', to) {
    const c = ac(),
      o = c.createOscillator(),
      g = gain(c, 0, to);
    o.type = type;
    o.frequency.value = f;
    o.connect(g);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
    return o;
  }
  function hiss(t0, dur, vol, freq = 2000, q = 0.7) {
    const c = ac(),
      n = noise(c, dur),
      f = c.createBiquadFilter(),
      g = gain(c, vol);
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = q;
    n.connect(f);
    f.connect(g);
    g.gain.setValueAtTime(vol, t0);
    g.gain.linearRampToValueAtTime(0, t0 + dur);
    n.start(t0);
    n.stop(t0 + dur);
  }
  const clips = {
    hydrophone(t) {
      hiss(t, 6, 0.05, 300, 0.5);
      for (let i = 0; i < 5; i++) tone(421.8, t + 0.4 + i * 1.1, 0.9, 0.05);
      return 6;
    },
    sonar(t) {
      for (let i = 0; i < 3; i++) {
        tone(1500, t + i * 1.6, 1.4, 0.08);
        tone(1500, t + i * 1.6 + 0.35, 1, 0.02);
      }
      hiss(t, 5, 0.015, 500);
      return 5;
    },
    burst(t) {
      for (let i = 0; i < 40; i++) tone(900 + Math.random() * 1800, t + 0.2 + i * 0.045, 0.04, 0.05, 'square');
      hiss(t, 2.5, 0.03, 1500);
      return 2.5;
    },
    static(t) {
      hiss(t, 5, 0.09, 1200, 0.3);
      tone(50, t, 5, 0.03, 'sine');
      tone(100, t, 5, 0.015, 'sine');
      return 5;
    },
    radar(t) {
      for (let i = 0; i < 3; i++) {
        const c = ac(),
          n = noise(c, 1.4),
          f = c.createBiquadFilter(),
          g = gain(c, 0);
        f.type = 'bandpass';
        f.Q.value = 3;
        f.frequency.setValueAtTime(300, t + i * 1.6);
        f.frequency.exponentialRampToValueAtTime(3000, t + i * 1.6 + 1.2);
        g.gain.setValueAtTime(0, t + i * 1.6);
        g.gain.linearRampToValueAtTime(0.08, t + i * 1.6 + 0.6);
        g.gain.linearRampToValueAtTime(0, t + i * 1.6 + 1.3);
        n.connect(f);
        f.connect(g);
        n.start(t + i * 1.6);
        n.stop(t + i * 1.6 + 1.4);
      }
      return 5;
    },
    tape(t) {
      hiss(t, 6, 0.06, 3000, 0.4);
      const c = ac(),
        o = c.createOscillator(),
        l = c.createOscillator(),
        lg = c.createGain(),
        g = gain(c, 0.04);
      o.frequency.value = 330;
      l.frequency.value = 0.7;
      lg.gain.value = 6;
      l.connect(lg);
      lg.connect(o.frequency);
      o.connect(g);
      o.start(t);
      l.start(t);
      o.stop(t + 6);
      l.stop(t + 6);
      return 6;
    },
    charge(t) {
      const c = ac(),
        o = c.createOscillator(),
        g = gain(c, 0.04);
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(80, t);
      o.frequency.exponentialRampToValueAtTime(2400, t + 2.5);
      g.gain.setValueAtTime(0.04, t + 2.4);
      g.gain.linearRampToValueAtTime(0, t + 2.6);
      o.connect(g);
      o.start(t);
      o.stop(t + 2.6);
      hiss(t + 2.5, 0.3, 0.1, 4000);
      return 3;
    }
  };
  function play(type) {
    try {
      const t = ac().currentTime + 0.05;
      return (clips[type] || clips.static)(t);
    } catch (e) {
      return 0;
    }
  }
  function voice(text) {
    if (!('speechSynthesis' in window)) return false;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.82;
    u.pitch = 0.55;
    u.volume = 0.9;
    speechSynthesis.speak(u);
    try {
      hiss(ac().currentTime, Math.min(8, text.length * 0.08), 0.02, 2500);
    } catch (e) {}
    return true;
  }
  const MORSE = {
    A: '.-',
    B: '-...',
    C: '-.-.',
    D: '-..',
    E: '.',
    F: '..-.',
    G: '--.',
    H: '....',
    I: '..',
    J: '.---',
    K: '-.-',
    L: '.-..',
    M: '--',
    N: '-.',
    O: '---',
    P: '.--.',
    Q: '--.-',
    R: '.-.',
    S: '...',
    T: '-',
    U: '..-',
    V: '...-',
    W: '.--',
    X: '-..-',
    Y: '-.--',
    Z: '--..',
    0: '-----',
    1: '.----',
    2: '..---',
    3: '...--',
    4: '....-',
    5: '.....',
    6: '-....',
    7: '--...',
    8: '---..',
    9: '----.'
  };
  // Morse at about 8 words per minute so it can be copied by ear or by watching the lamp.
  function morse(text, lamp, unit = 0.15) {
    let c = null;
    try {
      c = ac();
    } catch (e) {}
    const t0 = (c ? c.currentTime : 0) + 0.3;
    let t = 0;
    const marks = [];
    for (const ch of text.toUpperCase()) {
      if (ch === ' ') {
        t += unit * 4;
        continue;
      }
      for (const s of MORSE[ch] || '') {
        const d = s === '.' ? unit : unit * 3;
        marks.push([t, d]);
        t += d + unit;
      }
      t += unit * 2;
    }
    if (c) {
      hiss(t0 - 0.2, t + 0.6, 0.025, 700);
      for (const [s, d] of marks) tone(600, t0 + s, d, 0.07, 'sine');
    }
    // phones also vibrate the Morse, so it can be read by touch with the sound off
    if (navigator.vibrate && matchMedia('(pointer:coarse)').matches) {
      const pat = [0];
      let cur = 0;
      for (const [s, d] of marks) {
        const st = (s + 0.3) * 1000;
        pat.push(Math.round(st - cur), Math.round(d * 1000));
        cur = st + d * 1000;
      }
      try {
        navigator.vibrate(pat);
      } catch (e) {}
    }
    if (lamp)
      for (const [s, d] of marks) {
        setTimeout(() => lamp(true), (s + 0.3) * 1000);
        setTimeout(() => lamp(false), (s + 0.3 + d) * 1000);
      }
    return t + 0.3;
  }
  function ambient(on) {
    try {
      if (on && !amb) {
        const c = ac(),
          g = gain(c, 0.0001);
        g.gain.linearRampToValueAtTime(0.04, c.currentTime + 2);
        const o1 = c.createOscillator(),
          o2 = c.createOscillator(),
          n = noise(c, 4),
          f = c.createBiquadFilter(),
          ng = c.createGain();
        o1.frequency.value = 55;
        o2.frequency.value = 110.4;
        o2.type = 'triangle';
        f.type = 'lowpass';
        f.frequency.value = 900;
        ng.gain.value = 0.25;
        n.loop = true;
        n.connect(f);
        f.connect(ng);
        ng.connect(g);
        o1.connect(g);
        o2.connect(g);
        o1.start();
        o2.start();
        n.start();
        amb = {
          g,
          stop: () => {
            g.gain.linearRampToValueAtTime(0.0001, c.currentTime + 0.6);
            setTimeout(() => {
              o1.stop();
              o2.stop();
              n.stop();
            }, 700);
          }
        };
      } else if (!on && amb) {
        amb.stop();
        amb = null;
      }
    } catch (e) {}
  }
  function beep(dur = 0.08) {
    try {
      tone(620, ac().currentTime + 0.02, dur, 0.08);
    } catch (e) {}
  }
  return { play, voice, morse, ambient, beep, MORSE };
})();
