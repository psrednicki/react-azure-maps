# GEMINI.md - react-azure-maps

## Project Overview
`react-azure-maps` is a community-maintained React wrapper for the [Azure Maps Control](https://www.npmjs.com/package/azure-maps-control) SDK. It provides a set of declarative React components, hooks, and contexts to integrate Azure Maps into React applications (React 16.8+).

### Key Technologies
- **Framework:** React (Hooks, Context API)
- **Language:** TypeScript
- **Map Engine:** Azure Maps Control SDK
- **Build System:** Rollup (Library), Parcel (Preview/Playground)
- **Testing:** Jest, React Testing Library
- **Linting/Formatting:** ESLint, Prettier

### Architecture
The library is built on a hierarchical context-based architecture:
1.  **`AzureMapsProvider`**: Manages the main `Map` reference.
2.  **`AzureMapDataSourceProvider`**: Manages `DataSource` references (Data Layers).
3.  **`AzureMapLayerProvider`**: Manages `Layer` references (Visual Layers).

Core components like `AzureMap`, `AzureMapFeature`, `AzureMapHtmlMarker`, and `AzureMapPopup` leverage these contexts to interact with the underlying Azure Maps API.

## Building and Running

### Prerequisites
- Node.js >= 8.0.0
- npm or yarn

### Key Commands
- **Install Dependencies:**
  ```bash
  npm install
  ```
- **Build Library:**
  ```bash
  npm run build
  ```
  *(Runs `build:types` and `build:code` using Rollup)*
- **Development Mode:**
  ```bash
  npm run dev
  ```
  *(Starts Rollup in watch mode and launches a Parcel-based preview)*
- **Run Tests:**
  ```bash
  npm test
  ```
  *(Runs Jest with coverage)*
- **Linting & Formatting:**
  ```bash
  npm run lint
  npm run format
  ```
- **Type Checking:**
  ```bash
  npm run type-check
  ```

## Development Conventions

### Coding Style
- **TypeScript First:** Ensure all new components and hooks are fully typed. Use the `types.ts` file for shared interfaces.
- **Functional Components:** Prefer functional components with Hooks over Class components.
- **Context-Aware:** When adding features that interact with the map, check if they should consume `AzureMapsContext`, `AzureMapDataSourceContext`, or `AzureMapLayerContext`.

### Testing Practices
- **Jest & RTL:** Use Jest and React Testing Library for unit and component tests.
- **Coverage:** Aim for high test coverage (current coverage is visualized in `assets/coverage.png`).
- **Mocks:** Use `__mocks__/azure-maps-control.js` to mock the Azure Maps SDK in tests.

### Contribution Guidelines
- **Conventional Commits:** Commit messages must follow the [Conventional Commits](https://www.conventionalcommits.org/) specification (enforced via `commitlint`).
- **Pre-commit Hooks:** Husky runs `lint-staged` to ensure linting and formatting are applied before every commit.
- **Documentation:** Update `README.md` for API changes and ensure JSDoc comments are provided for automated documentation generation via Typedoc.

## Key Files & Directories
- `src/`: Core source code.
  - `components/`: React components (`AzureMap`, `AzureMapPopup`, etc.).
  - `contexts/`: React Context providers and consumers.
  - `hooks/`: Custom hooks for map interactions.
  - `react-azure-maps.ts`: Main entry point and public API exports.
  - `types.ts`: Global TypeScript definitions.
- `preview/`: Source for the local development preview.
- `rollup.config.js`: Configuration for the library build process.
- `jest.config.js`: Testing configuration.
