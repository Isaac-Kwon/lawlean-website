---
description: "How to use the Lawlean terminal UI: watch jobs live, see what the model reads and writes, change the worker count, and attach to a finished run."
---

# Terminal UI

`lawlean` is a full-screen terminal program for running and watching the pipeline. It is a client of the local job daemon (`lawleand`): it lists the queue, starts jobs from a form, and draws a live dashboard for each job. Quitting only detaches. Jobs keep running in the daemon, and the next `lawlean` attaches to them again.

It needs a real terminal and the `lawlean` package of the [repository](https://github.com/Isaac-Kwon/lawlean) installed (`pip install -e .` in the checkout, see [Getting started](getting-started.md)). In scripts and pipes use `lawlean-cli` instead.

![Job dashboard of an LLM job at 140 columns](../assets/tui-dashboard.svg)

*A fake LLM job at 140x38. The panels are explained below.*

## Start it

```bash
lawlean                       # main screen: Jobs, Runs, Commands, Presets
lawlean --job <job_id>        # the dashboard of one job
lawlean --plan <plan_id>      # a submitted plan, step by step
lawlean --attach <run_id>     # read-only dashboard of a run, no daemon needed
```

There are no other options. If no daemon is running for the workspace, `lawlean` starts one in the background (its log is `out/logs/daemon.log`) and waits up to 30 seconds. `--attach` never starts one. There is no plain-text mode and no option to connect to a daemon on another machine; see [over SSH](#over-ssh).

The dashboard text is English or Korean. `LAWLEAN_LANG=ko` or `en` chooses it; without it a Korean locale (`LC_ALL`, `LC_MESSAGES`, `LANG`) gives Korean.

## Main screen

| Tab | Shows | Keys |
|---|---|---|
| Jobs | the queue, with a summary, progress bar, rate and log tail of the selected job | `Enter` dashboard, `l` plan of the job, `c` cancel, `p` stop, `r` resume |
| Runs | every run, `*` on the current run of each stage | `Enter` steps and results, `a` adopt as the current run |
| Commands | every `lawlean-cli` command | `Enter` launch form, `l` plan that reaches the command |
| Presets | saved parameter sets | `Enter` launch, `d` delete |

Everywhere: `q` detach, `F5` refresh, `Ctrl+K` stop the daemon (asks first; running jobs become `interrupted`).

A launch form fills the options with defaults, offers a `Pick` list for options with fixed values, and can save the values as a preset. A command that calls a model asks once for confirmation and shows the scope and the model, because it can cost money. A pipeline command queues its steps one after another.

## The job dashboard

`Enter` on a job opens it. Choose a tab with `1`, `2`, `3` or `tab`.

| Tab | Shows |
|---|---|
| 1 Dashboard | the panels below, then the log tail |
| 2 Live I/O | the newest items the job read and wrote, each with id, worker, time, and an excerpt of the input and the output |
| 3 Progress state view | the overall panel and the live excerpt of the current step |

Panels of tab 1 (each appears only when the job reports it):

- **overall**: status, progress bar, accepted, rejected and retried counts, rate, elapsed time, ETA, tokens and cost, and the controls line `workers N / max M  gap G s`.
- **endpoints**: one row per model endpoint with its state (working or cooling down), requests in flight, successes and failures, requests per minute, tokens per second, latency p50 and p95, daily limit and last error.
- **workers**: one row per worker thread with its phase, time in the phase, current item and last result.
- **throughput**: completions per minute over the last minutes, tokens, cost.
- **errors**, **machine** (CPU, memory, GPU) and **identity** (model, backend, profile, corpus commit, prompt hash).

From 140 columns the dashboard uses two columns. On a smaller or shorter window (for example 80x24) the least important panels shrink to one summary line each.

![The same dashboard at 80x24](../assets/tui-dashboard-80x24.svg)

### Keys

| Key | Action |
|---|---|
| `esc` | back to the lists |
| `1` `2` `3`, `tab` | choose or cycle tabs |
| `c` | cancel the job (asks first) |
| `p` | stop the job so it can be resumed |
| `r` | resume a stopped, interrupted or failed job |
| `space` | hold or continue |
| `+` `-` | one worker more or fewer |
| `]` `[` | longer or shorter pause between requests |
| `,` `.` | refresh Live I/O faster or slower (0.5 to 5 s, default 1.5 s) |
| `v` | steps and results of the run (`t` there returns to its job) |
| `q` | detach |

`space`, `+ -` and `[ ]` work on a running job that reports controls. The key bar at the bottom shows only whole hints; on a narrow window it drops the least important ones, and `q` stays.

### Worker cap

`workers N / max M` shows the most workers this job may have. By default `M` is the largest of 16, the capacity of the backend pool and the job's current worker count. `LAWLEAN_WORKERS_MAX` overrides it, then `defaults.workers_max` in `~/.lawlean/settings.json`. `+` stops at `M`, and the daemon refuses a larger request, because too many workers can overload a backend or trigger rate limits. To go higher, raise the cap first (set the variable where the daemon starts, then restart it, or edit the settings file).

## Common tasks

**Submit a job and watch it.** Run `lawlean`, pick a command on the Commands tab, press `Enter`, fill the form and `Submit`. The new job appears on the Jobs tab. `Enter` opens its dashboard, `q` leaves it running.

**Follow a running LLM job.** `lawlean --job <job_id>`. Watch endpoints (cooldowns, errors), workers and throughput on tab 1, and the current step on tab 3. `space` holds the job while you look, `space` again continues.

**See the model's recent input and output.** Press `2`. Each item shows what was sent and what came back, wrapped and shortened. Only stages that send samples fill this tab. `,` and `.` change the refresh rate.

**Raise the worker count.** Press `+` until you reach the number you want. If it stops at `M`, raise the cap as described above. If endpoints start to hit limits, press `]` to slow the requests.

**Attach to a finished run.** `lawlean-cli runs ls` lists run ids. `lawlean --attach <run_id>` reads the manifest, the progress files and the end of the log from the run directory and shows the final state. It has no controls. Keys: `1` `2` `3`, `tab`, `,` `.`, `q`.

### Over SSH

The terminal UI talks only to a daemon on the same machine (`127.0.0.1`). To use it on a remote host, `ssh` to the host that holds the workspace, activate the environment and run `lawlean` there. A terminal of at least 80x24 works; 140 columns or more gives the two-column layout. Quit with `q` and the jobs go on after you disconnect (use `tmux` or `screen` for a long session). `lawlean --attach <run_id>` works there without a daemon.

## See also

- [Getting started](getting-started.md)
- [Viewer & visualization](viewer.md): the graphical way to browse results.
- Full reference in the [repository documentation](https://github.com/Isaac-Kwon/lawlean/tree/main/website/docs/docs).
