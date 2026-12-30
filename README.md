# Incident Timeline Builder

**[Open the interactive demo ↗](https://tabishsyed777.github.io/incident-timeline-builder/)** · [Founder](https://tabishsyed777.github.io/incident-timeline-builder/#founder) · Python 3.12–3.13 and a browser demo

Reconstruct an incident from unordered timestamped evidence. Normalize offsets to UTC, cite every event and measure elapsed time between the first and last observations.

[![Incident Timeline Builder interactive website preview](preview.jpg)](https://tabishsyed777.github.io/incident-timeline-builder/)

## Try it in a minute

Open **Atlas** and switch between **Source order** and **Timeline**. The restoration record appears first in the file but last by time. Expand it to see its citation. The browser uses six fictional incidents. The Python CLI also builds and queries snapshots.

## Run the website locally

From the repository root, run the command below and open [localhost:8000](http://localhost:8000/). The demo runs in the browser without accounts, API keys or a build step.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

## Quick start

From this directory, run these commands with Python 3.12 or 3.13. The example corpus is fictional and runs offline with the standard library.

```sh
python3 core.py ask 'Timeline for atlas'
python3 core.py build data/source.json snapshot.json
python3 core.py ask 'First event for atlas' --snapshot snapshot.json
python3 -m unittest discover -v
python3 evaluate.py
```

## Asking questions

Ask “Timeline for atlas”, “First event for atlas”, “Last event for atlas”, or “Elapsed time for atlas”.

## Using your own sources

Use the records in `data/source.json` as a schema example. Supply unique citation IDs and usable source locators. Build a new snapshot after additions, edits, or deletions. A successful build atomically replaces the previous snapshot. Results contain the answer, retrieval method and source locators. Unsupported queries return `insufficient_evidence`.

Events must already be assigned an incident ID. Equal timestamps are ordered by evidence ID. Elapsed time measures the observation window and does not establish downtime or causality.

See [QA.md](QA.md) for measured results, review status and release limits.

## Website files and publishing

[data/source.json](data/source.json) supplies the embedded records. [core.py](core.py) exposes the command line and [QA.md](QA.md) documents verification. [docs/index.html](docs/index.html) contains the page, [demo.js](docs/demo.js) runs the example and [style.css](docs/style.css) defines its layout. The founder portrait is stored locally in [founder.jpg](docs/founder.jpg).

GitHub Pages serves `main` from `/docs`. When changing the sample data, update the embedded demo and compare its output with the Python example before publishing.

**Tabish Syed** · AI Agent Architect · [LinkedIn](https://www.linkedin.com/in/tabish-syed-52970325b/) · [Email](mailto:tabishsyed05@gmail.com)
