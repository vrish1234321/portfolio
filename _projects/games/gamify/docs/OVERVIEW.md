---
layout: post
title: Gamify - Overview
description: OVERVIEW starting documentation for this sample RPG game 
category: Gamify
breadcrumb: true
permalink: /gamify/overview
---

## Directory Structure

Project-friendly project organization for the introductory gamify experience.

```text
_projects/games/gamify/
├── index.ipynb
├── Makefile
├── favicon.png
├── levels/
│   ├── GameLevelPlatform.js
│   ├── GameLevelWater.js
│   ├── GameLevelDesert.js
│   ├── GameLevelEnd.js
│   ├── GameLevelOverworld.js
│   ├── GameLevelStarWars.js
│   └── PlatformerMini.js
├── images/
├── RISHIKA/
│   ├── IMAGES/
│   └── LEVELS
└── docs/
    ├── OVERVIEW.md
    └── WATER.md
```

Runtime/distributed outputs are generated into GitHub Pages folders by Makefile:

- _notebooks/projects/gamify/
- _posts/projects/gamify/
- assets/js/projects/gamify/
- images/projects/gamify/

## Development Workflow

Primary SDLC workflow:

```bash
make dev
```

This is the main build-and-test loop for development. It starts Jekyll and the registered project watchers so edits are copied, converted, and regenerated automatically.

Validate this project after make dev when you want to force a full re-copy of distributed files.

Use this when:

- You renamed files or folders.
- You want to confirm files were copied to expected runtime directories.
- You want to isolate one project's distribution behavior while debugging.

```bash
make -C _projects/games/gamify build
make -C _projects/games/gamify docs # docs are not in make dev
```

Validate all registered projects when you need a repo-wide distribution refresh or consistency check.

Use this when:

- Multiple projects were renamed or restructured.
- You want to verify all registered project outputs in one run.
- You want a quick pre-commit sanity check for project distribution.

```bash
make build-registered-projects
make build-registered-docs # docs are not in make dev
```

## CI/CD Targets and Action Logs

GitHub Actions uses the same registered targets:

```yaml
- name: Build registered projects
  run: |
    make build-registered-projects
    make build-registered-docs
```

Expected Actions log lines for project-level visibility:

- 📦 Building project: gamify
- 📚 Building docs for: gamify

If docs verification is enabled in workflow, expect summary lines similar to:

- Registered project docs found: <count>
- Sample generated docs:

These logs are the quickest way to confirm _projects registration and distribution are running in CI.

## Edit/Save Workflow

1. Edit files in _projects/games/gamify/
2. Save file and let auto-distribution run.
3. Jekyll regenerates affected pages.
4. Refresh browser and validate changes.

## Path Guidance

Use runtime absolute paths in code.

```javascript
// Image path from gameEnv
const sprite = gameEnv.path + '/images/projects/gamify/knight.png';

// Shared game engine import
import GameControl from '/assets/js/GameEnginev1.1/essentials/GameControl.js';
```

## What Each Game File Does

Think of the game like a theater: the notebook is the running order, each level file builds a stage, and the game engine is the stage manager.

### The active five-level sequence

`index.ipynb` imports the level classes and puts them in an array:

```javascript
export const gameLevelClasses = [
  GameLevelPlatform,
  GameLevelPlatform,
  GameLevelWater,
  GameLevelDesert,
  GameLevelEnd
];
```

An array is an ordered list. The game uses this order for its level menu and for moving forward. The first two entries use the same platformer class, but it chooses a different enemy for Level 2. Level 5 is the final level; there is no Level 6 in this array.

### Files used by the active game

- **`levels/GameLevelPlatform.js` — Levels 1 and 2.** Builds the platform stages from a background, floor/platform barriers, a player, an enemy, and coins. It creates health bars and a score display, handles Space-bar projectiles, and checks for victory or defeat. Its `ResettingEnemy` class extends the engine's enemy and sends the player back to the starting position after a collision. Level 1 uses Farquaad; Level 2 uses Vector and water-balloon-shaped projectiles.
- **`levels/GameLevelWater.js` — Level 3.** Builds the water-themed stage with the player, a portal NPC, coins, and three enemies. The `PatrolEnemy` class gives enemies different movement patterns. Space throws paintballs, B throws water balloons, and the level updates health and coin displays. Reaching the coin target or running out of health pauses the level. Talking to the Java portal NPC can launch the Star Wars side game.
- **`levels/GameLevelDesert.js` — Level 4, the water-balloon challenge.** Despite the filename, its display name is “Water Balloon.” It counts 100 balloon clicks, animates 100 droplets bursting outward, waits for the animation, then tells `GameControl` to move to Level 5.
- **`levels/GameLevelEnd.js` — Level 5, the final droplet challenge.** Uses `HOLI.jpg` for the main background and creates 100 droplet images. Each gets a position and direction; the update method moves them and bounces them off the edges. Pointer movement catches droplets near the cursor and updates the counter. Catching all 100 displays the win message. The active objects in this level are the backgrounds and `WaterDropletField`; older character, portal, eye-counter, and timer code still in the file is not connected to the active level setup.

