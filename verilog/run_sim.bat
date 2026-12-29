@echo off
setlocal
cd /d "%~dp0"

echo === Compiling and running self-checking testbench (tb_fire_controller.v) ===
iverilog -o tb fire_sensor_logic.v fire_controller.v tb_fire_controller.v
if errorlevel 1 exit /b 1
vvp tb
if errorlevel 1 exit /b 1

echo.
echo === Compiling and running 22-cycle waveform scenario (tb_wave.v) ===
iverilog -o tw fire_sensor_logic.v fire_controller.v tb_wave.v
if errorlevel 1 exit /b 1
vvp tw
if errorlevel 1 exit /b 1

echo.
echo Generated fire.vcd. Open with: gtkwave fire.vcd
endlocal
