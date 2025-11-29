'use client';

import { useState, useEffect, useRef } from 'react';
import { Rnd } from 'react-rnd';
import { DoorConfig } from '@/lib/doorsConfig';
import { ContentConfig, DayContent } from '@/lib/contentService';
import { GlobalState } from '@/lib/stateService';
import { Save, RefreshCw, Sun, Moon, Music, Type, FileText, Smile, Settings, Calendar, Lock, Unlock, Power, Upload } from 'lucide-react';

export default function AdminPage() {
    const [doors, setDoors] = useState<DoorConfig[]>([]);
    const [content, setContent] = useState<ContentConfig>({ day: {}, night: {} });
    const [globalState, setGlobalState] = useState<GlobalState | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeTheme, setActiveTheme] = useState<'day' | 'night'>('day');
    const [selectedDay, setSelectedDay] = useState<number | null>(null);
    const [activeTab, setActiveTab] = useState<'content' | 'state'>('content');

    const containerRef = useRef<HTMLDivElement>(null);
    const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });

    useEffect(() => {
        fetchData();

        const handleResize = () => {
            if (containerRef.current) {
                setContainerSize({
                    width: containerRef.current.offsetWidth,
                    height: containerRef.current.offsetHeight
                });
            }
        };

        window.addEventListener('resize', handleResize);
        setTimeout(handleResize, 100);

        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [doorsRes, contentRes, stateRes] = await Promise.all([
                fetch('/api/doors'),
                fetch('/api/content'),
                fetch('/api/state')
            ]);
            const doorsData = await doorsRes.json();
            const contentData = await contentRes.json();
            const stateData = await stateRes.json();

            setDoors(doorsData);
            setContent(contentData);
            setGlobalState(stateData);
        } catch (error) {
            console.error('Failed to fetch data', error);
        } finally {
            setLoading(false);
        }
    };

    const saveData = async () => {
        setSaving(true);
        try {
            await Promise.all([
                fetch('/api/doors', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(doors),
                }),
                fetch('/api/content', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(content),
                })
            ]);
            alert('Saved successfully!');
        } catch (error) {
            alert('Failed to save');
        } finally {
            setSaving(false);
        }
    };

    const resetDoors = async () => {
        if (!confirm('Are you sure you want to reset all doors to default positions?')) return;
        setLoading(true);
        try {
            const res = await fetch('/api/doors/reset', { method: 'POST' });
            const data = await res.json();
            setDoors(data);
        } catch (error) {
            alert('Failed to reset');
        } finally {
            setLoading(false);
        }
    };

    const updateDoor = (id: number, updates: Partial<DoorConfig>) => {
        setDoors(prev => prev.map(d => d.id === id ? { ...d, ...updates } : d));
    };

    const updateContent = (day: number, field: keyof DayContent, value: string) => {
        setContent(prev => ({
            ...prev,
            [activeTheme]: {
                ...prev[activeTheme],
                [day]: {
                    ...prev[activeTheme][day],
                    [field]: value
                }
            }
        }));
    };

    const updateSimulation = async (enabled: boolean, date: string | null) => {
        if (!globalState) return;
        const newState = { ...globalState, simulation: { enabled, date } };
        setGlobalState(newState);
        await fetch('/api/state', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'updateSimulation', enabled, date })
        });
    };

    const toggleDoorState = async (id: number) => {
        if (!globalState) return;
        const isOpen = !globalState.doors[activeTheme][id];
        const newState = {
            ...globalState,
            doors: {
                ...globalState.doors,
                [activeTheme]: {
                    ...globalState.doors[activeTheme],
                    [id]: isOpen
                }
            }
        };
        setGlobalState(newState);
        await fetch('/api/state', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'updateDoor', id, isOpen, theme: activeTheme })
        });
    };

    const closeAllDoors = async () => {
        if (!confirm('Are you sure you want to close ALL doors for EVERYONE?')) return;
        if (!globalState) return;
        const newState = { ...globalState, doors: { day: {}, night: {} } };
        setGlobalState(newState);
        await fetch('/api/state', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'resetDoors' })
        });
    };

    const currentContent = selectedDay ? content[activeTheme][selectedDay] || {} : {};

    if (loading) return <div className="p-8 text-white">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col h-screen">
            <header className="bg-gray-800 p-4 flex items-center justify-between shrink-0 z-50 shadow-md">
                <h1 className="text-white text-xl font-bold flex items-center gap-2">
                    Admin Panel
                    <span className="text-xs bg-gray-700 px-2 py-1 rounded text-gray-300 font-normal">
                        {activeTheme.toUpperCase()} MODE
                    </span>
                </h1>

                <div className="flex gap-4">
                    <div className="flex bg-gray-700 rounded-lg p-1">
                        <button
                            onClick={() => setActiveTheme('day')}
                            className={`px-4 py-2 rounded-md flex items-center gap-2 transition-colors ${activeTheme === 'day' ? 'bg-blue-500 text-white' : 'text-gray-300 hover:text-white'
                                }`}
                        >
                            <Sun className="w-4 h-4" /> Day
                        </button>
                        <button
                            onClick={() => setActiveTheme('night')}
                            className={`px-4 py-2 rounded-md flex items-center gap-2 transition-colors ${activeTheme === 'night' ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:text-white'
                                }`}
                        >
                            <Moon className="w-4 h-4" /> Night
                        </button>
                    </div>

                    <div className="h-full w-px bg-gray-600 mx-2" />

                    <button
                        onClick={resetDoors}
                        className="p-2 bg-red-600 text-white rounded hover:bg-red-700"
                        title="Reset to Defaults"
                    >
                        <RefreshCw className="w-5 h-5" />
                    </button>
                    <button
                        onClick={saveData}
                        disabled={saving}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
                    >
                        <Save className="w-5 h-5" />
                        {saving ? 'Saving...' : 'Save All'}
                    </button>
                </div>
            </header>

            <div className="flex flex-1 overflow-hidden">
                {/* Left Sidebar */}
                <div className="w-80 bg-gray-800 border-r border-gray-700 flex flex-col overflow-hidden">
                    {/* Tabs */}
                    <div className="flex border-b border-gray-700">
                        <button
                            onClick={() => setActiveTab('content')}
                            className={`flex-1 p-3 text-sm font-bold flex items-center justify-center gap-2 ${activeTab === 'content' ? 'bg-gray-700 text-white border-b-2 border-blue-500' : 'text-gray-400 hover:text-white'}`}
                        >
                            <FileText className="w-4 h-4" /> Content
                        </button>
                        <button
                            onClick={() => setActiveTab('state')}
                            className={`flex-1 p-3 text-sm font-bold flex items-center justify-center gap-2 ${activeTab === 'state' ? 'bg-gray-700 text-white border-b-2 border-blue-500' : 'text-gray-400 hover:text-white'}`}
                        >
                            <Settings className="w-4 h-4" /> Simulation & State
                        </button>
                    </div>

                    {activeTab === 'content' ? (
                        <>
                            <div className="p-4 border-b border-gray-700">
                                <h2 className="text-white font-bold mb-2">Select Day to Edit</h2>
                                <div className="grid grid-cols-5 gap-2">
                                    {Array.from({ length: 25 }, (_, i) => i + 1).map(day => (
                                        <button
                                            key={day}
                                            onClick={() => setSelectedDay(day)}
                                            className={`p-2 rounded text-sm font-bold transition-colors ${selectedDay === day
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                                }`}
                                        >
                                            {day}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {selectedDay ? (
                                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                    <h3 className="text-blue-400 font-bold border-b border-gray-700 pb-2">
                                        Editing Day {selectedDay} ({activeTheme})
                                    </h3>

                                    <div className="space-y-2">
                                        <label className="text-gray-400 text-sm flex items-center gap-2">
                                            <FileText className="w-4 h-4" /> Body (Left Aligned)
                                        </label>
                                        <textarea
                                            value={currentContent.body || ''}
                                            onChange={e => updateContent(selectedDay, 'body', e.target.value)}
                                            className="w-full h-32 bg-gray-700 text-white p-2 rounded border border-gray-600 focus:border-blue-500 outline-none resize-none"
                                            placeholder="Write your note here..."
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-gray-400 text-sm flex items-center gap-2">
                                            <Type className="w-4 h-4" /> Signature (Right Aligned)
                                        </label>
                                        <input
                                            type="text"
                                            value={currentContent.signature || ''}
                                            onChange={e => updateContent(selectedDay, 'signature', e.target.value)}
                                            className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600 focus:border-blue-500 outline-none"
                                            placeholder="e.g. - Le Père Noël"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-gray-400 text-sm flex items-center gap-2">
                                            <Music className="w-4 h-4" /> MP3 Filename
                                        </label>
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={currentContent.mp3 || ''}
                                                onChange={e => updateContent(selectedDay, 'mp3', e.target.value)}
                                                className="flex-1 bg-gray-700 text-white p-2 rounded border border-gray-600 focus:border-blue-500 outline-none"
                                                placeholder="e.g. song.mp3"
                                            />
                                            <label className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded flex items-center justify-center transition-colors">
                                                <Upload className="w-4 h-4" />
                                                <input
                                                    type="file"
                                                    accept=".mp3,audio/mpeg"
                                                    className="hidden"
                                                    onChange={async (e) => {
                                                        const file = e.target.files?.[0];
                                                        if (!file) return;

                                                        const formData = new FormData();
                                                        formData.append('file', file);

                                                        try {
                                                            const res = await fetch('/api/upload', {
                                                                method: 'POST',
                                                                body: formData,
                                                            });
                                                            const data = await res.json();
                                                            if (data.success) {
                                                                updateContent(selectedDay, 'mp3', data.filename);
                                                                alert('Upload successful!');
                                                            } else {
                                                                alert('Upload failed: ' + data.error);
                                                            }
                                                        } catch (err) {
                                                            alert('Upload failed');
                                                        }
                                                    }}
                                                />
                                            </label>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-gray-400 text-sm flex items-center gap-2">
                                            <Smile className="w-4 h-4" /> Custom Emoji
                                        </label>
                                        <input
                                            type="text"
                                            value={currentContent.customEmoji || ''}
                                            onChange={e => updateContent(selectedDay, 'customEmoji', e.target.value)}
                                            className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600 focus:border-blue-500 outline-none"
                                            placeholder="e.g. 🤡"
                                        />
                                    </div>
                                </div>
                            ) : (
                                <div className="flex-1 flex items-center justify-center text-gray-500 p-4 text-center">
                                    Select a day from the grid above to edit its content.
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="flex-1 overflow-y-auto p-4 space-y-6">
                            {/* Simulation Mode */}
                            <div className="bg-gray-700/50 p-4 rounded-lg border border-gray-600">
                                <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                                    <Settings className="w-4 h-4" /> Simulation Mode
                                </h3>

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-300">Enable Simulation</span>
                                        <button
                                            onClick={() => updateSimulation(!globalState?.simulation.enabled, globalState?.simulation.date || new Date().toISOString())}
                                            className={`w-12 h-6 rounded-full transition-colors relative ${globalState?.simulation.enabled ? 'bg-green-500' : 'bg-gray-600'}`}
                                        >
                                            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${globalState?.simulation.enabled ? 'left-7' : 'left-1'}`} />
                                        </button>
                                    </div>

                                    {globalState?.simulation.enabled && (
                                        <div className="space-y-2">
                                            <label className="text-sm text-gray-400">Simulated Date</label>
                                            <input
                                                type="datetime-local"
                                                value={globalState.simulation.date ? new Date(globalState.simulation.date).toISOString().slice(0, 16) : ''}
                                                onChange={(e) => updateSimulation(true, new Date(e.target.value).toISOString())}
                                                className="w-full bg-gray-800 text-white p-2 rounded border border-gray-600"
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Door Management */}
                            <div className="bg-gray-700/50 p-4 rounded-lg border border-gray-600">
                                <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                                    <Unlock className="w-4 h-4" /> Door Management ({activeTheme.toUpperCase()})
                                </h3>

                                <button
                                    onClick={closeAllDoors}
                                    className="w-full bg-red-600 hover:bg-red-700 text-white p-2 rounded flex items-center justify-center gap-2 mb-4"
                                >
                                    <Power className="w-4 h-4" /> Close All Doors
                                </button>

                                <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                                    {Array.from({ length: 25 }, (_, i) => i + 1).map(day => {
                                        const isOpen = globalState?.doors[activeTheme][day];
                                        return (
                                            <div key={day} className="flex items-center justify-between bg-gray-800 p-2 rounded">
                                                <span className="text-gray-300 font-mono">Door {day}</span>
                                                <button
                                                    onClick={() => toggleDoorState(day)}
                                                    className={`px-3 py-1 rounded text-xs font-bold ${isOpen
                                                        ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                                                        : 'bg-red-500/20 text-red-400 border border-red-500/50'
                                                        }`}
                                                >
                                                    {isOpen ? 'OPEN' : 'CLOSED'}
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Main Content: Visual Editor */}
                <div className="flex-1 relative bg-black overflow-y-auto flex items-start justify-center p-8">
                    <div
                        ref={containerRef}
                        className="relative shadow-2xl shrink-0"
                        style={{ width: '700px' }}
                    >
                        <img
                            src={activeTheme === 'day' ? '/day.jpg' : '/night.jpg'}
                            className="w-full h-auto block pointer-events-none select-none opacity-50"
                            alt="Background"
                            onLoad={() => {
                                if (containerRef.current) {
                                    setContainerSize({
                                        width: containerRef.current.offsetWidth,
                                        height: containerRef.current.offsetHeight
                                    });
                                }
                            }}
                        />

                        <div className="absolute inset-0">
                            {containerSize.width > 0 && doors.map(door => (
                                <Rnd
                                    key={door.id}
                                    size={{
                                        width: (door.width / 100) * containerSize.width,
                                        height: (door.width / 100) * containerSize.width
                                    }}
                                    position={{
                                        x: (door.left / 100) * containerSize.width,
                                        y: (door.top / 100) * containerSize.height
                                    }}
                                    bounds="parent"
                                    onDragStop={(e, d) => {
                                        const left = (d.x / containerSize.width) * 100;
                                        const top = (d.y / containerSize.height) * 100;
                                        updateDoor(door.id, { left, top });
                                    }}
                                    onResizeStop={(e, direction, ref, delta, position) => {
                                        const widthPx = ref.offsetWidth;
                                        const width = (widthPx / containerSize.width) * 100;
                                        updateDoor(door.id, { width });
                                    }}
                                    className={`border-2 flex items-center justify-center text-white font-bold cursor-move z-10 hover:z-50 ${selectedDay === door.id
                                        ? 'border-blue-500 bg-blue-500/40'
                                        : 'border-red-500 bg-red-500/20'
                                        }`}
                                    onClick={() => setSelectedDay(door.id)}
                                >
                                    {door.id}
                                    <div className="absolute -top-6 left-0 bg-black/50 text-xs px-1 rounded whitespace-nowrap">
                                        {door.left.toFixed(1)}%, {door.top.toFixed(1)}%
                                    </div>
                                </Rnd>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
