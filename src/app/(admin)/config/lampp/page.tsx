"use client";

import React, { useState, useEffect } from "react";
import api from "@/utils/api";

const ANIMATION_TYPES = [
  { id: 0, name: "Off" },
  { id: 1, name: "Steady" },
  { id: 2, name: "Flash" },
  { id: 3, name: "TwoColorFlash" },
  { id: 4, name: "HalfHalfTopBottom" },
  { id: 5, name: "HalfHalfLeftRight" },
  { id: 6, name: "HalfHalfRotate" },
  { id: 7, name: "Chase" },
  { id: 8, name: "IntensitySweep" }
];

const COLORS = [
  { id: 0, name: "Red", hex: "#EF4444" },
  { id: 1, name: "Green", hex: "#22C55E" },
  { id: 2, name: "Yellow", hex: "#EAB308" },
  { id: 3, name: "Blue", hex: "#3B82F6" },
  { id: 4, name: "Magenta", hex: "#D946EF" },
  { id: 5, name: "Cyan", hex: "#06B6D4" },
  { id: 6, name: "White", hex: "#F3F4F6" }, 
  { id: 7, name: "Amber", hex: "#F59E0B" },
  { id: 8, name: "Rose", hex: "#F43F5E" },
  { id: 9, name: "LimeGreen", hex: "#84CC16" },
  { id: 10, name: "Orange", hex: "#F97316" },
  { id: 11, name: "SkyBlue", hex: "#38BDF8" },
  { id: 12, name: "Violet", hex: "#8B5CF6" },
  { id: 13, name: "SpringGreen", hex: "#10B981" }
];

// Ikon lampu (menggunakan fillColor supaya bisa mengambil injeksi color dari inline style text)
const LightBulbIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="currentColor"
    viewBox="0 0 24 24"
    className="w-8 h-8 transition-colors duration-300 drop-shadow-md"
  >
    <path
        d="M12 2.25c-5.376 0-9.75 4.374-9.75 9.75 0 3.237 1.58 6.108 4.026 7.92V21a1.5 1.5 0 0 0 1.5 1.5h4.5a1.5 1.5 0 0 0 1.5-1.5v-1.08c2.446-1.812 4.026-4.683 4.026-7.92 0-5.376-4.374-9.75-9.75-9.75ZM9.75 21v-1.5h4.5V21h-4.5Z"
    />
  </svg>
);

const ToggleSwitch = ({ enabled, setEnabled, onClick, disabled, activeColorHex }: { enabled: boolean; setEnabled?: (val: boolean) => void; onClick?: () => void; disabled?: boolean; activeColorHex: string }) => (
  <button
    disabled={disabled}
    onClick={(e) => {
       e.stopPropagation(); 
       if (disabled) return;
       if (onClick) {
         onClick();
       } else if (setEnabled) {
         setEnabled(!enabled);
       }
    }}
    type="button"
    style={{ backgroundColor: enabled ? activeColorHex : "#EF4444" }} // Merah jika off
    className={`${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"} relative inline-flex h-7 w-12 flex-shrink-0 rounded-full border-2 border-transparent transition-colors duration-300 ease-in-out focus:outline-none`}
    role="switch"
    aria-checked={enabled}
  >
    <span
      aria-hidden="true"
      className={`${
        enabled ? "translate-x-5" : "translate-x-0"
      } pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-300 ease-in-out`}
    />
  </button>
);

