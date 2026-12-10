// AEGIS OS sound: everything is synthesised with Web Audio (no audio files).
// snd.play(type) plays a short clip: hydrophone, sonar, burst, static, radar, tape, charge, promote,
// and for Air Watch rdradio, rdalarm, rdconflict, rdjet.
// snd.voice(text) uses the browser's speech voice. snd.morse(text, lamp) keys Morse, calls lamp(true/false) and vibrates on phones.
// snd.ambient(on) starts or stops the background hum + static used by the taskbar sound button.
// One audio element plays every voice clip. Phones only let an element play during a tap, so this one is
// unlocked on the first tap (with a tenth of a second of silence) and reused; a new Audio() per line would be
// refused once the tap is over, and the call would skip ahead.
// Timers in the code scripts start once every script has loaded: their callbacks use globals from js/app.js, which loads last.
const every = (f, ms) => addEventListener('DOMContentLoaded', () => setInterval(f, ms));
const vox = new Audio();
const VOX_SILENCE =
  'data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA/+M4wAAAAAAAAAAAAEluZm8AAAAPAAAABAAAAfgAkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKStra2tra2tra2tra2tra2tra2tra2tra2ttvb29vb29vb29vb29vb29vb29vb29vb29v/////////////////////////////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQDoAAAAAAAAAH4QRrVIQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/+MYxAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV/+MYxDsAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV/+MYxHYAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV/+MYxLEAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';