### Other level and mini-game files

- **`levels/GameLevelStarWars.js` — side game for Level 3.** Creates an AT-AT background, a snowspeeder player, a turret NPC, and two projectile objects. It is launched by interacting with the portal NPC in `GameLevelWater.js`; it is not one of the five main levels. The snowspeeder is configured to move with W, A, S, and D.
- **`levels/GameLevelOverworld.js` — older Minecraft-style hub.** Contains Steve, a villager, a Creeper, movement/collision behavior, and a small platformer launched by the villager. It is not in the active level list.
- **`levels/PlatformerMini.js` — standalone mini-platformer experiment.** Draws its own canvas and implements player movement, jumping and gravity, platforms, an enemy, a chicken NPC, and a sword collectible. This file is not imported by the active level list; `GameLevelOverworld.js` contains its own embedded mini-platformer code.
- **`RISHIKA/LEVELS` — saved earlier draft.** This is an older platformer version kept as a reference. The active game imports the files in `levels/`, not this draft.

### Supporting project files

- **`Makefile`** copies JavaScript and image assets into the website's runtime folders. Its `docs` target publishes Markdown notes, and its `build` target also converts the game notebook.
- **`images/` and `RISHIKA/IMAGES/`** hold game pictures. The Makefile copies selected source images, including `HOLI.jpg`, the balloon, and droplets, to the paths used by the game.
- **`docs/OVERVIEW.md`** is this guide. **`docs/WATER.md`** is a sample write-up for documenting a level.
- **`favicon.png`** is a small icon image copied with the project assets.
- **`GameControl`**, imported from the shared game engine, starts a level and advances to the next item in the level array when a level calls `endLevel()`.

## Definitions of the Game Code

Here are common symbols you will see while reading the game code:

```javascript
const REQUIRED_CLICKS = 100;
let clickCount = 0;

if (clickCount === REQUIRED_CLICKS) {
  burstIntoDroplets();
}
```

- **`const`** makes a name that cannot be reassigned. The click goal stays 100. (If the value is an object or array, its contents may still be changed.)
- **`let`** makes a name that can be reassigned. The click count changes as the player clicks.
- **`=`** assigns a value; **`===`** checks whether two values are equal; **`+= 1`** adds one to the current value.
- **`class`** is a blueprint. **`constructor`** sets up a new object made from that blueprint.
- **`this`** means “this particular object,” such as this level's own click count or game environment.
- **A function/method** is a named set of instructions. Values inside parentheses are its inputs, also called parameters.
- **`if`** chooses whether instructions run. **`for`** repeats instructions, such as creating all 100 droplets.
- **An array**, written with `[ ]`, is an ordered list. **An object**, written with `{ }`, groups named details such as an image's source and position.
- **`import` / `export`** let files share code. **`return`** exits a function and can send a value back to its caller.
- **`=>`** makes a short callback function. **`?.`** safely checks a value before reading a property from it.
- **Backticks** create template strings; `${clickCount}` inserts the current value into text.

### How JavaScript controls the page and movement

- `document.createElement()` creates a page element, such as a button or image. `appendChild()` adds it; `remove()` removes it.
- `addEventListener()` asks the browser to run a function when an event happens, such as a click or pointer movement.
- `Object.assign(element.style, ...)` applies CSS styling from JavaScript.
- `setTimeout()` schedules something after a delay. `requestAnimationFrame()` asks the browser to run the next animation update.
- `Math.random()` makes a random value; `Math.cos()` and `Math.sin()` help turn an angle into horizontal and vertical movement.
- A level's `update()` method is called repeatedly while it is running. It refreshes scores, moves objects, and checks game rules. A `destroy()` method removes temporary elements and event listeners when leaving the level.

### More JavaScript words and symbols

