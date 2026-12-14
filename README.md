# flarelab-dra-guide

FLARE Lab's guide to the Digital Research Alliance of Canada clusters (Fir and Rorqual).

Live site: https://flarelab-hpc-guide.vercel.app

## What it covers

- Your first job: set up access to Fir, then follow one GPU job from your laptop to its log.
- Run your own work: batch experiments, interactive GPU jobs, job arrays, Globus transfers, and the lab's Claude tools ([DRA-skills](https://github.com/medfm-flare/DRA-skills)).
- Cluster reference: GPU accounts, GPU and memory sizes, storage and quotas, sharing data with the lab, job states and logs, lab rules, Fir and Rorqual limits.

## Layout

```
index.html        the whole guide (one page; chapters are opened by their #fragment)
assets/           styles, scripts, images and the example job files
vercel.json       hosting settings
```

The site is static. There is no build step.

## Preview

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765.

## Deploy

```bash
vercel deploy --prod
```

A stylesheet or script that is linked with `?v=` carries the first 8 characters of its SHA-256 hash. Update the tag in `index.html` when you change that file.

## Editing rules

- The site is public. Replace usernames, group names and project numbers in every capture with placeholders such as `<user>` and `def-<pi>`.
- Test every command on the cluster before it goes into the guide.
- Use real screenshots, never drawn copies of an interface. Name the source under each one. `assets/img/fir-globus-*` were captured on Fir through globus.alliancecan.ca with the username replaced by `<user>`. `globus-signin.png` is the public Alliance sign-in page. `globus-consent.png` and `assets/img/gcp-*` come from the [Globus documentation](https://docs.globus.org/).
