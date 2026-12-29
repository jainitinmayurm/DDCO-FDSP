import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { synthAudio } from './audio/synthAudio';
import { AboutDrawer } from './components/AboutDrawer';
import { ClockBar, type ClockSpeed } from './components/ClockBar';
import { Header, type ActiveTab } from './components/Header';
import { FsmDiagram } from './components/logic/FsmDiagram';
import { GateDiagrams } from './components/logic/GateDiagrams';
import { TruthTableKMap } from './components/logic/TruthTableKMap';
import { VerificationPanel } from './components/logic/VerificationPanel';
import { VerilogViewer } from './components/logic/VerilogViewer';
import { InputControls } from './components/zone/InputControls';
import { LiveNarrator } from './components/zone/LiveNarrator';
import { PresetBar } from './components/zone/PresetBar';
import { WaveformViewer } from './components/zone/WaveformViewer';
import { ZoneCanvas } from './components/zone/ZoneCanvas';
import type { DemoPreset } from './data/presets';
import {
  computeMooreOutputs,
  createInitialRegisters,
  describeNextTransitionHint,
  describeOutputsRationale,
  evaluateSensors,
  injectUnusedState,
  stepController,
  type ControllerInputs,
  type ControllerRegisters,
  type TransitionId,
  type WaveformSample,
} from './engine/fireController';

const INITIAL_INPUTS: ControllerInputs = {
  smoke: false,
  heat: false,
  flame: false,
  manualCall: false,
  ack: false,
};

