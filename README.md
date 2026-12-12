# Pikachu Moves (repo: magic-moves)

Motion games for kids, all with a Pikachu theme. The MacBook camera watches their bodies; they play with their hands, shown on the TV.

Run: `python3 -m http.server 8765 --bind 127.0.0.1` in this folder, then open http://localhost:8765 in Chrome.

```
index.html           home page: pick a game
games/<name>/        one folder per game (index.html + its own music/pictures)
  snitch/            Catch the Poké Balls: right hand = Pikachu's lightning catches Poké Balls, avoid grumpy rain clouds
  broom/             Pikachu Surf Race: move body left/right to surf through rings, both hands up = boost
  patronus/          Thunderbolt vs Grumpy Ghosts: hold the hand on a ghost to charge a Thunderbolt, both hands up = Super Thunder
  feather/           Balloon Bounce: keep falling Pikachu balloons up with the hand
  dragon/            Snorlax Berry Hunt: pick berries while Snorlax sleeps, FREEZE when he wakes up
  spiders/           Pikachu Forest Jump: jump over logs and rocks, duck under grumpy bats and webs
  hat/               Pikachu Says: Pikachu calls a pose, copy it fast
  spells/            Thunder Shapes: trace the shape in the air with the lightning hand
  owls/              Poké Ball Delivery: take Poké Balls from flying birds, put them in the box with the same color
  duel/              Pikachu Battle: sisters battle; right hand flicks thunderbolts, left hand up = shield
  dino/              Viridian Forest Run: jump over roots, duck under grumpy birds (2 players = top/bottom lanes)
  run/               Run to the Pokémon Center: run in place (knees up) to race from Pallet Town
  jacks/             Jumping Jack Thunder: jumping jacks charge Pikachu, 10 = a big THUNDER
  sword/             Iron Tail Smash: swing both hands to smash rocks and Team Rocket balloons, not the Poké Ball or Pichu
  tower/             Climb Mt. Moon: climb in place (hands over head in turn) to reach the Moon Stone
  basilisk/          Onix Escape: jump the tail, duck the head, bonk the tired rock snake Onix
shared/              used by every game
  pika.js            Pikachu theme: voice, 8-bit sounds, music, drawPikachu/Poké Ball/bolt/meadow, trophy
  pika/              Pikachu voice clips (made with the Mac voice `say`, played fast = squeaky)
  recorder.js        records the camera + microphone each round; end screen: Replay / Save video (else deleted)
  tracking.js        camera + body tracking (MediaPipe pose, 2 players)
  look.js            Camera Dim/Normal/Bright setting (per game) + drawCameraOver()
  kids.js            players: names + faces, drawKidFace(), kidImg()
  kids.example.js    example for shared/private/kids.js
  lib/               MediaPipe library + model, downloaded so it works offline
  music/             NOT in git: pika-game.mp3 (during play), pika-winner.mp3 (trophy screen); else music made by code
  private/           NOT in git: kids.js (real names) + photos/ (face photos) + sounds/<word>.mp3 (own Pikachu voice, optional)
.venv/               Python + Playwright, only for testing
```

New game: copy `games/snitch/` to `games/<name>/`, change it, add a card in `index.html`.
Test a short round: add `?t=10` to the game address (10 second round).
Not in git (see .gitignore): shared/private/ (kids' names + photos), shared/music/ (songs we do not own),
.venv/. Without them the games still run: default player names, and music made by code.
