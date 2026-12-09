/* Sidebar, pager and math auto-render. Loaded before each page's own lab script. */
(() => {
  const root = document.body.dataset.root || '';
  const id = document.body.dataset.id || '';
  const PAGES = [
    ['Start', [
      ['home', 'index.html', 'Overview & roadmap', ''],
      ['notation', 'lessons/notation.html', 'Notation cheat-sheet', 'your symbols in one place'],
    ]],
    ['A · Foundations', [
      ['01', 'lessons/01-intro.html', 'What is a robot?', 'Lectures 1–4 · classification'],
      ['02', 'lessons/02-joints-workspace.html', 'Joints, DOF & workspace', 'Lectures 5–7 · workspace explorer'],
      ['03', 'lessons/03-actuators-sensors.html', 'Actuators, sensors, grippers', 'Lectures 8–10'],
    ]],
    ['B · Kinematics (your notes)', [
      ['04', 'lessons/04-frames.html', 'Frames: position & orientation', 'Lecture 11'],
      ['05', 'lessons/05-transformations.html', 'Homogeneous transformation', 'Lecture 12'],
      ['06', 'lessons/06-rotations.html', 'Rotation matrices & composition', 'Lecture 13'],
      ['07', 'lessons/07-cylindrical-spherical.html', 'Cylindrical & spherical', 'Lectures 13–14'],
      ['08', 'lessons/08-rpy-euler.html', 'Roll-pitch-yaw & Euler', 'Lecture 14'],
      ['09', 'lessons/09-dh.html', 'Denavit–Hartenberg', 'Lecture 15'],
      ['10', 'lessons/10-forward-kinematics.html', 'DH table & forward kinematics', 'Lecture 16'],
    ]],
    ['C · Beyond your notes', [
      ['11', 'lessons/11-fk-spatial.html', 'FK of spatial arms', 'Lectures 17–20'],
      ['12', 'lessons/12-inverse-kinematics.html', 'Inverse kinematics', 'Lectures 17–20'],
      ['13', 'lessons/13-jacobian.html', 'Jacobian & singularity', 'Lecture 23'],
      ['14', 'lessons/14-trajectory.html', 'Trajectory planning', 'Lectures 21–22'],
      ['15', 'lessons/15-dynamics.html', 'Robot dynamics', 'Lectures 24–29'],
    ]],
    ['D · Experiment', [
      ['16', 'lessons/16-playground.html', 'DH playground', 'build any arm'],
    ]],
  ];
  const flat = PAGES.flatMap(p => p[1]);
  const side = document.createElement('nav'); side.id = 'side';
  side.innerHTML = `<h1>Robotics Lab Notes</h1><div class="sub">NPTEL · IIT Kharagpur · Robotics</div>` +
    PAGES.map(([h, items]) => `<h4>${h}</h4>` + items.map(([k, f, t, s]) =>
      `<a href="${root}${f}" class="${k === id ? 'cur' : ''}">${k.length === 2 ? k + ' · ' : ''}${t}${s ? `<small>${s}</small>` : ''}</a>`).join('')).join('');
  document.body.prepend(side);
  const btn = document.createElement('button'); btn.id = 'menu'; btn.textContent = '☰ Menu';
  btn.onclick = () => document.body.classList.toggle('open'); document.body.prepend(btn);
  side.addEventListener('click', e => { if (e.target.closest('a')) document.body.classList.remove('open'); });
  const cur = side.querySelector('a.cur'); if (cur) cur.scrollIntoView({ block: 'center' });

  const i = flat.findIndex(x => x[0] === id), main = document.querySelector('main');
  if (main && i >= 0) {
    const p = flat[i - 1], n = flat[i + 1], d = document.createElement('div'); d.className = 'pager';
    d.innerHTML = (p ? `<a href="${root}${p[1]}"><small>← Previous</small>${p[2]}</a>` : '<span></span>') +
                  (n ? `<a href="${root}${n[1]}"><small>Next →</small>${n[2]}</a>` : '<span></span>');
    main.appendChild(d);
  }
  if (main) Rob.renderMath(main);
})();
