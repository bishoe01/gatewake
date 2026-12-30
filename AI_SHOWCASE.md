# From checking rings to saving crews

The first prototype rewarded flying through a series of rings. The entrant found that the flight lacked urgency and asked for changes in wind and weather, meaningful stakes, and a choice of rewards at intervals. That feedback changed what a good run means. In Gatewake the leaderboard compares rescued people first. A player cannot win by farming points above the boats.

## Design experiment

One supply kit arrives 14 simulation ticks after a raft in Crosswind Sound. At 120 ticks a second, that gives the pilot about 117 milliseconds to switch between the rescue band and a high supply drop. A pilot with damage has to weigh the value of a repair against the value of two more survivors. A longer cable reaches from higher up. Storm Fins reduce gusts. A player who flies a different line may be offered different equipment.

## How PyCharm helped

The game runs in a browser. Its build and route checks are Python. We used PyCharm 2026.3.0.2 in command-line mode during development. Its formatter handled the generator and Python tests. Offline inspection of the early prototype identified an acceleration variable whose initial assignment depended on the first decision tick. That led to making the initial state explicit. The rescue version initializes altitude, velocity, gust and cable state together at the start of each leg.

PyCharm's unittest runner executes four route checks. The build rejects an unsafe obstacle on a low approach, a pickup beyond the end of a leg and wind outside the design envelope. The fourth test checks the total flying time and the rescue count. The [inspection profile](.idea/inspectionProfiles/Booth.xml) is included. It does not check unresolved dependencies.

## What the assistant did

OpenAI Codex implemented the flight model, drawn assets, weather, audio and test harness. It wrote a pilot that makes a control decision 15 times a second. Running that pilot on 1,000 date seeds checks that each day's 24-person rescue is reachable. It exercises the real physics and collisions, without injecting points or changing the flight path. A separate harness exercises key and pointer events, equipment picks, two-window scoring and player handoff in the standalone build.

The demo uses scripted input and renders the bundled game code on a local canvas with a controlled clock. The two displays exchange updates through a simulated message bus. These tests establish that the route is reachable and the scoreboard resets. They do not measure a first-time player's skill or predict how a crowd will react.
