// The homepage: a cinematic cover, not a summary of the portfolio.
// Name, identity, one-line introduction, the tarot scene, navigation and the
// way on to chapter 02.
export function cover({ deckVersion, contactLinks, header, head, assets = '../../assets/' }) {
  const tarot = assets + 'projects/generate-deeplight-games/tarot-card-design-v2-tight-758.webp';
  const extra = `<script>document.documentElement.classList.add('js-anim');try{var gc=document.createElement('canvas');if(gc.getContext('webgl2')||gc.getContext('webgl'))document.documentElement.classList.add('gl')}catch(e){}</script>
<script type="importmap">{"imports":{"three":"./vendor/three/three.module.js","three/addons/":"./vendor/three/addons/"}}</script>
<link rel="stylesheet" href="css/deck.css?v=${deckVersion}">
<script type="module" src="js/chapter-deck.js?v=${deckVersion}"></script>
<link rel="modulepreload" href="js/scene.js?v=${deckVersion}">
<link rel="modulepreload" href="js/tarot-engine-c2.js?v=${deckVersion}">
<link rel="modulepreload" href="vendor/three/three.module.js">
<link rel="modulepreload" href="vendor/three/three.core.js">
<link rel="preload" as="image" href="textures/tarot-base-neutral.webp">
<link rel="preload" as="image" href="textures/tarot-surface.png">
<link rel="preload" as="image" href="textures/tarot-foil.png">`;
  return `<!doctype html>
<html lang="en">
${head(extra)}
<body class="c2 is-chapter is-cover ch-01" data-chapter-index="0" data-chapter-name="Home">
${header}
<main id="main" class="cover-main">
  <div class="cover">
  <div class="stage scene"><canvas aria-hidden="true"></canvas><img class="scene-poster" src="${tarot}" width="758" height="1476" alt="The tarot card designed by Caiyi Shen for Generate / Deeplight Games: an ornate gold frame with crescent moons and four-pointed stars around an arched compass-star panel above a cream text panel." fetchpriority="high"></div>
  <h1 class="cover-name"><span class="w w1">Caiyi</span> <span class="w w2">Shen</span></h1>
  <div class="cover-meta">
    <p class="cover-role"><span>Game Designer</span><i>·</i><span>Player Experience Researcher</span><i>·</i><span>Artist</span></p>
  </div>
  <button type="button" id="spread" disabled aria-expanded="false" aria-controls="choices">Explore work</button>
  <nav id="choices" aria-label="Choose a chapter" data-no-chapter inert>
    <p>Choose a chapter</p>
    <a href="game-design.html">Game Design</a>
    <a href="research.html">Research</a>
    <a href="art.html">2D &amp; 3D Art</a>
    <button type="button" id="return">←　Back to cover</button>
  </nav>
  <a class="cover-credit" href="projects/generate-deeplight-games.html#tarot-card">Tarot card<br>original artwork · Deeplight Games</a>
  <a class="c2-next" href="#about"><span class="down-icon" aria-hidden="true">↓</span><span><span class="nt">About me</span><span class="gesture"><span>Scroll or click</span><span>Swipe up or tap</span></span></span></a>
  </div>
  <section class="about" id="about" aria-labelledby="about-title">
    <div><p class="eyebrow">About me</p><h2 id="about-title">Hi, I’m Caiyi.</h2></div>
    <div class="bio">
      <p>I design games, draw characters, and study how people play.</p>
      <p>I studied psychology at the University of Wisconsin–Madison and I’m now pursuing an M.S. in Game Science and Design at Northeastern University.</p>
      <p>When I taught Chinese characters, I noticed that some children were still developing the fine motor skills they needed to write. That experience led me to design <a href="works/echoes-of-chinese-characters.html">a tabletop game</a> where children build characters by hand.</p>
      <p>For <a href="projects/threshold.html">Threshold</a>, I designed a playtest to see how players used clues to navigate a changing neighborhood. At <a href="research/neural-entrainment.html">QLAB</a>, I design visual stimuli for EEG experiments with children.</p>
    </div>
  </section>
</main>
<footer class="page-foot">
  <nav aria-label="Next section"><a class="onward-link" data-next-chapter href="research.html"><span class="onward-label">Next</span><span class="onward-title">Research <span class="arrow" aria-hidden="true">→</span></span></a></nav>
  ${contactLinks}
  <p class="colophon">&copy; <span data-year>2026</span> Caiyi Shen</p>
</footer>
</body>
</html>
`;
}
