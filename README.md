# TorqueVision
TorqueVision is a realistic automotive dashboard simulator featuring animated SVG gauges, multiple performance cars, engine sound simulation, drive modes, a premium digital cockpit UI, and an immersive startup sequence—all built with HTML, CSS, and JavaScript.
# TorqueVision

TorqueVision is a realistic automotive dashboard simulator built using HTML, CSS, JavaScript and SVG.

## Features

- SVG Analog Gauges
- Multi-Car Support
- Engine Sound System
- Drive Modes
- Gearbox Simulation
- Shift Lights
- Boot Animation
- Temperature, Fuel, Oil and Voltage Gauges

## Technologies

- HTML5
- CSS3
- JavaScript
- SVG

## Developer

Designed & Developed by Meer Nigam
Updated deployment.

## Android

Build the installable APK using `bash android/build.sh` with JDK 17 or newer and Android SDK platform/build tools 34 or newer. The Android build is fully offline at runtime; touch and desktop controls are both supported.

## v1.2.0 — driving physics and vehicle catalogue

33 selectable cars across everyday cars, hot hatches, performance cars, supercars and hypercars. Approximate representative gameplay specifications, not manufacturer-certified figures. A time-based SI simulation models power/weight, traction, rolling resistance, aerodynamic drag, service braking, coasting, automatic shifts, clutch disengagement and reverse. The same engine audio samples remain in use.

## v1.3.0 — cockpit and sound overhaul

All 33 cars have individually tuned procedural four-stroke engine audio and original car-inspired instrument clusters. Sound changes with RPM, load, shifting, induction, and drive mode; no OEM recordings are claimed. Manual paddle mode is selected with AUTO/MANUAL; choose D then use the +/- controls (Q/E on keyboard). Clutch remains available. The simulated gearbox rejects over-rev downshifts; manual gears affect speed limits and pulling power. Race, Sport+, Sport, Comfort, Eco have progressively different throttle maps, shift points, shift time, engine braking, and acoustic character.

## v1.4.0 — all-analogue cockpit update

All 33 cars have two working physical-style analogue instruments. Each car has a distinct combination of bezel geometry, needle profile, dial surface, tick treatment, scale sweep and color scheme. Each instrument is individually calibrated to the car's simulated speed and RPM range, with a fixed red zone and supplementary digital readouts. The drive-mode accents and the existing fuel, oil, temperature and voltage meters remain active. These are original car-inspired designs, not exact OEM clusters.

## v1.5.0 — dedicated cabin interiors

All 33 cars now load a dedicated original Canvas-rendered cockpit surround: individually selected dashboard architecture, upholstery, material texture, air vents, steering-wheel geometry, spokes, console, windshield rake and lighting. Every drive mode changes the cabin ambient illumination. The Cabin/Gauges switch toggles the art without altering the car, transmission, audio or gauges. The wheel can be dragged or moved with the left/right arrow keys and returns to centre; steering is cosmetic in this dashboard simulator. Designs are car-inspired artwork, not OEM replicas or photographs. All art is generated offline.

## v1.6.0 — Android audio, brakes and landscape
The Android activity requests sensorLandscape independently of system auto-rotate and uses the media volume stream.
Native AudioTrack PCM rendering uses per-car pressure pulses, revs, load, induction, shifts and drive-mode ambience; Web Audio remains available on the web and as a fallback. Audio can be muted or retried via the sound button.
A simulated brake-disc temperature gauge estimates front brake heat from friction work and cooling from road speed. Its capacity and high-temperature band vary by vehicle. These are approximate simulation values, not manufacturer temperature specifications.

## v1.7.0 — Manufacturer specifications, progressive pedals and engine acoustics
- All 33 cars use the supplied manufacturer-specification PDF's trims, units, verified torque, weights, performance and gear counts. Missing figures are labelled as simulation estimates; ranges are preserved.
- Drag across the accelerator/brake from left (0%) to right (100%) while holding; release to return to zero. Both pedals can be controlled independently. W/S remain full-pressure keyboard controls.
- Native engine synthesis uses per-car cylinder-bank firing, displacement, exhaust paths and resonances, muffling, intake, induction, hybrid whine and drive-mode acoustics. This is original model-based synthesis, not authentic manufacturer recordings.

## v1.7.1 — Vertical progressive pedals
- Hold and slide the accelerator or brake upwards for more pressure, downwards for less. Fill grows from bottom to top; release returns the pedal to 0%.
- Side-by-side brake (left) and accelerator (right) with taller touch targets; the clutch remains a momentary button.

## v2.0.0 — Electric and collector expansion
- 50 cars: original 33 PDF-spec vehicles plus 8 battery-electric vehicles and 9 rare/classic cars.
- Electric drivetrains: direct drive (Taycan uses two automatic gears), regenerative braking levels 0–3, battery state of charge, power/energy/regen and pack-temperature instrumentation, battery power derating, friction-brake heat and fade. No petrol idle or manual clutch on battery-electric cars.
- Original 50 individually styled clusters, cabins and engine/motor sound profiles. Synthesis is not a recording of the real vehicle.
- Garage search, automatic simulated 0–100 km/h and quarter-mile timing, best times stored locally per car and mode, peak speed, drive power, and stopped P/N pit service (refuel or recharge/reset thermal readings).
- Expansion reference links and explicit estimates are in `expansion.js`; figures with ~ are gameplay estimates, not manufacturer-certified. Tire and battery physics remain approximations.
