import fireSensorLogic from '../../../verilog/fire_sensor_logic.v?raw';
import fireController from '../../../verilog/fire_controller.v?raw';
import tbFireController from '../../../verilog/tb_fire_controller.v?raw';
import tbWave from '../../../verilog/tb_wave.v?raw';

export interface VerilogFile {
  filename: string;
  label: string;
  role: string;
  source: string;
}

export const VERILOG_FILES: VerilogFile[] = [
  {
    filename: 'fire_sensor_logic.v',
    label: 'Sensor Logic',
    role: 'Combinational ANY & CONFIRM (majority)',
    source: fireSensorLogic,
  },
  {
    filename: 'fire_controller.v',
    label: 'Controller FSM',
    role: '6-state Moore FSM & 3-bit timer counter',
    source: fireController,
  },
  {
    filename: 'tb_fire_controller.v',
    label: 'Testbench',
    role: '8 combs, T01–T17, 5,000-cycle random safety check',
    source: tbFireController,
  },
  {
    filename: 'tb_wave.v',
    label: 'Waveform TB',
    role: '22-cycle scenario generating fire.vcd',
    source: tbWave,
  },
];
