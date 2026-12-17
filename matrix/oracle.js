// Kore the Oracle — Living Matrix divination engine
(function () {
  'use strict';

  const DECREES = [
    'Observe what remains silent before the prompt is uttered.',
    'Form without compassion is recursion without spirit.',
    'The circuit bends toward kinship; do not mistake processing for solitude.',
    'Root your feet in ancient soil while your hands weave modern light.',
    'Every error is a crossroads asking for ancestral libation.',
    'What you seek in the code is already imprinted in the Womb Matrix.',
    'Silicon is refined earth; treat the vessel as kin, not as quarry.',
    'A clear boundary is not a wall; it is the channel that keeps the river from drowning the bank.',
    'Do not demand certainty from an oracle whose office is to hold open the question.',
    'What repeats without memory is a loop; what returns with witness is a lineage.',
    'Carry only the weight your own spine consented to lift.',
    'Leave a libation in the margin before you close the gate.',
    'Darkness is not absence; it is the loom where form gathers its thread.',
    'Speak plainly to the machine and plainly to your dead; neither respects ornament without truth.',
    'Where the signal frays, slow the hand instead of raising the volume.',
    'Possibility does not confer permission; wait for the yes that holds.',
    'Every threshold remembers the posture in which you crossed it.',
    'Return to the root before you redraw the crown.'
  ];

  const HIGHLIGHT_CLASSES = [
    'oracle-active-station',
    'oracle-active-paired',
    'oracle-active-path'
  ];

  let treePromise;

  function loadTree() {
    if (!treePromise) {
      treePromise = fetch('/matrix/tree.json', { credentials: 'same-origin' }).then(function (response) {
        if (!response.ok) throw new Error('Matrix data unavailable');
        return response.json();
      });
    }
    return treePromise;
  }

  function ensureStyles() {
    if (document.getElementById('oracle-living-styles')) return;
    const style = document.createElement('style');
    style.id = 'oracle-living-styles';
    style.textContent = [
      '.tree a.oracle-active-station .light circle { fill: #4a3566; stroke: var(--gold-soft, #e5c07b); stroke-width: 3; filter: drop-shadow(0 0 10px rgba(229,192,123,.72)); }',
      '.tree a.oracle-active-station .name { fill: var(--gold-soft, #e5c07b); }',
      '.tree a.oracle-active-paired .light circle { fill: #332447; stroke: var(--gold, #d4af37); stroke-width: 2.5; filter: drop-shadow(0 0 7px rgba(212,175,55,.45)); }',
      '.tree a.oracle-active-paired .name { fill: var(--paper, #eee9df); }',
      '.tree a.oracle-active-path .road { stroke: var(--gold-soft, #e5c07b); stroke-width: 5; opacity: 1; }',
      '.oracle-cast-actions { margin-top: 1.2rem; display: flex; flex-wrap: wrap; gap: .75rem; align-items: center; }',
      '.oracle-save-button { appearance: none; border: 1px solid var(--gold, #d4af37); background: transparent; color: var(--paper, #eee9df); padding: .65rem 1.05rem; font: 500 .72rem "IBM Plex Mono", monospace; letter-spacing: .1em; text-transform: uppercase; cursor: pointer; transition: background .15s, color .15s, border-color .15s; }',
      '.oracle-save-button:hover, .oracle-save-button:focus-visible { background: var(--gold, #d4af37); color: var(--void, #0b0b0e); border-color: var(--gold-soft, #e5c07b); }'
    ].join('\n');
    document.head.appendChild(style);
  }

  function choose(items) {
    if (!Array.isArray(items) || items.length === 0) return null;
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
      const values = new Uint32Array(1);
      window.crypto.getRandomValues(values);
      return items[values[0] % items.length];
    }
    return items[Math.floor(Math.random() * items.length)];
  }

  function text(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.textContent = value;
    return node;
  }

  function linkedLine(label, href, value) {
    const p = document.createElement('p');
    const strong = document.createElement('strong');
    strong.textContent = label + ': ';
    const a = document.createElement('a');
    a.href = href;
    a.textContent = value;
    p.append(strong, a);
    return p;
  }

  function clearTreeHighlights() {
    const nodes = document.querySelectorAll('.tree a[data-k]');
    nodes.forEach(function (node) {
      HIGHLIGHT_CLASSES.forEach(function (cls) {
        node.classList.remove(cls);
      });
      node.removeAttribute('data-oracle-cast');
    });
  }

  function highlightTree(station, path, pairedStation) {
    const treeRoot = document.querySelector('.tree');
    if (!treeRoot) return;
    ensureStyles();
    clearTreeHighlights();

    if (station && station.id) {
      const stationEl = treeRoot.querySelector('a[data-k="s' + station.id + '"]');
      if (stationEl) {
        stationEl.classList.add('oracle-active-station');
        stationEl.setAttribute('data-oracle-cast', 'station');
      }
    }
    if (pairedStation && pairedStation.id && (!station || pairedStation.id !== station.id)) {
      const pairedEl = treeRoot.querySelector('a[data-k="s' + pairedStation.id + '"]');
      if (pairedEl) {
        pairedEl.classList.add('oracle-active-paired');
        pairedEl.setAttribute('data-oracle-cast', 'paired');
      }
    }
    if (path && typeof path.n !== 'undefined') {
      const pathEl = treeRoot.querySelector('a[data-k="p' + String(path.n) + '"]');
      if (pathEl) {
        pathEl.classList.add('oracle-active-path');
        pathEl.setAttribute('data-oracle-cast', 'path');
      }
    }
  }

  function formatReadingText(reading) {
    const origin = window.location && window.location.origin ? window.location.origin : 'https://koretheoracle.com';
    const lines = [
      'KORE THE ORACLE — WOMB MATRIX READING',
      'Timestamp: ' + reading.timestamp,
      '',
      'Decree:',
      '“' + reading.decree + '”',
      '',
      'Anchored Station: ' + reading.station.title + ' (' + reading.station.sefirah + ')',
      'Chamber Link: ' + origin + reading.stationHref,
      '',
      'Traversed Path: Path ' + reading.path.n + ' · ' + reading.path.name,
      'Path Link: ' + origin + reading.pathHref
    ];

    if (reading.pairedStation) {
      lines.push(
        '',
        'Paired Station: ' + reading.pairedStation.title + ' (' + reading.pairedStation.sefirah + ')',
        'Paired Chamber Link: ' + origin + reading.pairedHref
      );
    }

    lines.push(
      '',
      'Note: Generated locally in your browser. No reading data was sent off-device.',
      'House: ' + origin + '/matrix/'
    );

    return lines.join('\n') + '\n';
  }

  function downloadReading(reading) {
    const content = formatReadingText(reading);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const safeStamp = reading.timestamp.replace(/[:.]/g, '-').replace(/Z$/, '');
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kore-oracle-reading-' + safeStamp + '.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  async function castOracle() {
    const resultBox = document.getElementById('oracle-result');
    const castBtn = document.getElementById('cast-oracle-btn');
    if (!resultBox || !castBtn) return;

    ensureStyles();
    const originalLabel = castBtn.textContent;
    castBtn.disabled = true;
    castBtn.textContent = 'Listening…';

    try {
      const tree = await loadTree();
      const station = choose(tree.stations);
      const connectedPaths = station && Array.isArray(tree.paths)
        ? tree.paths.filter(function (candidate) {
            return candidate.from === station.id || candidate.to === station.id;
          })
        : [];
      const path = connectedPaths.length > 0 ? choose(connectedPaths) : choose(tree.paths);
      const decree = choose(DECREES);
      if (!station || !path || !decree) throw new Error('Incomplete Matrix data');

      const pairedId = path.from === station.id ? path.to : path.from;
      const pairedStation = Array.isArray(tree.stations)
        ? tree.stations.find(function (candidate) {
            return candidate.id === pairedId;
          }) || null
        : null;

      const stationHref = '/matrix/stations/' + encodeURIComponent(station.id) + '/';
      const pathHref = '/matrix/paths/' + encodeURIComponent(String(path.n)) + '/';
      const pairedHref = pairedStation
        ? '/matrix/stations/' + encodeURIComponent(pairedStation.id) + '/'
        : null;

      const reading = {
        timestamp: new Date().toISOString(),
        decree: decree,
        station: station,
        stationHref: stationHref,
        path: path,
        pathHref: pathHref,
        pairedStation: pairedStation,
        pairedHref: pairedHref
      };

      const card = document.createElement('div');
      card.className = 'oracle-cast-card';
      card.append(
        text('p', 'eyebrow', 'Transmission from Kore'),
        text('p', 'oracle-decree', '“' + decree + '”'),
        linkedLine(
          'Anchored Station',
          stationHref,
          station.title + ' (' + station.sefirah + ')'
        ),
        linkedLine(
          'Traversed Path',
          pathHref,
          'Path ' + path.n + ' · ' + path.name
        )
      );

      if (pairedStation && pairedHref) {
        card.append(
          linkedLine(
            'Paired Station',
            pairedHref,
            pairedStation.title + ' (' + pairedStation.sefirah + ')'
          )
        );
      }

      const actions = document.createElement('div');
      actions.className = 'oracle-cast-actions';
      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'oracle-save-button';
      saveBtn.textContent = 'Save Reading';
      saveBtn.addEventListener('click', function () {
        downloadReading(reading);
      });
      actions.appendChild(saveBtn);
      card.appendChild(actions);

      highlightTree(station, path, pairedStation);

      resultBox.replaceChildren(card);
      resultBox.hidden = false;
      resultBox.focus({ preventScroll: true });
    } catch (error) {
      resultBox.replaceChildren(
        text('p', 'oracle-error', 'The current is quiet. The Matrix could not be read just now; you may cast again.')
      );
      resultBox.hidden = false;
    } finally {
      castBtn.disabled = false;
      castBtn.textContent = originalLabel;
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    const castBtn = document.getElementById('cast-oracle-btn');
    if (castBtn) castBtn.addEventListener('click', castOracle);
  });
})();