function makeInitialSample(): WaveformSample {
  return {
    cycle: 0,
    smoke: false,
    heat: false,
    flame: false,
    manualCall: false,
    ack: false,
    reset: false,
    anyDet: false,
    confirm: false,
    state: 0,
    count: 0,
    normalLed: true,
    warningLed: false,
    alarm: false,
    sprinkler: false,
    reason: 'System reset to NORMAL (000). Toggle inputs or run a guided preset to explore.',
  };
}

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('zone');
  const [aboutOpen, setAboutOpen] = useState(false);
  const [muted, setMuted] = useState(true);

  const [inputs, setInputs] = useState<ControllerInputs>(INITIAL_INPUTS);
  const [regs, setRegs] = useState<ControllerRegisters>(() => createInitialRegisters());
  const [cycle, setCycle] = useState(0);
  const [lastTransition, setLastTransition] = useState<TransitionId>('RESET');
  const [lastReason, setLastReason] = useState<string>(
    'System initialized via synchronous reset to NORMAL (000). Toggle sensors or pick a preset, then step +1 Clock Edge.'
  );
  const [history, setHistory] = useState<WaveformSample[]>(() => [makeInitialSample()]);

  // Auto-clock
  const [autoRunning, setAutoRunning] = useState(false);
  const [speed, setSpeed] = useState<ClockSpeed>(1);

  // Guided presets
  const [activePreset, setActivePreset] = useState<DemoPreset | null>(null);
  const [presetIndex, setPresetIndex] = useState(0);
  const [presetPlaying, setPresetPlaying] = useState(false);

  const inputsRef = useRef(inputs);
  inputsRef.current = inputs;
  const regsRef = useRef(regs);
  regsRef.current = regs;
  const cycleRef = useRef(cycle);
  cycleRef.current = cycle;

  const sensors = useMemo(
    () => evaluateSensors(inputs.smoke, inputs.heat, inputs.flame),
    [inputs.smoke, inputs.heat, inputs.flame]
  );
  const outputs = useMemo(() => computeMooreOutputs(regs.state), [regs.state]);
  const outputsReason = useMemo(() => describeOutputsRationale(regs.state), [regs.state]);
  const nextHint = useMemo(
    () => describeNextTransitionHint(regs.state, regs.count, inputs),
    [regs.state, regs.count, inputs]
  );

  // Sync Web Audio output whenever mute/outputs change
  useEffect(() => {
    synthAudio.syncOutputs(outputs.alarm, outputs.sprinkler);
  }, [outputs.alarm, outputs.sprinkler]);

  useEffect(() => {
    return () => synthAudio.stopAll();
  }, []);

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      synthAudio.setMuted(next, outputs.alarm, outputs.sprinkler);
      return next;
    });
  };

  const applyClockEdge = useCallback((overrideInputs?: ControllerInputs, forceReset = false) => {
    const inp = overrideInputs ?? inputsRef.current;
    const prevReg = regsRef.current;
    const nextCycle = forceReset ? 0 : cycleRef.current + 1;

    const res = stepController(prevReg, { ...inp, reset: forceReset });
    setRegs({ state: res.state, count: res.count });
    setCycle(nextCycle);
    setLastTransition(res.transitionId);
    setLastReason(res.reason);

    const sample: WaveformSample = {
      cycle: nextCycle,
      smoke: inp.smoke,
      heat: inp.heat,
      flame: inp.flame,
      manualCall: inp.manualCall,
      ack: inp.ack,
      reset: forceReset,
      anyDet: res.sensors.anyDet,
      confirm: res.sensors.confirm,
      state: res.state,
      count: res.count,
      normalLed: res.outputs.normalLed,
      warningLed: res.outputs.warningLed,
      alarm: res.outputs.alarm,
      sprinkler: res.outputs.sprinkler,
      reason: res.reason,
    };

    if (forceReset) {
      setHistory([sample]);
    } else {
      setHistory((prev) => [...prev.slice(-63), sample]);
    }
  }, []);

  const handleManualStep = useCallback(() => {
    applyClockEdge();
  }, [applyClockEdge]);

  const handleReset = useCallback(() => {
    setAutoRunning(false);
    setActivePreset(null);
    setPresetIndex(0);
    setPresetPlaying(false);
    setInputs(INITIAL_INPUTS);
    applyClockEdge(INITIAL_INPUTS, true);
  }, [applyClockEdge]);

  const handleClearInputs = useCallback(() => {
    setActivePreset(null);
    setPresetPlaying(false);
    setInputs(INITIAL_INPUTS);
  }, []);

  const handleInjectFault = useCallback((code: 6 | 7) => {
    setAutoRunning(false);
    setActivePreset(null);
    setPresetPlaying(false);
    const faultReg = injectUnusedState(code);
    setRegs(faultReg);
    setLastTransition('FAULT_RECOVER');
    setLastReason(
      `Fault injected into state register: ${code === 6 ? '110' : '111'} (unused code). Strict Moore decoding forces all outputs to 0. Step +1 Clock Edge to verify automatic recovery to NORMAL (000).`
    );
  }, []);

  const handleStartPreset = useCallback(
    (preset: DemoPreset) => {
      setAutoRunning(false);
      // Clean reset first so every preset behaves deterministically
      setInputs(INITIAL_INPUTS);
      setRegs(createInitialRegisters());
      setCycle(0);
      setLastTransition('RESET');
      setHistory([makeInitialSample()]);
      setActivePreset(preset);
      setPresetIndex(0);
      setPresetPlaying(true);

      // Immediately execute step 0 if it's a 0-baseline or let timer tick
      const first = preset.steps[0];
      if (first) {
        const firstInputs: ControllerInputs = {
          smoke: first.smoke,
          heat: first.heat,
          flame: first.flame,
          manualCall: first.manualCall,
          ack: first.ack,
        };
        setInputs(firstInputs);
        const res = stepController(createInitialRegisters(), firstInputs);
        setRegs({ state: res.state, count: res.count });
        setCycle(preset.id === 'report-22' ? 0 : 1);
        setLastTransition(res.transitionId);
        setLastReason(`${first.caption} — ${res.reason}`);
        setHistory([
          {
            cycle: preset.id === 'report-22' ? 0 : 1,
            smoke: first.smoke,
            heat: first.heat,
            flame: first.flame,
            manualCall: first.manualCall,
            ack: first.ack,
            reset: false,
            anyDet: res.sensors.anyDet,
            confirm: res.sensors.confirm,
            state: res.state,
            count: res.count,
            normalLed: res.outputs.normalLed,
            warningLed: res.outputs.warningLed,
            alarm: res.outputs.alarm,
            sprinkler: res.outputs.sprinkler,
            reason: res.reason,
          },
        ]);
        setPresetIndex(1);
      }
    },
    []
  );

  // Auto-clock loop (when no preset is playing)
  useEffect(() => {
    if (!autoRunning || presetPlaying) return;
    const ms = Math.round(1000 / speed);
    const id = window.setInterval(() => {
      applyClockEdge();
    }, ms);
    return () => window.clearInterval(id);
  }, [autoRunning, presetPlaying, speed, applyClockEdge]);

  // Preset auto-stepper loop
  useEffect(() => {
    if (!activePreset || !presetPlaying) return;
    if (presetIndex >= activePreset.steps.length) {
      setPresetPlaying(false);
      return;
    }
    const ms = Math.round(1000 / speed);
    const id = window.setTimeout(() => {
      const step = activePreset.steps[presetIndex];
      const nextInputs: ControllerInputs = {
        smoke: step.smoke,
        heat: step.heat,
        flame: step.flame,
        manualCall: step.manualCall,
        ack: step.ack,
      };
      setInputs(nextInputs);
      const res = stepController(regsRef.current, nextInputs);
      const nextCycle = cycleRef.current + 1;
      setRegs({ state: res.state, count: res.count });
      setCycle(nextCycle);
      setLastTransition(res.transitionId);
      setLastReason(`${step.caption} — ${res.reason}`);
      setHistory((prev) => [
        ...prev.slice(-63),
        {
          cycle: nextCycle,
          smoke: step.smoke,
          heat: step.heat,
          flame: step.flame,
          manualCall: step.manualCall,
          ack: step.ack,
          reset: false,
          anyDet: res.sensors.anyDet,
          confirm: res.sensors.confirm,
          state: res.state,
          count: res.count,
          normalLed: res.outputs.normalLed,
          warningLed: res.outputs.warningLed,
          alarm: res.outputs.alarm,
          sprinkler: res.outputs.sprinkler,
          reason: res.reason,
        },
      ]);
      setPresetIndex((i) => i + 1);
    }, ms);
    return () => window.clearTimeout(id);
  }, [activePreset, presetPlaying, presetIndex, speed]);

  const toggleField = (field: keyof Pick<ControllerInputs, 'smoke' | 'heat' | 'flame' | 'manualCall' | 'ack'>) => {
    setPresetPlaying(false);
    setInputs((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#090d16] text-slate-100">
      <div className="sticky top-0 z-30">
        <Header
          activeTab={activeTab}
          onTabChange={setActiveTab}
          muted={muted}
          onToggleMute={handleToggleMute}
          onOpenAbout={() => setAboutOpen(true)}
        />
        <ClockBar
          cycle={cycle}
          state={regs.state}
          count={regs.count}
          autoRunning={autoRunning && !presetPlaying}
          speed={speed}
          onStep={handleManualStep}
          onToggleAuto={() => {
            if (presetPlaying) {
              setPresetPlaying(false);
            } else {
              setAutoRunning((r) => !r);
            }
          }}
          onSpeedChange={setSpeed}
          onReset={handleReset}
        />
      </div>

      <main className="mx-auto w-full max-w-[1600px] flex-1 space-y-3 px-3 py-3 sm:px-5">
        {activeTab === 'zone' ? (
          <>
            {/* Top Grid: Animated Zone Canvas + Input Control Panel */}
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
              <div className="lg:col-span-9">
                <ZoneCanvas
                  smoke={inputs.smoke}
                  heat={inputs.heat}
                  flame={inputs.flame}
                  manualCall={inputs.manualCall}
                  onToggleManualCall={() => toggleField('manualCall')}
                  state={regs.state}
                  outputs={outputs}
                />
              </div>
              <div className="lg:col-span-3">
                <InputControls
                  smoke={inputs.smoke}
                  heat={inputs.heat}
                  flame={inputs.flame}
                  manualCall={inputs.manualCall}
                  ack={inputs.ack}
                  sensors={sensors}
                  onToggleSmoke={() => toggleField('smoke')}
                  onToggleHeat={() => toggleField('heat')}
                  onToggleFlame={() => toggleField('flame')}
                  onToggleManualCall={() => toggleField('manualCall')}
                  onToggleAck={() => toggleField('ack')}
                  onClearAll={handleClearInputs}
                />
              </div>
            </div>

            {/* Guided 1-Click Presets */}
            <PresetBar
              activePreset={activePreset}
              presetIndex={presetIndex}
              presetPlaying={presetPlaying}
              onStartPreset={handleStartPreset}
              onTogglePause={() => setPresetPlaying((p) => !p)}
              onStop={() => {
                setPresetPlaying(false);
                setActivePreset(null);
                setPresetIndex(0);
              }}
            />

            {/* Self-Explanatory Live Narrator */}
            <LiveNarrator
              lastEventReason={lastReason}
              outputsReason={outputsReason}
              nextHint={nextHint}
            />

            {/* Real-Time GTKWave-style Timing Waveform */}
            <WaveformViewer history={history} />
          </>
        ) : (
          <>
            {/* Live Gate-Level Diagrams (Fig. 6.3 & Fig. 7.3) */}
            <GateDiagrams
              smoke={inputs.smoke}
              heat={inputs.heat}
              flame={inputs.flame}
              sensors={sensors}
              state={regs.state}
              outputs={outputs}
            />

            {/* Synchronized Truth Table (Table 7.1) & Karnaugh Map (Fig. 7.1) */}
            <TruthTableKMap
              smoke={inputs.smoke}
              heat={inputs.heat}
              flame={inputs.flame}
              onSelectSensors={(s, h, f) => {
                setPresetPlaying(false);
                setInputs((prev) => ({ ...prev, smoke: s, heat: h, flame: f }));
              }}
            />

            {/* Interactive 6-State Moore FSM Diagram (Fig. 7.2) */}
            <FsmDiagram
              state={regs.state}
              count={regs.count}
              lastTransition={lastTransition}
              onInjectFault={handleInjectFault}
            />

            {/* Bottom Row: Verification Suite + Verilog Source Viewer */}
            <div className="grid grid-cols-1 gap-3 xl:grid-cols-12">
              <div className="xl:col-span-6">
                <VerificationPanel />
              </div>
              <div className="xl:col-span-6">
                <VerilogViewer />
              </div>
            </div>
          </>
        )}
      </main>

      <footer className="border-t border-slate-800/70 bg-[#0b1120] px-4 py-2 text-center font-mono text-[10px] text-slate-500">
        AMC Engineering College • 25BCS303 DDCO Mini Project (2026–27) • Software simulation only — not a certified life-safety system.
      </footer>

      <AboutDrawer open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </div>
  );
}

export default App;
