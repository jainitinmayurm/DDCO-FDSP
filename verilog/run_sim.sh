#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

echo "=== Compiling and running self-checking testbench (tb_fire_controller.v) ==="
iverilog -o tb fire_sensor_logic.v fire_controller.v tb_fire_controller.v
vvp tb

echo ""
echo "=== Compiling and running 22-cycle waveform scenario (tb_wave.v) ==="
iverilog -o tw fire_sensor_logic.v fire_controller.v tb_wave.v
vvp tw

echo ""
echo "Generated fire.vcd. Open with: gtkwave fire.vcd"
