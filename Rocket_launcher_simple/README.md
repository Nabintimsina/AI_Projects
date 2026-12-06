# Orbit — Mission Control

Orbit is a small, interactive rocket-launch experience that lets visitors configure a fictional space mission and watch it unfold in a visual launch scene. It combines a mission form, a customizable illustrated rocket, a countdown, and animated flight telemetry in a single browser page.

The experience is designed for imagination and visual feedback. It does not connect to a real rocket, calculate an actual trajectory, or communicate with a launch service.

## What the app does

The page presents two main areas:

- **Mission details:** A form for naming and configuring a launch.
- **Launch scene:** A starry visual display showing the current mission, countdown, rocket animation, completion message, and flight telemetry.

The default mission is named **Starlight**, is headed to **The Moon**, uses an **8-second** flight animation, and starts with a coral **Atlas** rocket. Sound is off by default.

## Mission controls

| Control | Options and behavior |
| --- | --- |
| Mission name | Required text field, prefilled with “Starlight,” with a 28-character maximum. Leading and trailing whitespace is removed before launch. |
| Destination | The Moon, Mars, deep space, or the stars. The selected destination appears in the scene and in the completion message. |
| Flight time | Slider from 4 to 14 seconds. The selected time controls the duration of the rocket's flight animation and telemetry update. |
| Rocket color | Coral, lilac, mint, or gold. Changes the rocket's visual color. |
| Rocket model | Atlas, Swift, or Comet. Changes the illustrated rocket body's shape. |
| Countdown | 3, 5, or 10 seconds before liftoff. |
| Sound | Optional synthesized countdown and launch tones, provided by the browser's Web Audio API. Sound is disabled when the browser does not support `AudioContext`. |

## Launch experience

1. The visitor edits the mission details and selects any optional settings.
2. Selecting **Prepare for launch** validates the form. A blank mission name is rejected with a browser validation message.
3. The launch scene updates to show the mission name and destination, and the selected countdown begins.
4. At zero, the scene switches to its in-flight state. The rocket rises out of view, its flame flickers, and a smoke effect appears.
5. During the selected flight duration, the telemetry values and progress bar update.
6. When the animation finishes, the scene displays **MISSION ACCOMPLISHED**, a destination-specific arrival message, and a button to launch another mission.

The launch button is disabled while a countdown or flight is in progress, preventing overlapping launches. Starting another mission resets the scene and telemetry before beginning a new countdown.

## Flight telemetry

Altitude, velocity, and flight progress are illustrative values calculated from animation progress; they are not readings from a real vehicle:

- **Altitude:** Rounded quadratic progress multiplied by 408 km, reaching 408 km at completion.
- **Velocity:** Progress multiplied by 7.8 km/s, reaching 7.8 km/s at completion.
- **Flight:** Elapsed animation progress displayed as a percentage.

## Design and accessibility

- Dark, space-inspired interface with a responsive two-column desktop layout that stacks on narrower screens.
- CSS-drawn stars, planetary details, launch pad, rocket, flame, and smoke effects.
- Semantic form labels and controls, button pressed states for color and model choices, and live regions for countdown and arrival updates.
- Honors the operating system's reduced-motion preference by reducing animation and transition durations.
- Uses DM Sans and Space Grotesk from Google Fonts when available, with local sans-serif fallbacks.

## Implementation

The app is a static front-end page:

- `index.html` provides the page structure, mission form, launch scene, and telemetry.
- `styles.css` defines the visual design, responsive layout, and launch animations.
- `script.js` handles form validation, settings, countdown timing, synthesized audio, animation, and telemetry.

No server, account, database, or external launch API is used. Mission settings and telemetry exist only in the current page; they are not saved between visits. JavaScript is required for the interactive controls and launch sequence. Google Fonts require an internet connection to load; the page falls back to system sans-serif fonts if they are unavailable.

## Running

Open `index.html` in a modern browser. For local development, serve the project directory with any static file server and open the page at its local address.
