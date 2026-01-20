import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { Home } from './components/Home';
import { Login } from './components/Login';
import { SnowOverlay } from './components/SnowOverlay';
import { SnowBlanket } from './components/SnowBlanket';
import { AICore } from './components/AICore';
import { IdeaLab } from './components/modules/IdeaLab';
import { OutlineForge } from './components/modules/OutlineForge';
import { RewriteCore } from './components/modules/RewriteCore';
import { DrillZone } from './components/modules/DrillZone';
import { VisualForge } from './components/modules/VisualForge';
import { Archives } from './components/modules/Archives';
import { ModuleType } from './types';
import { persistence, UserStats, supabase } from './services/database';

const App: React.FC = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [activeModule, setActiveModule] = useState<ModuleType>('HOME');
    const [isFrostMode, setIsFrostMode] = useState(false);
    const [snowAccumulation, setSnowAccumulation] = useState(0);
    const [isGlacialProtocol, setIsGlacialProtocol] = useState(false);
    const [showAurora, setShowAurora] = useState(false);
    const [isThermalAnomaly, setIsThermalAnomaly] = useState(false);
    const [isAbsoluteZero, setIsAbsoluteZero] = useState(false);
    const [isSubZero, setIsSubZero] = useState(false);
    const [isDeepFreeze, setIsDeepFreeze] = useState(false);
    const [userStats, setUserStats] = useState<UserStats | null>(null);

    const lastClickTime = useRef<number>(0);
    const frostModeTimeout = useRef<any>(null);
    const coreClickCount = useRef<number>(0);
    const inputBuffer = useRef<string>("");
    const fKeyTimer = useRef<any>(null);
    const syncTimer = useRef<number>(0);

    // Check Supabase Auth on mount
    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setIsAuthenticated(!!session);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setIsAuthenticated(!!session);
        });

        return () => subscription.unsubscribe();
    }, []);

    // Real-time focus tracking
    useEffect(() => {
        let focusInterval: any;
        if (isAuthenticated) {
            focusInterval = setInterval(() => {
                setUserStats(prev => {
                    if (!prev) return null;
                    return { ...prev, focus_seconds: prev.focus_seconds + 1 };
                });

                syncTimer.current += 1;
                if (syncTimer.current >= 10) {
                    persistence.incrementFocus();
                    syncTimer.current = 0;
                }
            }, 1000);
        }
        return () => clearInterval(focusInterval);
    }, [isAuthenticated]);

    // Initial Data Fetch
    useEffect(() => {
        if (isAuthenticated) {
            persistence.getStats().then(setUserStats);
        }
    }, [isAuthenticated]);

    // Session Logging
    useEffect(() => {
        if (isAuthenticated) {
            persistence.logSession(activeModule);
        }
    }, [activeModule, isAuthenticated]);

    // Keyboard Easter Eggs
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            inputBuffer.current += e.key.toLowerCase();
            if (inputBuffer.current.length > 20) inputBuffer.current = inputBuffer.current.slice(-15);

            if (inputBuffer.current.includes("absolutezero")) {
                setIsAbsoluteZero(true);
                inputBuffer.current = "";
                setTimeout(() => setIsAbsoluteZero(false), 4000);
            }

            if (inputBuffer.current.includes("blizzard")) {
                setSnowAccumulation(100);
                setIsFrostMode(true);
                inputBuffer.current = "";
            }

            if (inputBuffer.current.includes("aurora")) {
                setShowAurora(true);
                inputBuffer.current = "";
                setTimeout(() => setShowAurora(false), 20000);
            }

            if (inputBuffer.current.includes("subzero")) {
                setIsSubZero(prev => !prev);
                inputBuffer.current = "";
            }

            if (e.key.toLowerCase() === 'f' && !fKeyTimer.current) {
                fKeyTimer.current = setTimeout(() => {
                    setIsDeepFreeze(true);
                    setTimeout(() => setIsDeepFreeze(false), 3000);
                }, 3000);
            }
        };

        const handleKeyUp = (e: KeyboardEvent) => {
            if (e.key.toLowerCase() === 'f') {
                if (fKeyTimer.current) {
                    clearTimeout(fKeyTimer.current);
                    fKeyTimer.current = null;
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, []);

    const handleInteraction = useCallback((e: React.MouseEvent | React.TouchEvent) => {
        const now = Date.now();
        if (now - lastClickTime.current < 300) {
            setIsFrostMode(prev => !prev);
        }
        lastClickTime.current = now;
    }, []);

    const handleMouseDown = useCallback(() => {
        frostModeTimeout.current = setTimeout(() => {
            setIsGlacialProtocol(true);
        }, 5000);
    }, []);

    const handleMouseUp = useCallback(() => {
        if (frostModeTimeout.current) clearTimeout(frostModeTimeout.current);
        if (isGlacialProtocol) {
            setTimeout(() => setIsGlacialProtocol(false), 3000);
        }
    }, [isGlacialProtocol]);

    const handleCoreClick = () => {
        coreClickCount.current += 1;
        if (coreClickCount.current >= 3) {
            setIsThermalAnomaly(true);
            coreClickCount.current = 0;
            setTimeout(() => setIsThermalAnomaly(false), 5000);
        }
        setTimeout(() => {
            if (coreClickCount.current > 0) coreClickCount.current -= 1;
        }, 2000);
    };

    useEffect(() => {
        let interval: any;
        if (isFrostMode) {
            interval = setInterval(() => {
                setSnowAccumulation(prev => Math.min(prev + 1, 100));
            }, 3000);
        } else {
            interval = setInterval(() => {
                setSnowAccumulation(prev => Math.max(prev - 0.5, 0));
            }, 5000);
        }
        return () => { if (interval) clearInterval(interval); };
    }, [isFrostMode]);

    const getUITransformationClasses = () => {
        let classes = "transition-all duration-1000 ";
        if (isFrostMode) classes += " frost-mode-active ";
        if (snowAccumulation > 30) classes += " font-tight tracking-tight ";
        if (snowAccumulation > 60) classes += " text-sharp-font ";
        if (isGlacialProtocol) classes += " glacial-protocol-glow ";
        if (isSubZero) classes += " sub-zero-mode ";
        if (isAbsoluteZero) classes += " grayscale blur-md pointer-events-none ";
        return classes;
    };

    if (!isAuthenticated) {
        return <Login onLogin={() => setIsAuthenticated(true)} />;
    }

    const renderModule = () => {
        switch (activeModule) {
            case 'HOME': return <Home onSelectModule={setActiveModule} stats={userStats} />;
            case 'IDEA_LAB': return <IdeaLab />;
            case 'OUTLINE_FORGE': return <OutlineForge />;
            case 'REWRITE_CORE': return <RewriteCore />;
            case 'DRILL_ZONE': return <DrillZone />;
            case 'VISUAL_FORGE': return <VisualForge />;
            case 'ARCHIVES': return <Archives stats={userStats} />;
            default: return <Home onSelectModule={setActiveModule} stats={userStats} />;
        }
    };

    return (
        <div
            className={`min-h-screen relative flex flex-col ${getUITransformationClasses()}`}
            onClick={handleInteraction}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            style={{
                backgroundColor: isThermalAnomaly ? '#220800' : isAbsoluteZero ? '#000814' : isSubZero ? '#00081a' : '#050505'
            }}
        >
            {/* Glacial Stability Bar */}
            <div className="fixed top-0 left-0 w-full h-1 z-[100] flex">
                <div className="h-full bg-cyan-500 shadow-[0_0_10px_#00E5FF] transition-all duration-300" style={{ width: `${100 - snowAccumulation}%` }} />
                <div className="h-full bg-white opacity-20 transition-all duration-300" style={{ width: `${snowAccumulation}%` }} />
            </div>

            {isDeepFreeze && <div className="screen-crack" />}
            {isAbsoluteZero && <div className="fixed inset-0 z-[100] bg-cyan-900/20 animate-pulse pointer-events-none" />}

            <SnowOverlay active={isFrostMode && !isThermalAnomaly} />
            <SnowBlanket accumulation={isThermalAnomaly ? snowAccumulation / 2 : snowAccumulation} />
            {showAurora && <div className="aurora" />}

            <Navbar
                activeModule={activeModule}
                onNavigate={setActiveModule}
                isFrostMode={isFrostMode}
            />

            <main className={`flex-grow z-10 p-6 md:p-12 overflow-y-auto ${isDeepFreeze ? 'pointer-events-none grayscale' : ''}`}>
                <div className="max-w-6xl mx-auto">
                    {renderModule()}
                </div>
            </main>

            <div onClick={(e) => { e.stopPropagation(); handleCoreClick(); }}>
                <AICore isOverheated={isThermalAnomaly} />
            </div>

            <div className="fixed bottom-4 left-6 text-[8px] font-mono text-zinc-700 uppercase tracking-widest z-50">
                Status: {isGlacialProtocol ? 'GLACIAL_PROTOCOL_ENGAGED' : isSubZero ? 'SUB_ZERO_STABILITY' : isThermalAnomaly ? 'THERMAL_BREACH_DETECTED' : 'SYSTEM_IDLE'}
            </div>
        </div>
    );
};

export default App;