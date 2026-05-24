# React Hooks Monadic Showcase — TODO

## Setup & Infrastructure
- [x] Install all dependencies (immutable, fp-ts, @reduxjs/toolkit, react-redux, @react-three/fiber, @react-three/drei, @metamask/sdk-react, react-syntax-highlighter, custom-react-hooks)
- [x] Create todo.md (this file)
- [x] Dark theme CSS variables and global styles
- [x] Tabbed navigation dashboard layout (Hooks, Immutable Components, Monadic, 3D, Wallet, Redux)
- [x] Global CodeSnippet component with dark syntax highlighting and copy-to-clipboard

## Backend (tRPC)
- [x] Hook metadata endpoint (list of hooks with name, description, category)
- [x] Component registry endpoint (immutable + monadic components metadata)
- [x] Demo data endpoint (sample data for RTK Query demo)
- [x] Package registry endpoint (publishable packages info)

## Tab: Immutable Components
- [x] ImmutableList React component using Immutable.js List
- [x] ImmutableQueue React component using Immutable.js List as queue
- [x] Live demo panel: add/remove/peek operations with animated transitions
- [x] Code preview panel side-by-side with live demo

## Tab: Monadic
- [x] OptionComponent: renders Some/None with fp-ts Option
- [x] EitherComponent: renders Right/Left with fp-ts Either
- [x] TaskEitherComponent: async fp-ts TaskEither with loading state
- [x] pipe() and flow() interactive demo with composable transformations
- [x] Code preview for each monadic pattern

## Tab: Redux
- [x] Counter slice demo (RTK createSlice)
- [x] Todo slice demo (RTK createSlice with entities)
- [x] RTK Query demo (fetchBaseQuery hitting tRPC demo endpoint)
- [x] Live state inspector panel (real-time Redux DevTools-style view)
- [x] Code preview for slice and query patterns

## Tab: Hooks Gallery
- [x] useDebounce hook playground
- [x] useStorage hook playground (localStorage/sessionStorage)
- [x] useWindowSize hook playground
- [x] useClickOutside hook playground
- [x] useHover hook playground
- [x] useToggle hook playground
- [x] useAsync hook playground
- [x] useMediaQuery hook playground
- [x] Individual interactive playground for each hook
- [x] Code preview for each hook

## Tab: 3D
- [x] React Three Fiber canvas setup
- [x] OrbitControls from Drei
- [x] Environment map (Drei Environment)
- [x] Animated geometry demos (rotating box, sphere, torus)
- [x] ContactShadows and lighting
- [x] Code preview for 3D scene

## Tab: Wallet
- [x] MetaMask SDK React provider setup
- [x] Connect wallet button with MetaMask hooks
- [x] Display account address and chain ID
- [x] Sign message demo with result display
- [x] Code preview for wallet integration

## Packages Directory
- [x] /packages/immutable-components/package.json (npm/pnpm ready)
- [x] /packages/monadic-components/package.json (npm/pnpm ready)
- [x] /packages/react-hooks-collection/package.json (npm/pnpm ready)
- [x] Source files exported from each package
- [x] pnpm-workspace.yaml at root

## Polish & QA
- [x] Copy-to-clipboard on ALL code snippets across every tab
- [x] Responsive layout and spacing
- [x] Smooth tab transitions
- [x] Loading states and error boundaries
- [x] Vitest unit tests for core utilities (14 tests passing)
- [x] Final checkpoint and delivery
