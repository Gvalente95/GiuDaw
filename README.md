# Web Sequencer Layout

Web DAW/sequencer project built with React + TypeScript + Tone.js.

## Quick start

- Install dependencies: `yarn install` (or `npm install`)
- Run app + API server: `yarn dev`
- Run frontend only: `yarn start`
- Build for production: `yarn build`

## API server
server.js is a very simple mini server that uses cors to serve files present in /storage/, used in development stage for testing audio library load, project management. Upon load, the App uses it to load projects data and corresponding audio files.

You can add audio files to the library by simply dragging them to /storage/user/audio-library, and they shall appear in the app.

## Useful scripts:

```bash
scripts/addToCtx.js		# `node addToCtx.js` -> to add a state in context
scripts/png_to_svg.sh # utilitary tool to converts pngs to svgs
```

## For external developers

- Architecture notes: [docs/architecture.md](docs/architecture.md)
- Playback notes: [docs/playback.md](docs/playback.md)
- Contribution workflow: [CONTRIBUTING.md](CONTRIBUTING.md)

## Project structure (high level)

- `src/app` - Start point of the app
- `src/features/` — UI and panel-level components
- `src/contexts/` — typed shared state and refs
- `src/services/` — playback, key actions, project load/save
- `src/models/` — track/region/MIDI data models
- `src/shared` - Shared UI elements / context menu options
- `storage/`, `uploads/` — local file/project storage

- architecture:
	foo_component/
		utils/
		hooks/
			useCustomHook.tsx
		Foo_component.tsx
		style.css

## Important folders

- `src/features/`: UI and panel-level behavior
- `src/contexts/`: global and panel-specific state contracts
- `src/services/`: playback, key bindings, project load/save, and utilities
- `storage/` + `uploads/`: local file/project storage used by the server

## First-time verification

1. Open the app and confirm the main sequencer layout renders.
2. Create/load a project and check track/timeline interactions.
3. Trigger transport playback and verify audio output.

## Suggested future docs

- API/storage contracts
- Project file format and serialization
- Keyboard shortcut/action map
- UI panel interactions and state ownership
