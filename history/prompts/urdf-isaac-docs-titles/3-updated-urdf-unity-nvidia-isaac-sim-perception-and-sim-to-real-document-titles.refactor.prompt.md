---
id: 3
title: Updated URDF Unity, NVIDIA Isaac Sim, Perception, and Sim-to-Real Document Titles
stage: refactor
date_iso: 2025-12-22
surface: agent
model: Gemini
feature: urdf-isaac-docs-titles
branch: main
user: Tausif
command: "Update the title: line in the frontmatter of these 4 files. Do not change the content."
labels: ["documentation", "refactor", "frontmatter"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files_yaml:
  - docs/03-Simulation/07-urdf-unity.md
  - docs/04-NVIDIA-Isaac/08-isaac-sim.md
  - docs/04-NVIDIA-Isaac/09-perception.md
  - docs/04-NVIDIA-Isaac/10-sim-to-real.md
tests_yaml: []
prompt_text: |
  Update the title: line in the frontmatter of these 4 files. Do not change the content.

  docs/03-Simulation/07-urdf-unity.md

  Change title to: Week 7: URDF & Unity

  docs/04-NVIDIA-Isaac/08-isaac-sim.md

  Change title to: Week 8: NVIDIA Isaac Sim

  docs/04-NVIDIA-Isaac/09-perception.md

  Change title to: Week 9: Perception & VSLAM

  docs/04-NVIDIA-Isaac/10-sim-to-real.md

  Change title to: Week 10: Sim-to-Real Transfer
response_text: |
  I have updated the titles in the specified files.
  - `docs/03-Simulation/07-urdf-unity.md`: No change needed, title was already "Week 7: URDF & Unity".
  - `docs/04-NVIDIA-Isaac/08-isaac-sim.md`: No change needed, title was already "Week 8: NVIDIA Isaac Sim".
  - `docs/04-NVIDIA-Isaac/09-perception.md`: Changed "AI Perception & VSLAM" to "Week 9: Perception & VSLAM".
  - `docs/04-NVIDIA-Isaac/10-sim-to-real.md`: Changed "Sim-to-Real Transfer" to "Week 10: Sim-to-Real Transfer".
outcome: All specified document titles were updated or confirmed to be correct.
evaluation: The request was successfully fulfilled by checking each file and applying changes where necessary.
---