const ConnectionIcon = ({ isConnected }: { isConnected: boolean }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={`w-6 h-6 ${isConnected ? "text-green-500" : "text-red-500"}`}>
    {isConnected ? (
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.288 15.038a5.25 5.25 0 0 1 7.424 0M5.106 11.856c3.807-3.808 9.98-3.808 13.788 0M1.924 8.674c5.565-5.565 14.587-5.565 20.152 0M12.53 18.22l-.53.53-.53-.53a.75.75 0 0 1 1.06 0Z" />
    ) : (
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 2.25l19.5 19.5M11.516 18.847l-.986.986-.53-.53a.75.75 0 0 1 1.06 0ZM8.288 15.038a5.25 5.25 0 0 1 4.542-1.39l-4.542 4.542V15.04Zm-3.182-3.182a8.966 8.966 0 0 1 3.535-2.28 17.653 17.653 0 0 0-3.535 2.28Zm-3.182-3.182c.983-.983 2.05-1.802 3.178-2.45L2.52 3.633a15.704 15.704 0 0 0-2.43 2.147M22.076 8.674c-2.316-2.316-5.263-3.766-8.384-4.22h.001M18.894 11.856a8.962 8.962 0 0 0-4.322-2.148M15.712 15.038a5.235 5.235 0 0 0-1.89-1.282" />
    )}
  </svg>
);

