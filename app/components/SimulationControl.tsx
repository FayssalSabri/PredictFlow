'use client'
import { useSimulation } from '../contexts/SimulationContext'
import { Beaker, Zap, ShieldAlert } from 'lucide-react'

export default function SimulationControl() {
    const { isSimulating, toggleSimulation } = useSimulation()

    return (
        <div className="flex items-center gap-2">
            <button
                onClick={toggleSimulation}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all duration-300 border ${isSimulating
                        ? 'bg-danger/10 text-danger border-danger/30 shadow-[0_0_15px_rgba(239,68,68,0.2)]'
                        : 'bg-secondary-50 text-secondary-500 border-secondary-200 hover:border-primary-300 hover:text-primary-600'
                    }`}
            >
                <div className="relative">
                    <Beaker className={`w-4 h-4 ${isSimulating ? 'animate-bounce' : ''}`} />
                    {isSimulating && (
                        <span className="absolute -top-1 -right-1 w-2 h-2 bg-danger rounded-full animate-ping" />
                    )}
                </div>
                <span>{isSimulating ? 'Simulation Active' : 'Mode Simulation'}</span>
            </button>

            {isSimulating && (
                <div className="flex items-center gap-2 px-3 py-2 bg-warning/10 text-warning border border-warning/20 rounded-xl animate-in fade-in slide-in-from-right-4">
                    <Zap className="w-3 h-3 animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-tighter">Injecting Anomalies</span>
                </div>
            )}
        </div>
    )
}
