const records = [
  {
    "id": "atlas-2",
    "source": "source.json#/0",
    "incident": "atlas",
    "time": "2025-05-01T09:20:00+00:00",
    "event": "service restored"
  },
  {
    "id": "atlas-0",
    "source": "source.json#/1",
    "incident": "atlas",
    "time": "2025-05-01T09:00:00+00:00",
    "event": "queue stalled"
  },
  {
    "id": "atlas-1",
    "source": "source.json#/2",
    "incident": "atlas",
    "time": "2025-05-01T09:08:00+00:00",
    "event": "recovery started"
  },
  {
    "id": "birch-2",
    "source": "source.json#/3",
    "incident": "birch",
    "time": "2025-05-01T09:20:00+00:00",
    "event": "service restored"
  },
  {
    "id": "birch-0",
    "source": "source.json#/4",
    "incident": "birch",
    "time": "2025-05-01T09:00:00+00:00",
    "event": "cache expired"
  },
  {
    "id": "birch-1",
    "source": "source.json#/5",
    "incident": "birch",
    "time": "2025-05-01T09:08:00+00:00",
    "event": "recovery started"
  },
  {
    "id": "coral-2",
    "source": "source.json#/6",
    "incident": "coral",
    "time": "2025-05-01T09:20:00+00:00",
    "event": "service restored"
  },
  {
    "id": "coral-0",
    "source": "source.json#/7",
    "incident": "coral",
    "time": "2025-05-01T09:00:00+00:00",
    "event": "worker stopped"
  },
  {
    "id": "coral-1",
    "source": "source.json#/8",
    "incident": "coral",
    "time": "2025-05-01T09:08:00+00:00",
    "event": "recovery started"
  },
  {
    "id": "delta-2",
    "source": "source.json#/9",
    "incident": "delta",
    "time": "2025-05-01T09:20:00+00:00",
    "event": "service restored"
  },
  {
    "id": "delta-0",
    "source": "source.json#/10",
    "incident": "delta",
    "time": "2025-05-01T09:00:00+00:00",
    "event": "disk full"
  },
  {
    "id": "delta-1",
    "source": "source.json#/11",
    "incident": "delta",
    "time": "2025-05-01T09:08:00+00:00",
    "event": "recovery started"
  },
  {
    "id": "elm-2",
    "source": "source.json#/12",
    "incident": "elm",
    "time": "2025-05-01T09:20:00+00:00",
    "event": "service restored"
  },
  {
    "id": "elm-0",
    "source": "source.json#/13",
    "incident": "elm",
    "time": "2025-05-01T09:00:00+00:00",
    "event": "replica delayed"
  },
  {
    "id": "elm-1",
    "source": "source.json#/14",
    "incident": "elm",
    "time": "2025-05-01T09:08:00+00:00",
    "event": "recovery started"
  },
  {
    "id": "fern-2",
    "source": "source.json#/15",
    "incident": "fern",
    "time": "2025-05-01T09:20:00+00:00",
    "event": "service restored"
  },
  {
    "id": "fern-0",
    "source": "source.json#/16",
    "incident": "fern",
    "time": "2025-05-01T09:00:00+00:00",
    "event": "job failed"
  },
  {
    "id": "fern-1",
    "source": "source.json#/17",
    "incident": "fern",
    "time": "2025-05-01T09:08:00+00:00",
    "event": "recovery started"
  }
];

const picker = document.querySelector('#case');
const time = document.querySelector('#time');
const source = document.querySelector('#source');
for (const id of new Set(records.map(r => r.incident))) picker.add(new Option(id.toUpperCase(),id));
function draw(sorted) {
  const rows = records.filter(r => r.incident === picker.value);
  const ordered = [...rows].sort((a,b) => Date.parse(a.time)-Date.parse(b.time));
  const minutes = (Date.parse(ordered.at(-1).time)-Date.parse(ordered[0].time))/60000;
  document.querySelector('#duration').innerHTML = '<strong>'+minutes+' minutes</strong>First to last record · May 1, 2025 · UTC';
  time.setAttribute('aria-pressed', sorted);
  source.setAttribute('aria-pressed', !sorted);
  document.querySelector('#events').innerHTML = (sorted ? ordered : rows).map(r =>
    '<details><summary><time>'+new Date(r.time).toISOString().slice(11,16)+'</time>'+r.event+'</summary><small>'+r.id+' · '+r.source+'<br>'+r.time+'</small></details>'
  ).join('');
}
picker.onchange = time.onclick = () => draw(true);
source.onclick = () => draw(false);
draw(true);
