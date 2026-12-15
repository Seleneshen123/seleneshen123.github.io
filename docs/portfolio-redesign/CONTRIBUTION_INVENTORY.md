# Contribution inventory

Contribution labels on each project page, and the evidence for each one. A label is assigned only when the page's own documentation supports it, or when Caiyi has confirmed it directly. Anything less certain is in [CONTRIBUTION_REVIEW_CHECKLIST.md](CONTRIBUTION_REVIEW_CHECKLIST.md) and is **not** shown on the site.

The labels do not replace any factual credit. Each page's own "Role" / "My role" line, team credits and attributions are unchanged.

## Vocabulary

Only these terms are used, spelled exactly like this:

Game Design · Narrative Design · Experience Design · Interaction Design · UI/UX Design · Systems Design · Level Design · Structural Design · Concept Art · Concept Illustration · 2D Art · 3D Art · Technical Implementation · Research Design · Data Collection · Data Analysis · Biomaterials R&D · Project Leadership · Educational Design

## Component

The same markup sits in every page header, directly after the filter chips (inside `.work-head-main` on the split game headers):

```html
<div class="clabels">
  <p class="clabels-k" id="clabels-title">My contributions</p>
  <ul class="clabels-list" aria-labelledby="clabels-title">
    <li>Game Design</li>
  </ul>
</div>
```

The labels are square, set in mono uppercase with an accent marker, and are not links. That keeps them visually separate from the round, clickable filter chips. Styles: `.clabels*` in `prototypes/src/c2/c2.css`. Where a page explains each contribution in its body (Cocoa Quest), it uses `dl.contrib-list` in the same type style.

## Inventory

| Page | Labels | Evidence (quoted from the page unless marked) |
|---|---|---|
| `projects/cocoa-quest.html` | Project Leadership · Game Design · Experience Design · Structural Design · Biomaterials R&D · Concept Illustration | **Confirmed by Caiyi (2026-12-15):** leading and coordinating the project; tabletop mechanics, voting system, player objectives, strategic interactions; overall player experience across digital gameplay and optional physical activities; game box structure, component arrangement, physical product concept; drawing the product design drawings and the exploded structural illustration; developing and testing biomaterial formulations. Page role: "Group Leader / Experiment Lead / Tabletop Game Designer". |
| `projects/threshold.html` | Research Design · Data Collection · Data Analysis · Game Design · Narrative Design | "Independently designed the player experience study…"; "Led the collection and analysis of player experience data…"; "Contributed to core gameplay ideation and narrative development…" |
| `projects/axis-ai.html` | Project Leadership · Educational Design · Game Design · Interaction Design · 3D Art | Role "Project Lead / Game Designer / 3D Artist"; "Course planning. Learning flows, interaction structure…"; "Game and interaction design."; "3D art and visual assets." |
| `projects/boston-bilingual-pioneer-media.html` | Project Leadership · Educational Design · Game Design · Interaction Design · 3D Art | Role "Project Lead / Game Designer / 3D Artist"; "Product and course planning. Learning flows…"; "Game and interaction design."; "3D art and UI. Lesson scenes and visual assets…" |
| `projects/generate-deeplight-games.html` | Concept Art · 2D Art · UI/UX Design | Role "Concept Artist & 2D Designer"; "Character concept design"; "2D game art assets"; "Combat UI design, including the health bar". |
| `projects/schoolive.html` | Project Leadership · Game Design · Level Design | Role "Co-founder, Creative Director, Game Director"; "Overall planning, game design, character design, art direction, gameplay and level design". |
| `games/cena-floris.html` | Game Design · Narrative Design · 2D Art | Role "Game Design, Narrative / Worldbuilding, Gameplay, Art"; 2D game. |
| `games/coworker.html` | Game Design · 2D Art | Role "Game Design, Gameplay, Art"; "Drawing the body as equipment… I did a lot of the argument in the art". |
| `games/dueling-duet.html` | 2D Art | Role "Art, Character Design, Animation"; "My work was character design, art direction, the instrument-monster design, the Gothic letterforms, and the opening animation." |
| `games/lunch-hours.html` | Game Design · 2D Art | Role "Game Art, Game Design, Gameplay Design"; paper-cut 2D characters. The 3D environment assets were found by teammates and are not claimed. |
| `works/echoes-of-chinese-characters.html` | Game Design · Educational Design · 2D Art | "My work: Game design, illustration, iteration and testing"; a Montessori-inspired learning tool for ages 3–5. |
| `works/elixir-nomad.html` | Systems Design · Technical Implementation · 2D Art | "My work: Systems design, DataTable setup, sensor integration, part of the art"; "I created parts of the character, material, and background art in Procreate and OpenCanvas." |
| `works/night-adios.html` | Game Design · Technical Implementation | "My work: Game design, character design, Unreal Blueprints"; "I did the character design and the Unreal Blueprint implementation." |
| `research/astronomy-learning.html` | Data Collection · Data Analysis | "I observed participants… and documented what they did and said"; "I organised participant feedback and observation summaries into grouped usability and instructional-design issues". |
| `research/beforehello.html` | Data Analysis | "…synthesize think-aloud feedback from autistic users to identify usability concerns, accessibility needs, and opportunities for iterative improvement." |
| `research/neural-entrainment.html` | Research Design · Technical Implementation · Data Collection | Adapting the paradigm: "what has to change before a child can sit through this"; "I develop and validate the PsychoPy stimulus presentation… integrating EEG event markers through Lab Streaming Layer"; "equipment setup, electrode impedance checks, task administration, real-time signal monitoring… recording and storage". |

Redirect stubs (`projects/astronomy-playtesting.html`, `projects/chinese-character-learning.html`, `research/mind-match-cloud.html`) have no labels; they only forward to the pages above.

## Not labelled on purpose

- **Cocoa Quest:** the companion software, the narration, the story comic, the material photographs and the 3D models are team work and are not claimed.
- **Threshold:** programming, 3D modeling and environment art ("not part of my role").
- **Axis AI / Boston:** "The platform, its generation pipeline, the AI models, and the engineering are built by the wider team."
- **Lunch Hours:** the 3D environment assets.
