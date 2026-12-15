# Cocoa Quest: development checklist

Pending work for the **separate** Cocoa Quest game project (`E:\CocoaQuest`, local repository, companion v1.2.1). This list lives in the portfolio's documentation only. The game repository was not modified during the portfolio revision, and is not to be modified without Caiyi's explicit authorization.

Nothing here is complete. Tick an item only when it is actually done, and update the "Implemented / In development / Planned" list on `projects/cocoa-quest.html` to match.

## Open source and resources

- [ ] Prepare suitable open-source licenses for the software and for the assets (artwork, models, narration and text may need different licenses; check team members' consent for their work).
- [ ] Update the game website with downloadable component models.
- [ ] Publish verified biomaterial recipes and fabrication instructions.

## Physical extension (optional)

- [ ] Develop the cocoa pod and bean physical components.
- [ ] Implement the optional fermentation-acidity simulation (lemon juice on red cabbage pH-indicator components; a simulation of acidity changes, not microbial fermentation).
- [ ] Implement the optional chocolate molding activity (moldable materials as a stand-in for chocolate).
- [ ] Integrate the physical activity instructions and their progression into the browser game.
- [ ] Verify scientific accuracy and material safety. Until this is done, describe no experimental material as edible, food-safe or heat-safe.

## Core game

- [ ] Preserve a fully digital gameplay mode. (The current v1.2.1 companion needs physical tokens and trays for voting, so this means building the mode first and then keeping it working as the extension grows.)
- [ ] Add or refine evidence cards, argument resources and evidence-challenge mechanics.
- [ ] Playtest both the gameplay and the educational objectives.

## Notes from the portfolio revision (2026-12-15)

- The repository has no Git remote and no LICENSE file. Only the compiled web build is published, at `/cocoa-quest/play/` on the portfolio site.
- No evidence or argument cards exist in v1.2.1.
- The Round 3 "Chemistry of Fermentation" step already exists as an optional demonstration with an organizer-prepared Natural pH Indicator sample and "a small drop of the prepared acidic solution". Lemon juice is not named, and the game's components are not used.
- KNOWN_ISSUES in the game repository: no real-player or classroom playtest yet; narration not reviewed by a human; touch input untested; screen readers not audited.