export default function LamppConfigPage() {
  const [deviceStatus, setDeviceStatus] = useState({
    device_Ip: "192.168.10.50",
    device_Port: 5000,
    isConnected: false,
    connectionType: "TCP",
    messageStatus: "Waiting for connection...",
    data: []
  });

  const [lamp1, setLamp1] = useState(false);
  const [lamp2, setLamp2] = useState(false);
  const [lamp3, setLamp3] = useState(false);
  const [lamp4, setLamp4] = useState(false);

  const [anim1, setAnim1] = useState(1);
  const [anim2, setAnim2] = useState(1);
  const [anim3, setAnim3] = useState(1);
  const [anim4, setAnim4] = useState(1);

  const [color1, setColor1] = useState(7); // Amber default
  const [color2, setColor2] = useState(7);
  const [color3, setColor3] = useState(7);
  const [color4, setColor4] = useState(7);

  const [colorIdle1, setColorIdle1] = useState(10); // Orange default
  const [colorIdle2, setColorIdle2] = useState(10);
  const [colorIdle3, setColorIdle3] = useState(10);
  const [colorIdle4, setColorIdle4] = useState(10);

  const [globalAnim, setGlobalAnim] = useState(1); 
  const [globalColor, setGlobalColor] = useState(7);
  const [globalColorIdle, setGlobalColorIdle] = useState(10);

  const isConnected = deviceStatus.isConnected;
  const isAllOn = lamp1 && lamp2 && lamp3 && lamp4;
  const handleMasterToggle = async () => {
    if (!isConnected) return; 
    const newState = !isAllOn;
    
    // Optimistic UI Update: Just toggle the lamps, don't touch animation state
    setLamp1(newState);
    setLamp2(newState);
    setLamp3(newState);
    setLamp4(newState);

    try {
      if (newState) {
        await api.post("/config/lamp/turn-on-all");
      } else {
        await api.post("/config/lamp/turn-off-all");
      }
    } catch (error) {
      console.error("Failed to toggle all lamps:", error);
      fetchLampConfig(); 
    }
  };

  const handleGlobalAnimChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
     const newAnimId = parseInt(e.target.value);
     const newAnimName = ANIMATION_TYPES.find(a => a.id === newAnimId)?.name.toLowerCase() || "steady";
     
     // Optimistic UI Update: Just update animations
     setGlobalAnim(newAnimId);
     setAnim1(newAnimId);
     setAnim2(newAnimId);
     setAnim3(newAnimId);
     setAnim4(newAnimId);

     try {
        await api.put("/config/lamp", { animation_type: newAnimName });
        
        // If any lamp was on, sync the physical controller to the new animation
        if (isAllOn || lamp1 || lamp2 || lamp3 || lamp4) {
           await api.post("/config/lamp/turn-on-all");
        }
     } catch (error) {
        console.error("Failed to update global animation:", error);
        fetchLampConfig();
     }
  };

  const handleGlobalColorChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
     const newColorId = parseInt(e.target.value);
     const newColorName = COLORS.find(c => c.id === newColorId)?.name.toLowerCase() || "green";

     // Optimistic UI Update
     setGlobalColor(newColorId);
     setColor1(newColorId);
     setColor2(newColorId);
     setColor3(newColorId);
     setColor4(newColorId);

     try {
        await api.put("/config/lamp", { color: newColorName });
        
        // If any lamp was on, sync the physical controller to the new color
        if (isAllOn || lamp1 || lamp2 || lamp3 || lamp4) {
           await api.post("/config/lamp/turn-on-all");
        }
     } catch (error) {
        console.error("Failed to update global color:", error);
        fetchLampConfig();
     }
  };

  const handleGlobalColorIdleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
      const newColorId = parseInt(e.target.value);
      const newColorName = COLORS.find(c => c.id === newColorId)?.name.toLowerCase() || "orange";

      // Optimistic UI Update
      setGlobalColorIdle(newColorId);
      setColorIdle1(newColorId);
      setColorIdle2(newColorId);
      setColorIdle3(newColorId);
      setColorIdle4(newColorId);

      try {
         await api.put("/config/lamp", { color_idle: newColorName });
         
         // In current backend logic, when lamp is 'off', it uses config.color_idle.
         // Trigger turn-off-all to refresh all passive/idle lamps
         if (!isAllOn || Array.from({length: 4}, (_, i) => [lamp1, lamp2, lamp3, lamp4][i]).some(l => !l)) {
            await api.post("/config/lamp/turn-off-all");
         }
      } catch (error) {
         console.error("Failed to update global idle color:", error);
         fetchLampConfig();
      }
   };

  const fetchLampConfig = async () => {
    try {
      setDeviceStatus(prev => ({ ...prev, messageStatus: "Fetching configuration..." }));
      const response = await api.get("/config/lamp");
      const { data } = response.data;
      
      if (data) {
        // Map color and animation names to IDs
        const colorId = COLORS.find(c => c.name.toLowerCase() === data.color.toLowerCase())?.id ?? 7;
        const colorIdleId = COLORS.find(c => c.name.toLowerCase() === (data.color_idle || "orange").toLowerCase())?.id ?? 10;
        const animId = ANIMATION_TYPES.find(a => a.name.toLowerCase() === data.animation_type.toLowerCase())?.id ?? 1;

        setDeviceStatus({
          device_Ip: data.device_url.replace(/^http?:\/\//, ""),
          device_Port: data.device_port_active,
          isConnected: true,
          connectionType: "TCP",
          messageStatus: "Hardware Connected",
          data: data
        });

        setGlobalAnim(animId);
        setGlobalColor(colorId);
        setGlobalColorIdle(colorIdleId);
        
        setAnim1(animId); setAnim2(animId); setAnim3(animId); setAnim4(animId);
        setColor1(colorId); setColor2(colorId); setColor3(colorId); setColor4(colorId);
        setColorIdle1(colorIdleId); setColorIdle2(colorIdleId); setColorIdle3(colorIdleId); setColorIdle4(colorIdleId);
        setLamp1(animId !== 0); setLamp2(animId !== 0); setLamp3(animId !== 0); setLamp4(animId !== 0);
      }
    } catch (error) {
      console.error("Failed to fetch lamp config:", error);
      setDeviceStatus(prev => ({
        ...prev,
        isConnected: false,
        messageStatus: "Failed to connect to backend",
      }));
    }
  };

  useEffect(() => {
    fetchLampConfig();
  }, []);

  const handleRefresh = () => {
    fetchLampConfig();
  };


  const LampCard = ({ 
     title, state, setState, 
     animId, setAnimId, 
     colorId, setColorId,
     colorIdleId, setColorIdleId,
     deviceId
  }: { 
     title: string; 
     state: boolean; setState: (val: boolean) => void; 
     animId: number; setAnimId: (val: number) => void;
     colorId: number; setColorId: (val: number) => void;
     colorIdleId: number; setColorIdleId: (val: number) => void;
     deviceId: number;
  }) => {
    
    const onCardClick = async () => {
       if (!isConnected) return;
       const newState = !state;
       
       // Optimistic UI Update: Just toggle the power state
       setState(newState);

       try {
         if (newState) {
           await api.post(`/config/lamp/turn-on/${deviceId}`);
         } else {
           await api.post(`/config/lamp/turn-off/${deviceId}`);
         }
       } catch (error) {
         console.error(`Failed to toggle lamp ${deviceId}:`, error);
         fetchLampConfig();
       }
    };

    const handleAnimChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
       const newAnimId = parseInt(e.target.value);
       const newAnimName = ANIMATION_TYPES.find(a => a.id === newAnimId)?.name.toLowerCase() || "steady";

       // Optimistic UI Update: Since config is global, update all lamps
       setGlobalAnim(newAnimId);
       setAnim1(newAnimId);
       setAnim2(newAnimId);
       setAnim3(newAnimId);
       setAnim4(newAnimId);

       try {
         await api.put("/config/lamp", { animation_type: newAnimName });
         
         // If any lamp was on, sync the physical controller to the new animation
         if (isAllOn || lamp1 || lamp2 || lamp3 || lamp4) {
            await api.post("/config/lamp/turn-on-all");
         }
       } catch (error) {
         console.error("Failed to update animation:", error);
         fetchLampConfig();
       }
    };

    const handleColorChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
       const newColorId = parseInt(e.target.value);
       const newColorName = COLORS.find(c => c.id === newColorId)?.name.toLowerCase() || "green";

       // Optimistic UI Update: Since config is global, update all lamps
       setGlobalColor(newColorId);
       setColor1(newColorId);
       setColor2(newColorId);
       setColor3(newColorId);
       setColor4(newColorId);

       try {
         await api.put("/config/lamp", { color: newColorName });
         
         // If any lamp was on, sync the physical controller to the new color
         if (isAllOn || lamp1 || lamp2 || lamp3 || lamp4) {
            await api.post("/config/lamp/turn-on-all");
          }
        } catch (error) {
          console.error("Failed to update color:", error);
          fetchLampConfig();
        }
     };

     const handleColorIdleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newColorId = parseInt(e.target.value);
        const newColorName = COLORS.find(c => c.id === newColorId)?.name.toLowerCase() || "orange";

        // Optimistic UI Update: Since config is global, update all lamps
        setGlobalColorIdle(newColorId);
        setColorIdle1(newColorId);
        setColorIdle2(newColorId);
        setColorIdle3(newColorId);
        setColorIdle4(newColorId);

        try {
          await api.put("/config/lamp", { color_idle: newColorName });
          
          // Refresh physical lamps because 'off' state uses color_idle
          if (!state) {
            await api.post(`/config/lamp/turn-off/${deviceId}`);
          }
        } catch (error) {
          console.error("Failed to update idle color:", error);
          fetchLampConfig();
        }
     };

    // Ambil object warna untuk glow & tint
    const colorObj = COLORS.find(c => c.id === colorId) || COLORS[7];
    const offColor = "#EF4444"; // Fixed Red for Off state

    return (
      <div
        onClick={onCardClick}
        className={`relative p-5 md:p-6 rounded-2xl shadow-sm border transition-all duration-300 flex flex-col items-center justify-center gap-4 hover:shadow-lg ${isConnected ? 'cursor-pointer hover:-translate-y-1' : 'cursor-not-allowed opacity-75'} ${
          state 
            ? "bg-white dark:bg-gray-800" 
            : "bg-gradient-to-br from-red-50 to-red-100 border-red-200 dark:from-gray-800 dark:to-gray-800 dark:border-red-500/50"
        }`}
        style={state ? { borderColor: `${colorObj.hex}40` } : {}}
      >
        {/* Glow & Bulb Icon */}
        <div 
           className={`relative flex items-center justify-center w-14 h-14 md:w-16 md:h-16 rounded-full transition-all duration-300 ${state ? 'bg-white dark:bg-gray-700' : 'bg-white/60 dark:bg-gray-700 shadow-[0_0_20px_rgba(239,68,68,0.3)]'}`}
           style={state ? { boxShadow: `0 0 25px ${colorObj.hex}80`, color: colorObj.hex } : { color: offColor }}
        >
          <LightBulbIcon />
        </div>
        
        <h3 
           className="text-lg font-bold tracking-wide select-none"
           style={state ? { color: colorObj.hex } : { color: offColor }}
        >
          {title}
        </h3>
        
        <div className="mt-1 w-full text-center flex flex-col gap-3 items-center">
          <ToggleSwitch disabled={!isConnected} enabled={state} setEnabled={setState} activeColorHex={colorObj.hex} />
          
          <div className="w-full flex gap-2 justify-between mt-2" onClick={(e) => e.stopPropagation()}>
             
              {/* Dropdown Animasi */}
              <div className="w-[31%] flex flex-col gap-1">
                 <label className="text-[9px] uppercase font-bold tracking-wider text-gray-500 dark:text-gray-400">Animation</label>
                 <div className="relative">
                   <select 
                      disabled={!isConnected}
                      value={animId} 
                      onChange={handleAnimChange}
                      className={`w-full appearance-none text-[11px] font-medium rounded-md px-1.5 py-1.5 focus:ring-2 focus:outline-none transition-colors duration-200 cursor-pointer ${
                        state 
                        ? "bg-gray-100 text-gray-800 border focus:ring-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 truncate" 
                        : "bg-gray-50 text-gray-400 border border-transparent dark:bg-gray-800/50 dark:text-gray-600 truncate"
                      } ${!isConnected && 'opacity-50 cursor-not-allowed'}`}
                   >
                      {ANIMATION_TYPES.map(anim => (
                         <option key={anim.id} value={anim.id}>{anim.name}</option>
                      ))}
                   </select>
                 </div>
              </div>

              {/* Dropdown Warna */}
              <div className="w-[31%] flex flex-col gap-1">
                 <label className="text-[9px] uppercase font-bold tracking-wider text-gray-500 dark:text-gray-400">Color</label>
                 <div className="relative">
                   <select 
                      disabled={!isConnected}
                      value={colorId} 
                      onChange={handleColorChange}
                      className={`w-full appearance-none text-[11px] font-medium rounded-md px-1.5 py-1.5 focus:ring-2 focus:outline-none transition-colors duration-200 cursor-pointer ${
                        state 
                        ? "bg-gray-100 text-gray-800 border focus:ring-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 truncate" 
                        : "bg-gray-50 text-gray-400 border border-transparent dark:bg-gray-800/50 dark:text-gray-600 truncate"
                      } ${!isConnected && 'opacity-50 cursor-not-allowed'}`}
                   >
                      {COLORS.map(color => (
                         <option key={color.id} value={color.id}>{color.name}</option>
                      ))}
                   </select>
                 </div>
              </div>

              {/* Dropdown Idle Color */}
              <div className="w-[31%] flex flex-col gap-1">
                 <label className="text-[9px] uppercase font-bold tracking-wider text-gray-500 dark:text-gray-400">Idle</label>
                 <div className="relative">
                   <select 
                      disabled={!isConnected}
                      value={colorIdleId} 
                      onChange={handleColorIdleChange}
                      className={`w-full appearance-none text-[11px] font-medium rounded-md px-1.5 py-1.5 focus:ring-2 focus:outline-none transition-colors duration-200 cursor-pointer ${
                        state 
                        ? "bg-gray-100 text-gray-800 border focus:ring-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 truncate" 
                        : "bg-gray-50 text-gray-400 border border-transparent dark:bg-gray-800/50 dark:text-gray-600 truncate"
                      } ${!isConnected && 'opacity-50 cursor-not-allowed'}`}
                   >
                      {COLORS.map(color => (
                         <option key={color.id} value={color.id}>{color.name}</option>
                      ))}
                   </select>
                 </div>
              </div>

          </div>
        </div>

        {!isConnected && (
           <div className="absolute inset-0 bg-gray-100/30 dark:bg-gray-900/40 rounded-2xl backdrop-blur-[1px]"></div>
        )}
      </div>
    );
  };

  const getGlobalActiveColorHex = () => COLORS.find(c => c.id === globalColor)?.hex || "#F59E0B";

  return (
    <div className="p-6 md:p-8 min-h-screen bg-gray-50 dark:bg-gray-900 overflow-x-hidden">
      
      <div className="mb-10 text-center md:text-left flex flex-col md:flex-row md:justify-between md:items-end">
        <div>
           <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">Smart Lighting</h1>
           <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Manage and control your warehouse area lights effortlessly.</p>
        </div>
      </div>

      {/* Device Connection Status Panel */}
      <div className="mb-10">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-md">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-4">
               <div className={`p-3 rounded-full ${deviceStatus.isConnected ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
                  <ConnectionIcon isConnected={deviceStatus.isConnected} />
               </div>
               <div>
                  <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                     Network Controller Status
                     <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${deviceStatus.isConnected ? 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400'}`}>
                        {deviceStatus.isConnected ? 'Online' : 'Offline'}
                     </span>
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{deviceStatus.messageStatus || "No connection message"}</p>
               </div>
            </div>
            
            <button 
              onClick={handleRefresh}
              className={`px-5 py-2.5 text-sm font-semibold rounded-lg shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 w-full md:w-auto ${
                deviceStatus.isConnected 
                ? "bg-green-50 text-green-600 border border-green-200 hover:bg-green-100 focus:ring-green-500 dark:bg-gray-700 dark:border-gray-600 dark:text-green-400 dark:hover:bg-gray-600" 
                : "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500 dark:hover:bg-blue-500"
              }`}
            >
              {deviceStatus.isConnected ? "Refresh Status" : "Retry Connection"}
            </button>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-700 grid grid-cols-2 md:grid-cols-4 gap-4">
               <div className="flex flex-col">
                  <span className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider font-semibold">IP Address</span>
                  <span className="text-sm font-medium text-gray-800 dark:text-gray-200 mt-1">{deviceStatus.device_Ip || "-"}</span>
               </div>
               <div className="flex flex-col">
                  <span className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider font-semibold">Port</span>
                  <span className="text-sm font-medium text-gray-800 dark:text-gray-200 mt-1">{deviceStatus.device_Port || "-"}</span>
               </div>
               <div className="flex flex-col">
                  <span className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider font-semibold">Protocol</span>
                  <span className="text-sm font-medium text-gray-800 dark:text-gray-200 mt-1">{deviceStatus.connectionType || "-"}</span>
               </div>
               <div className="flex flex-col">
                  <span className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider font-semibold">Device Count</span>
                  <span className="text-sm font-medium text-gray-800 dark:text-gray-200 mt-1">{deviceStatus.data?.length || 4} Relays</span>
               </div>
          </div>
        </div>
      </div>
      
      {/* Seksi Master Control */}
      <div className={`mb-12 transition-opacity duration-300 ${isConnected ? "opacity-100" : "opacity-50 pointer-events-none"}`}>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-4">Master Controls</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div 
             onClick={handleMasterToggle}
             className={`col-span-1 md:col-span-2 rounded-2xl p-6 border flex items-center justify-between shadow-sm transition-all duration-300 focus:outline-none ${!isConnected ? "cursor-not-allowed bg-gray-100 border-gray-200 dark:bg-gray-800 dark:border-gray-700" : "cursor-pointer bg-white border-gray-200 dark:bg-gray-800 hover:ring-2 hover:shadow-md"}`}
             style={isConnected && isAllOn ? { borderColor: `${getGlobalActiveColorHex()}80` } : {}}
             role="button"
          >
            <div>
              <span 
                 className="block text-xl font-bold select-none transition-colors duration-300"
                 style={!isConnected ? { color: "#9CA3AF" } : isAllOn ? { color: getGlobalActiveColorHex() } : { color: "#EF4444" }}
              >
                Switch Semua Lampu
              </span>
              <span className={`block text-sm mt-1 select-none transition-colors duration-300 ${!isConnected ? "text-gray-400 dark:text-gray-600" : isAllOn ? "text-gray-600 dark:text-gray-300" : "text-red-700 dark:text-red-600"}`}>
                {isAllOn ? "Matikan seluruh area" : "Nyalakan seluruh area"}
              </span>
            </div>
            <ToggleSwitch disabled={!isConnected} enabled={isAllOn} onClick={handleMasterToggle} activeColorHex={getGlobalActiveColorHex()} />
          </div>

          <div className="rounded-2xl p-6 border bg-white border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 flex flex-col justify-center">
             <span className="block text-sm font-bold text-gray-700 dark:text-gray-300 select-none mb-3 text-center">Global Animation</span>
             <div className="relative">
               <select 
                  disabled={!isConnected}
                  value={globalAnim}
                  onChange={handleGlobalAnimChange}
                  className="w-full appearance-none bg-gray-50 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 font-medium cursor-pointer"
               >
                  {ANIMATION_TYPES.map(anim => (
                     <option key={anim.id} value={anim.id}>{anim.name}</option>
                  ))}
               </select>
               <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4">
                 <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                 </svg>
               </div>
             </div>
          </div>

          <div className="rounded-2xl p-6 border bg-white border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 flex flex-col justify-center">
             <span className="block text-sm font-bold text-gray-700 dark:text-gray-300 select-none mb-3 text-center">Global Color</span>
             <div className="relative">
               <select 
                  disabled={!isConnected}
                  value={globalColor}
                  onChange={handleGlobalColorChange}
                  className="w-full appearance-none bg-gray-50 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 font-medium cursor-pointer"
               >
                  {COLORS.map(c => (
                     <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
               </select>
               <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4">
                 <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: getGlobalActiveColorHex() }}></div>
                 <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                 </svg>
               </div>
             </div>
          </div>

          <div className="rounded-2xl p-6 border bg-white border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 flex flex-col justify-center">
             <span className="block text-sm font-bold text-gray-700 dark:text-gray-300 select-none mb-3 text-center">Global Idle Color</span>
             <div className="relative">
               <select 
                  disabled={!isConnected}
                  value={globalColorIdle}
                  onChange={handleGlobalColorIdleChange}
                  className="w-full appearance-none bg-gray-50 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 font-medium cursor-pointer"
               >
                  {COLORS.map(c => (
                     <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
               </select>
               <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4">
                 <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                 </svg>
               </div>
             </div>
          </div>
          
        </div>
      </div>

      {/* Seksi Individual Lampu */}
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-4">Individual Lights</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <LampCard title="Lamp 1" state={lamp1} setState={setLamp1} animId={anim1} setAnimId={setAnim1} colorId={color1} setColorId={setColor1} colorIdleId={colorIdle1} setColorIdleId={setColorIdle1} deviceId={4} />
          <LampCard title="Lamp 2" state={lamp2} setState={setLamp2} animId={anim2} setAnimId={setAnim2} colorId={color2} setColorId={setColor2} colorIdleId={colorIdle2} setColorIdleId={setColorIdle2} deviceId={5} />
          <LampCard title="Lamp 3" state={lamp3} setState={setLamp3} animId={anim3} setAnimId={setAnim3} colorId={color3} setColorId={setColor3} colorIdleId={colorIdle3} setColorIdleId={setColorIdle3} deviceId={6} />
          <LampCard title="Lamp 4" state={lamp4} setState={setLamp4} animId={anim4} setAnimId={setAnim4} colorId={color4} setColorId={setColor4} colorIdleId={colorIdle4} setColorIdleId={setColorIdle4} deviceId={7} />
        </div>
      </div>

    </div>
  );
}
