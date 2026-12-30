# Gatewake

A one-button sea rescue game for an esports booth. A storm is moving across the bay. Twelve rafts carry two people each. How many can you bring home?

![A red rescue plane in a storm](images/race.png)

## Fly

Download [Gatewake.html](release/Gatewake.html) and open it in a modern desktop browser. Everything needed to play is in the file.

* **Hold Space or press the screen** to climb. Release to dive. Approach the orange rafts low enough for the cable to reach. The bracket turns turquoise when you are in range. Touching the waves damages the hull.
* **Read the wind arrow.** A gust changes how far you drift after you release. Look ahead for thunderstorms. A close pass can earn extra points. A direct hit breaks your streak.
* **Choose your route.** A green kit repairs one plate or earns points at full health. Blue balloons are worth 250 points. Sometimes they pull you away from a rescue.
* **Pick an upgrade** after the first and second fronts. Press 1 or 2, use the left or right arrow, or tap a card. The first card takes effect automatically after ten seconds. Picks last for the current flight.
* M toggles sound. Escape clears the active flight without recording a score. B opens the spectator window.

### What carries over

Your hull, rescue streak and gear carry across three stretches of coast. Lose all hull plates and the run ends. A new pilot starts with four plates and no upgrades. More survivors always beat fewer. Points break ties, then the earlier flight takes priority. At least one rescue is required to get on the board.

The course changes daily. A new calendar day changes the wind and the position of airborne pickups and storms while keeping the same rescue schedule. Which cards you draw also depends on how you have flown so far.

| Gear | Effect |
|---|---|
| Long Line | Raises the rescue ceiling by 90 pixels |
| Storm Fins | Cuts wind displacement by 65% |
| Faraday Cage | Blocks two lightning hits |
| Reinforce | Adds a hull plate and repairs all damage |
| Star Engine | Turns a balloon into three seconds of protection |
| Quick Winch | Doubles points on the next four rescues |

## Booth setup

1. Download the repository. From its root run `python3 -m http.server 8791 --bind 127.0.0.1`. Open the [pilot screen](http://127.0.0.1:8791/) in a desktop browser.
2. Press B to open the [spectator screen](http://127.0.0.1:8791/#board) in a second window of the same browser profile. Move it to a separate display. Keep both windows visible. Run one pilot screen per profile. A local web address gives both windows a shared origin. Some browsers isolate windows opened directly from files.
3. Fly a rescue. Check that both displays show the same survivor count. The result resets after 12 seconds or the next pilot can start after 0.7 seconds. Hiding the pilot tab abandons its run.

Three fronts last 16, 17 and 18 seconds, plus up to two ten-second stops for repairs and upgrades. The crowd sees a live count delivered with BroadcastChannel. The best eight scores and a sample of the leading plane's altitude every 50 ms stay in local storage until the day changes. The blue plane is a visual trace. It cannot hit objects or steal a rescue. If storage is blocked, scores stay in memory for the session. No Wi-Fi, player names, logins or external services are needed.

## Build and test

Python 3.9+ and Node 22+ build and test the core. The optional display harness also requires a canvas implementation. The game itself has no runtime dependencies.

```sh
python3 tools/course.py --release
python3 -m unittest tests.course_test
node --test tests/race.test.cjs
npm install --no-save --no-package-lock @napi-rs/canvas@1.2.1
node tests/booth.cjs
```

The display harness loads the actual bundled scripts, using a controlled clock, synthetic browser events, a shared message bus and in-memory storage. The reference pilot in tests/flight.cjs is only used for tests and the scripted demo. It is absent from the game. See [the development notes](AI_SHOWCASE.md) for the approach, tooling and evidence.

## Credits

The flight design, weather and upgrade direction came from the entrant. OpenAI Codex generated the implementation, vector artwork, effects and automated tests. No third-party game art or music is used. Code and original art are released under the [MIT license](LICENSE). Barlow Condensed by the Barlow Project Authors is distributed separately under the [SIL Open Font License](fonts/OFL.txt).
