# Incident Timeline Builder

Reconstruct an incident from unordered timestamped evidence. Normalize offsets to UTC, cite every event and measure elapsed time between the first and last observations.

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

---

## Architecture & Repository Map

```mermaid
flowchart TD
    root["incident-timeline-builder"]
    root --> n0["qa/ (10 files): Project file"]
    root --> n1["data/ (1 files): Datasets"]
    root --> n2["common.py: Python source module"]
    root --> n3["core.py: Core logic"]
    root --> n4["domain.py: Python source module"]
    root --> n5["evaluate.py: Python source module"]
    root --> tests["Tests & Verification"]
```

## Project Overview

| Attribute | Details |
| --- | --- |
| **Repository** | `incident-timeline-builder` |
| **Status** | Active repository |
| **Files (tracked scope)** | 23 |
| **Primary Languages** | Python (8) |
| **Tests** | Included |
| **CI / Workflows** | Not configured |
| **License** | Not specified |

## Repository Structure

| Path | Type | Files | Purpose |
| --- | --- | ---: | --- |
| `data/` | Directory | 1 | Datasets and sample data |
| `qa/` | Directory | 10 | Project directory |
| `.gitignore` | File | 1 | Git ignore rules |
| `common.py` | File | 1 | Python source module |
| `core.py` | File | 1 | Core logic and utilities |
| `domain.py` | File | 1 | Python source module |
| `evaluate.py` | File | 1 | Python source module |
| `extra_checks.py` | File | 1 | Python source module |
| `INTERVAL-REPAIR.md` | File | 1 | Documentation |
| `QA.md` | File | 1 | Documentation |
| `README.md` | File | 1 | Project documentation |
| `test_app.py` | File | 1 | Automated test module |
| `test_domain.py` | File | 1 | Automated test module |
| `test_interval.py` | File | 1 | Automated test module |

## Quick Reference Commands

| Task | Command |
| --- | --- |
| **Run tests** | `python3 -m unittest discover -p 'test*.py'` |