function voxUnlock() {
  document.removeEventListener('pointerdown', voxUnlock, true);
  if (vox.src && vox.src !== VOX_SILENCE) return;
  vox.src = VOX_SILENCE;
  vox
    .play()
    .then(() => vox.src === VOX_SILENCE && vox.pause())
    .catch(() => document.addEventListener('pointerdown', voxUnlock, true));
}
document.addEventListener('pointerdown', voxUnlock, true);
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
    },
    // a rising chord, then the stamp
    promote(t) {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, t + i * 0.11, 0.7, 0.045, 'triangle'));
      hiss(t + 0.62, 0.14, 0.25, 160, 1.4);
      tone(70, t + 0.62, 0.25, 0.12);
      return 1.3;
    },
    // Air Watch: the guard frequency opening, a warning, a conflict, the alert pair taking off
    rdradio(t) {
      hiss(t, 0.4, 0.07, 1800, 0.6);
      tone(1000, t + 0.4, 0.05, 0.03, 'square');
      return 0.5;
    },
    rdalarm(t) {
      for (let i = 0; i < 3; i++) {
        tone(880, t + i * 0.5, 0.22, 0.04, 'square');
        tone(660, t + i * 0.5 + 0.25, 0.22, 0.04, 'square');
      }
      return 1.5;
    },
    rdconflict(t) {
      for (let i = 0; i < 4; i++) {
        tone(1250, t + i * 0.3, 0.12, 0.045, 'square');
        tone(940, t + i * 0.3 + 0.15, 0.12, 0.045, 'square');
      }
      return 1.2;
    },
    rdjet(t) {
      const c = ac(),
        n = noise(c, 3),
        f = c.createBiquadFilter(),
        g = gain(c, 0);
      f.type = 'bandpass';
      f.Q.value = 1.2;
      f.frequency.setValueAtTime(300, t);
      f.frequency.exponentialRampToValueAtTime(2400, t + 1.6);
      f.frequency.exponentialRampToValueAtTime(500, t + 3);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.1, t + 1.4);
      g.gain.linearRampToValueAtTime(0, t + 3);
      n.connect(f);
      f.connect(g);
      n.start(t);
      n.stop(t + 3);
      tone(55, t, 2.5, 0.05, 'sawtooth');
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
  // English voices only, natural ones first: the browser's default voice follows its own language,
  // so a Czech or German browser would read English lines with a Czech or German voice.
  let voices = [];
  const loadVoices = () =>
    (voices = speechSynthesis
      .getVoices()
      .filter(v => /^en([-_]|$)/i.test(v.lang))
      .map(v => [
        v,
        (/natural|neural|online|premium|enhanced/i.test(v.name) ? 4 : 0) +
          (/google/i.test(v.name) ? 2 : 0) +
          (/^en[-_](gb|us)/i.test(v.lang) ? 1 : 0)
      ])
      .sort((a, b) => b[1] - a[1])
      .map(x => x[0]));
  if ('speechSynthesis' in window) {
    loadVoices();
    speechSynthesis.addEventListener('voiceschanged', loadVoices);
  }
  const FEM =
      /female|ava|emma|jenny|aria|sonia|libby|zira|hazel|susan|samantha|karen|moira|tessa|serena|michelle|kate|fiona|victoria|allison|clara|natasha|sara|ana\b/i,
    MASC =
      /\bmale|andrew|brian|guy|ryan|thomas|christopher|eric|david|mark|george|daniel|alex\b|arthur|james|oliver|william|liam|fred|aaron|roger|rishi/i;
  const isF = v => FEM.test(v.name),
    isM = v => MASC.test(v.name.replace(/female/i, ''));
  // the same caller always gets the same voice: one of the four best of their gender
  function pickVoice(key, g) {
    const pool = voices.filter(v => (g === 'f' ? isF(v) : g === 'm' ? isM(v) && !isF(v) : true)),
      top = (pool.length ? pool : voices).slice(0, 4);
    return top.length ? top[[...String(key)].reduce((a, c) => a + c.charCodeAt(0), 0) % top.length] : null;
  }
  // no English voice installed: captions only, rather than English read by a Czech or German voice
  const voiceOn = () =>
    'speechSynthesis' in window &&
    !(typeof settings !== 'undefined' && settings.voice === 'off') &&
    (voices.length || loadVoices().length) > 0;
  function utter(text, key, g, rate = 0.96, pitch = 1) {
    const u = new SpeechSynthesisUtterance(text),
      v = pickVoice(key, g);
    if (v) u.voice = v;
    u.lang = v ? v.lang : 'en-GB';
    u.rate = rate;
    u.pitch = pitch;
    u.volume = 0.95;
    return u;
  }
  // recordings: a pre-made clip (tools/voices) if there is one, else the browser's voice
  function voice(text) {
    if (typeof settings !== 'undefined' && settings.voice === 'off') return false;
    const k = hash('tape|' + text).toString(36);
    vox.pause();
    if (typeof voiceClips !== 'undefined' && voiceClips[k]) {
      vox.onended = vox.onerror = vox.ontimeupdate = null;
      vox.src = 'audio/voice/' + k + '.mp3';
      vox.play().catch(() => {});
    } else if (voiceOn()) {
      speechSynthesis.cancel();
      speechSynthesis.speak(utter(text, 'hale', 'm', 0.88, 0.85));
    } else return false;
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
          f,
          ng,
          room: 'floor',
          stop: () => {
            clearInterval(amb.blip);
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
  // Room tone under the hum, by the app in front: [lowpass Hz, noise level]
  const ROOMS = { floor: [900, 0.25], servers: [2600, 0.55], tape: [5200, 0.12], radar: [600, 0.18] };
  function room(k) {
    if (!amb || amb.room === k || !ROOMS[k]) return;
    const c = ac(),
      t = c.currentTime;
    amb.room = k;
    amb.f.frequency.linearRampToValueAtTime(ROOMS[k][0], t + 1.5);
    amb.ng.gain.linearRampToValueAtTime(ROOMS[k][1], t + 1.5);
    clearInterval(amb.blip);
    // the scope's sweep passes north every four seconds
    if (k === 'radar') amb.blip = setInterval(() => tone(1350, ac().currentTime, 0.09, 0.012), 4000);
  }
  function beep(dur = 0.08) {
    try {
      tone(620, ac().currentTime + 0.02, dur, 0.08);
    } catch (e) {}
  }
  return { play, voice, utter, voiceOn, morse, ambient, room, beep, MORSE, roomNow: () => amb?.room };
})();
const APP_ROOM = {
  radar: 'radar',
  server: 'servers',
  hardware: 'servers',
  taskman: 'servers',
  sl4: 'servers',
  site: 'servers',
  tapes: 'tape'
};
every(() => snd.room(APP_ROOM[active] || 'floor'), 1000);
