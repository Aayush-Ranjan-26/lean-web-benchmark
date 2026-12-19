# Lean-web benchmark

Completed 60 of 60 runs. Results below use three runs per arm per task when available. Overall token, LOC and time values are medians of task medians. Overall pass rate is the fraction of runs passing the full suite. The sample is small.

| Metric | Lean-web | Baseline | Skill wins / losses / ties |
|---|---:|---:|---:|
| Total tokens | 69,814 | 75,298 | 4 / 6 / 0 |
| Lines of code | 307 | 565 | 10 / 0 / 0 |
| Wall time (seconds) | 86 | 90 | 3 / 7 / 0 |
| Full-suite pass rate | 1.00 | 0.97 | 1 / 0 / 9 |

Skill losses by metric
- Total tokens: 6 task losses.
- Lines of code: 0 task losses.
- Wall time (seconds): 7 task losses.
- Full-suite pass rate: 0 task losses.

## Per task

| Task | Arm | Tokens | LOC | Seconds | Pass rate |
|---|---|---:|---:|---:|---:|
| 01-theme | A | 69,122 | 264 | 91 | 1.00 |
| 01-theme | B | 91,849 | 960 | 125 | 1.00 |
| 02-counter | A | 64,432 | 148 | 70 | 1.00 |
| 02-counter | B | 55,374 | 268 | 58 | 1.00 |
| 03-faq | A | 69,505 | 269 | 81 | 1.00 |
| 03-faq | B | 63,541 | 347 | 62 | 1.00 |
| 04-converter | A | 65,332 | 215 | 68 | 1.00 |
| 04-converter | B | 61,639 | 366 | 67 | 1.00 |
| 05-contact | A | 84,852 | 350 | 119 | 1.00 |
| 05-contact | B | 97,511 | 821 | 120 | 1.00 |
| 06-products | A | 70,122 | 306 | 78 | 1.00 |
| 06-products | B | 73,635 | 487 | 77 | 1.00 |
| 07-budget | A | 67,238 | 407 | 74 | 1.00 |
| 07-budget | B | 76,961 | 642 | 85 | 1.00 |
| 08-booking | A | 82,981 | 308 | 105 | 1.00 |
| 08-booking | B | 73,609 | 463 | 95 | 0.67 |
| 09-portfolio | A | 89,632 | 466 | 117 | 1.00 |
| 09-portfolio | B | 88,808 | 1,033 | 104 | 1.00 |
| 10-todo | A | 94,983 | 594 | 115 | 1.00 |
| 10-todo | B | 88,892 | 750 | 114 | 1.00 |

## Method

Ten briefs cover four small, four medium and two large website tasks. The benchmark began on 2026-12-19. Both arms use agy 1.6.1 with gemini-helium-high, JSON output, no shared server and auto-approved tool actions. Arm A receives the skill and Arm B does not. Order alternates by task and repetition. Browser checks cover behaviour, two widths, console errors and axe violations. Empty-page proof is in probes/empty-proof.jsonl.

Full-suite pass rate counts runs passing all checks with exit code zero. Lower tokens, LOC and time are treated as wins. Higher pass rate is better. Token output is total minus input when the CLI omits an output count, including reasoning. LOC counts source lines excluding tests, lock files and dependencies. Skill activation is a response-text heuristic and can misclassify. Windows user directory names in saved replies are anonymized.

## Limitations

The sample is small. Guided mode was not tested because headless runs cannot answer questions. Model selection is requested via the CLI flag. CLI usage includes its own context overhead. Automated accessibility checks cover only detectable issues. Missing usage is recorded as not measured. Tasks use a common static-site stack.

## Rerun

From the repository root, install Node.js, Python with matplotlib, and agy 1.6.1, then run the commands below. Place agy.exe in tools/ first. Authenticate interactively if required. Existing scored runs are skipped. Use a fresh copy without runs to repeat the experiment.

~~~bash
npm ci
export PLAYWRIGHT_BROWSERS_PATH="$PWD/browsers"
npx playwright install chromium
python -m pip install matplotlib
bash scripts/run_benchmark.sh
~~~

## Charts

![Total tokens](charts/total_tokens.png)
![Lines of code](charts/loc.png)
![Wall time (seconds)](charts/wall_seconds.png)
![Full-suite pass rate](charts/pass_rate.png)