| Code | Definition |
| --- | --- |
| `extends` | Makes a new class inherit behavior from another class. `PatrolEnemy extends Enemy` starts with the engine enemy behavior and adds patrol behavior. |
| `super(...)` | Calls the parent class's constructor or method. A custom enemy uses `super(data, gameEnv)` to get its basic enemy setup. |
| `static` | Stores a value on the class itself, not on each object. `GameLevelClicker.displayName` is the menu name for that level class. |
| `new` | Creates an object from a class, such as `new Image()` or `new Map()`. |
| `for...of` | Loops through each item in a list, such as each droplet in `this.droplets`. |
| `.map()` | Makes a new list by transforming each item. The level code uses it to turn coin positions into coin objects. |
| `...items` | The spread syntax. It inserts the items from an array, or the properties from an object, into another array or object. |
| `condition ? A : B` | A short if/else expression: use `A` when the condition is true, otherwise use `B`. |
| `?.` | Optional chaining. It reads a property only if the value before it exists, avoiding an error when that value is missing. |
| `??` | Uses a backup value only when the value on the left is `null` or `undefined`. |
| `&&` / `||` / `!` | Logical AND / OR / NOT. These combine or reverse true/false checks. |
| `!==` | Checks that two values are not equal, without converting their types. |
| `%` | Remainder after division. The droplet code uses `index % 10` to place droplets in columns. |
| `null` | An intentionally empty value, often used before a timer or object exists. |
| `undefined` | A value that has not been given a value. |
| `try { ... } catch (error) { ... }` | Runs code that might fail and handles an error if one occurs. |
| `instanceof` | Checks whether an object was created from a particular class, for example whether a game object is a `Player`. |

### Useful built-in tools

| Code | Definition |
| --- | --- |
| `new Map()` | Creates a collection that stores values by key. The water level uses it to find a health bar for a particular enemy. |
| `Number(value)` / `String(value)` | Convert a value into a number or text. |
| `Math.min()` / `Math.max()` | Pick the smaller or larger number; together they can keep a position inside the game area. |
| `Math.hypot(x, y)` | Calculates the straight-line distance from horizontal and vertical differences; Level 5 uses it to check cursor distance. |
| `Math.random()` | Returns a random number, used to vary droplet direction and speed. |
| `Date.now()` / `performance.now()` | Read the current time. `performance.now()` is useful for measuring short animation or movement intervals. |
| `setInterval()` / `clearInterval()` | Start or stop a function that repeats on a timer. |
| `requestAnimationFrame()` / `cancelAnimationFrame()` | Ask the browser to run or stop a frame of an animation. |
| `event.code` / `event.target` | `code` identifies the pressed key; `target` is the page element that received the event. |
| `role`, `aria-label`, `aria-live`, `alt` | Accessibility information that helps screen readers describe game controls, status messages, and images. |

### Game-engine data words

These are settings passed to the shared game engine when a level creates a player, enemy, or other object:

| Setting | Definition |
| --- | --- |
| `gameEnv` | The current game environment: it provides the play area size, container, game objects, shared stats, asset path, and game controls. |
| `gameEnv.path` | The site's base path. Code adds an image path to it to find the correct asset URL. |
| `gameEnv.innerWidth` / `innerHeight` | Width and height of the playable area, in pixels. |
| `gameEnv.container` | The page element that holds the game and its HTML overlays. |
| `gameEnv.gameObjects` | The player, enemies, coins, backgrounds, and other objects currently in the level. |
| `gameEnv.stats` | Shared game statistics, such as the number of coins collected. |
| `gameEnv.gameControl` | The level manager. Code can use it to pause, resume, or end a level. |
| `this.classes` | The list of object classes and their settings that the level asks the engine to create. |
| `data` / `spriteData` | `data` is the settings passed into an object; `spriteData` is the engine's stored sprite configuration for that object. |
| `src` / `id` / `greeting` | An asset URL / an object's identifying name / text associated with an object. |
| `INIT_POSITION` | Where an object starts. `x` is horizontal position and `y` is vertical position. |
| `position` / `velocity` | The object's current coordinates / how quickly and in which direction its coordinates change. |
| `pixels` | The original width and height of an image or sprite sheet. |
| `SCALE_FACTOR` | A setting the engine uses to size a sprite on screen; values are chosen for each sprite. |
| `STEP_FACTOR` | A player movement setting used by the engine. |
| `ANIMATION_RATE` | How quickly an animated sprite changes frames. |
| `orientation` | How many rows and columns the sprite sheet contains. |
| `hitbox` | The part of an object used for collision detection; percentages make it smaller or larger than the full image. |
| `keypress` | Which keyboard key codes move a player in each direction. |
| `GRAVITY` | Whether the player should be affected by falling/gravity behavior. |
| `walkingArea`, `speed`, `direction`, `velocity` | The area an enemy can move in / how fast it moves / which way it faces or travels / how its position changes over time. |
| `movementPattern` | A custom enemy setting such as `horizontal`, `vertical`, or `circle`. |

