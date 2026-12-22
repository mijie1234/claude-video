---
name: find-skills
description: Search the public skills.sh directory for agent skills. Use when the user says "find skills", asks whether a skill exists for something, or asks for new abilities to add to this project.
---

# Find skills

1. Check what is already available first: `.claude/skills/` and the skills listed in the session.
2. Search, one or more short terms at a time:

   ```bash
   python3 .claude/skills/find-skills/scripts/search.py "threejs" "sound effects"
   ```

   The site must be allowed in the cloud environment's network settings (`skills.sh`).
   Search terms go to an outside site: keep them general, with no names or private details.
3. Recommend at most three that solve a real need in this project, and say why. Mention copies or
   overlaps with skills already here. Install counts show popularity, not safety.
4. Install only after the user picks one. Before adding it, read all of its files, check the licence,
   and look for scripts, network calls and instructions that do more than the skill claims.
   Copy it to `.claude/skills/<name>/` with its licence, and record the source and commit.
