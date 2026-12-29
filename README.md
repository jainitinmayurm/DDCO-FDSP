# Automatic Fire Detection and Sprinkler Control

Interactive digital-logic demonstration and Verilog HDL simulation suite for **Digital Design and Computer Organization (25BCS303)**, Third Semester B.E. CSE (AIML), **AMC Engineering College** (Autonomous Institution under VTU Belagavi), Academic Year **2026–27**.

> Software simulation only — no physical sensors, relays, or sprinkler valves are used. Not a certified life-safety system.

## Repository Structure

```text
.
├── verilog/
│   ├── fire_sensor_logic.v      # Combinational ANY and CONFIRM (majority) logic
│   ├── fire_controller.v        # 6-state Moore FSM + 3-bit counter (VERIFY_N=3, CLEAR_N=5)
│   ├── tb_fire_controller.v     # 8 combinations, T01–T17 directed tests, 5,000-cycle random check
│   ├── tb_wave.v                # 22-cycle demonstration scenario generating fire.vcd
│   ├── run_sim.sh               # Unix/macOS compile & run script
│   └── run_sim.bat              # Windows compile & run script
├── web/                         # React + Vite + TypeScript + Tailwind CSS dual-mode simulator
├── vercel.json                  # Vercel deployment configuration (builds web/ from repo root)
└── .gitignore
```

## Quickstart — Interactive Web Simulator

```bash
cd web && npm run dev
```

Or from the repository root:

```bash
npm --prefix web install
npm --prefix web run build
```

Run the engine parity test suite:

```bash
cd web && npx vitest run
```

## Verilog Simulation (Icarus Verilog)

On macOS/Linux:

```bash
cd verilog && chmod +x run_sim.sh && ./run_sim.sh
```

On Windows:

```bat
cd verilog && run_sim.bat
```

Manual commands:

```bash
iverilog -o tb fire_sensor_logic.v fire_controller.v tb_fire_controller.v && vvp tb
iverilog -o tw fire_sensor_logic.v fire_controller.v tb_wave.v && vvp tw
gtkwave fire.vcd
```

## Team & Guidance

- **Course:** Digital Design and Computer Organization (`25BCS303`)
- **Department:** Computer Science & Engineering (AI & ML), AMC Engineering College, Bengaluru
- **Academic Year:** 2026–27
- **Project Guide:** Prof. N Kavita Reddy
- **Team Members:** Jai Nitin Mayur M, Jai Nithesh Mayur M, Bhavish P S, Chiranth L Urs, Harsha K Shetty