### What the important methods mean

Methods are named jobs inside a class. These are the jobs used most often in this game:

| Method | Definition in this project |
| --- | --- |
| `constructor(...)` | Sets up a new level or object: saves its settings, creates its display, and prepares its objects. |
| `initialize()` | Finds important objects after the engine creates them and checks that they exist. |
| `update()` | Runs repeatedly during gameplay to move things, update counters, and check rules. |
| `draw()` | Paints an object or scene onto the game canvas. `WaterDropletField.draw()` is empty because its droplets are regular webpage images instead. |
| `resize()` | Adjusts an object when the playable area changes size. |
| `destroy()` | Cleans up a level: removes its page elements, timers, and event listeners. |
| `handleTargetClick()` | Adds a click to the Level 4 balloon counter and starts the burst at 100. |
| `burstIntoDroplets()` | Creates the burst animation's 100 temporary droplet images. |
| `handlePointerMove()` / `collectAtPointer()` | Tracks the cursor and checks whether it is close enough to catch droplets in Level 5. |
| `updateCounter()` | Writes the current droplet count or the final win message on screen. |
| `patrol()` | Moves a Level 3 enemy along its chosen movement pattern. |
| `handlePaintballKeyDown()` / `throwProjectile()` | Responds to a firing key and creates a projectile. |
| `updatePaintballs()` | Moves projectiles and checks whether they hit enemies or leave the play area. |
| `takeDamage()` / `takePlayerDamage()` | Reduces player health and shows the loss state when health reaches zero. |
| `takeEnemyDamage()` | Reduces enemy health and marks the enemy defeated at zero health. |
| `handleNextLevelClick()` | Resumes the game and tells the level manager to advance after a win. |

Some larger files contain extra helper methods:

- In `GameLevelPlatform.js`, `updateHealthDisplay()` and `updateEnemyHealthDisplay()` redraw the health bars. `throwPaintball()` creates one projectile; `updatePaintballs()` moves it and checks for hits.
- In `GameLevelWater.js`, `createHealthWidget()` makes a health bar and `updateHealthWidget()` changes its value and color. `PatrolEnemy.collisionChecks()` and `handleCollisionEvent()` detect and respond to collisions.
- In `GameLevelEnd.js`, the active droplet methods are described above. The older `createDOMPortal()`, `showCompletionMessage()`, stopwatch, eye-counter, and points/balance methods belong to a previous version of the level. They are still in the file but are not called by the current Level 5 setup.
- In `PlatformerMini.js` and the mini-game nested in `GameLevelOverworld.js`, `loadImages()` prepares pictures, `start()` creates the mini-game canvas and begins play, `stop()` removes it, `update()` handles movement and collisions, and `draw()` paints the scene. The mini-game also has dialogue and death-screen helpers.
- In `GameLevelOverworld.js`, `canMoveTo()` keeps the player inside the screen; the Creeper's `checkPlayerCollision()`, `updatePosition()`, and `explode()` handle its movement and collision; the villager's `interact()` opens dialogue and can start the mini-game.
- `GameLevelStarWars.js` mainly builds its background, snowspeeder, turret, and projectile objects in its constructor.

### From source code to the website

`make dev` runs the development workflow. The project's `Makefile` copies the source code and assets into runtime folders, the notebook converter prepares the game runner, and Jekyll builds the pages. Edit the source files under `_projects/games/gamify/`, not the generated copies.

## Registration Model

Project integration into Makefile is registration-based.

1. Add project name to _projects/.makeprojects.
2. Use the project Makefile template targets: build, clean, watch, docs, docs-clean.
3. For new projects, typically only DATE_OF_CREATION and project files change.

No Makefile fragments or project-specific root targets are required.

## Version Control Strategy

Track source files in _projects. Treat distributed files as generated artifacts.

```gitignore
# Track source
!_projects/games/gamify/**

# Ignore generated distribution
_notebooks/projects/gamify/
assets/js/projects/gamify/
images/projects/gamify/
_posts/projects/gamify/
```

## Notes

This OVERVIEW is the baseline introduction to the build system concepts. Real-world, deeper references belong in the cs-pathway docs.

For an example of lightweight team documentation, see the sample GameLevelWater write-up:

- [Sample Level Documentation](/gamify/gamelevelwater)
