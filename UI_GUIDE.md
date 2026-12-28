# FloatChat UI Design Guide

## 1. Design Philosophy: Abyssal Telemetry
FloatChat is an AI-powered oceanographic research assistant for ARGO autonomous profiling floats across the **Indian Ocean**, **Arabian Sea**, and **Bay of Bengal**. The interface combines the clarity of a modern conversational AI workspace with the precision of a marine CTD (Conductivity, Temperature, Depth) telemetry console.

- **Clarity over clutter**: High-density scientific metadata (WMO IDs, coordinates, pressure in `dbar`, temperature in `°C`, salinity in `psu`) is organized into scannable, tabular-aligned modules.
- **Spatial + Conversational**: Oceanographic queries are inherently spatial and depth-oriented. Chat sits alongside a live regional float explorer, coordinate map, and profile telemetry inspector.
- **Graceful resilience**: Regional summaries and float profiles are served directly from the processed ARGO dataset so the explorer and map remain interactive even when the LLM agent backend is offline.

---

## 2. Color System & Tokens

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#060d17` | Primary application viewport background |
| `--bg-surface` | `#0c1624` | Sidebar, inspector panels, and message cards |
| `--bg-elevated` | `#132236` | Interactive cards, hover states, input wells |
| `--border-subtle` | `#1e334d` | 1px hairlines separating workspace zones |
| `--border-active` | `#22d3ee` | Focused inputs and selected float cards |
| `--text-primary` | `#f1f5f9` | Headings, primary copy, chat responses |
| `--text-secondary` | `#94a3b8` | Labels, metadata keys, secondary descriptions |
| `--text-muted` | `#64748b` | Timestamps, units, disabled states |
| `--accent-cyan` | `#22d3ee` | Primary CTA, active region, Indian Ocean markers |
| `--accent-teal` | `#14b8a6` | Bay of Bengal markers, salinity indicators |
| `--accent-amber` | `#f59e0b` | Arabian Sea markers, surface temperature highlights |
| `--status-ok` | `#10b981` | Backend `/health` online indicator |
| `--status-error` | `#f43f5e` | Backend offline or validation errors |

---

## 3. Typography & Data Formatting
- **UI & Headings**: `Geist` (`--font-geist-sans`) — clean, geometric legibility for conversational prose and panel headers.
- **Telemetry & Identifiers**: `Geist Mono` (`--font-geist-mono`) with `font-variant-numeric: tabular-nums` for:
  - Float WMO numbers (`WMO 6990610`) and cycle numbers (`Cycle 071`)
  - Geographic coordinates (`20.63°N, 62.47°E`)
  - Depth / Pressure (`0.2 – 2009.6 dbar`)
  - Temperature (`3.14 – 26.85 °C`) and Salinity (`34.85 – 36.55 psu`)

---

## 4. Layout Architecture (3-Zone Desktop Workspace)

1. **Top Telemetry Header (`56px`)**
   - FloatChat brand mark + dataset scope badge
   - Region quick-filter pills (`All Regions`, `Indian Ocean`, `Arabian Sea`, `Bay of Bengal`)
   - Live Agent API status pill (polls `/api/health`)

2. **Left Rail — Regional Coverage & Float Explorer (`320px`)**
   - Regional summary cards showing total index records and downloaded profiles
   - Search input (filter by WMO ID, filename, or institution)
   - Scrollable list of ARGO float profiles; selecting a float updates the Telemetry Inspector and offers a one-click **"Ask FloatChat about this float"** action

3. **Center Stage — Conversational AI Workspace (`flex-1`)**
   - Empty state with domain-specific starter prompts
   - Message stream with distinct user and assistant bubbles, formatted markdown-lite rendering, and highlighted WMO/cycle references
   - Docked composer with `Enter` to send (`Shift+Enter` for newline) and active region context indicator

4. **Right Panel — Spatial Map & CTD Profile Inspector (`360px`)**
   - Interactive SVG lat/lon scatter plot of the Indian Ocean basin (`30°E–105°E`, `45°S–30°N`) with clickable float markers color-coded by region
   - Selected float detail card: coordinates, observation timestamp, depth range bar, temperature span, and salinity span

---

## 5. Responsive Behavior
- **Desktop (`>= 1280px`)**: Full 3-column workspace (`Explorer | Chat | Map & Inspector`).
- **Tablet (`768px – 1279px`)**: 2-column layout with Chat + toggleable Explorer/Inspector drawer.
- **Mobile (`< 768px`)**: Single-column tabbed view (`Chat`, `Floats`, `Map`) in the top bar for unobstructed interaction.
