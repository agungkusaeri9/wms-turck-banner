"use client";

import React, { useState } from "react";

// Ikon untuk Webhook
const WebhookIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-blue-500">
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244" />
  </svg>
);

const GlobeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-400">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418" />
  </svg>
);

export default function WebhookConfigPage() {
  const [formData, setFormData] = useState({
    port1WebhookClient: "http://192.168.245.239:3211/api/work-orders/webhook",
    port2WebhookClient: "",
    port3WebhookClient: "",
    port4WebhookClient: ""
  });

  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setSaveSuccess(false); // Reset success state kalau ada editan
  };

  const handleSave = () => {
    setIsSaving(true);
    setSaveSuccess(false);
    
    // Simulasi delay penyimapanan ke server API
    setTimeout(() => {
      setIsSaving(false);
      setSaveSuccess(true);
      
      // Hilangkan alert success setelah 3 detik
      setTimeout(() => setSaveSuccess(false), 3000);
    }, 800);
  };

  const InputField = ({ label, name, placeholder, value }: { label: string, name: string, placeholder: string, value: string }) => (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">{label}</label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <GlobeIcon />
        </div>
        <input
          type="url"
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={handleChange}
          className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100 dark:placeholder-gray-400"
        />
      </div>
    </div>
  );

  return (
    <div className="p-6 md:p-8 min-h-screen bg-gray-50 dark:bg-gray-900 overflow-x-hidden">
      
      {/* Header Section */}
      <div className="mb-10">
         <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">Webhook Configuration</h1>
         <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Configure client endpoints to receive live status updates broadcasted via Webhooks.</p>
      </div>

      {/* Main Configuration Card */}
      <div className="max-w-4xl bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
         
         <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-700 flex items-center gap-3 bg-gray-50/50 dark:bg-gray-800/80">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-full">
               <WebhookIcon />
            </div>
            <div>
               <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">Endpoints Routing</h2>
               <p className="text-xs text-gray-500 dark:text-gray-400">Map specific ports to their external webhook notification receivers.</p>
            </div>
         </div>

         <div className="p-6 md:p-8 flex flex-col gap-8">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <InputField 
                 label="Port 1 Webhook Client" 
                 name="port1WebhookClient" 
                 placeholder="http://192.168.x.x:port/api/..." 
                 value={formData.port1WebhookClient} 
               />
               
               <InputField 
                 label="Port 2 Webhook Client" 
                 name="port2WebhookClient" 
                 placeholder="http://192.168.x.x:port/api/..." 
                 value={formData.port2WebhookClient} 
               />
               
               <InputField 
                 label="Port 3 Webhook Client" 
                 name="port3WebhookClient" 
                 placeholder="http://192.168.x.x:port/api/..." 
                 value={formData.port3WebhookClient} 
               />
               
               <InputField 
                 label="Port 4 Webhook Client" 
                 name="port4WebhookClient" 
                 placeholder="http://192.168.x.x:port/api/..." 
                 value={formData.port4WebhookClient} 
               />
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center gap-4 mt-4 pt-6 border-t border-gray-100 dark:border-gray-700">
               <button 
                  onClick={handleSave}
                  disabled={isSaving}
                  className={`w-full sm:w-auto px-8 py-3 text-sm font-bold text-white rounded-xl shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
                    isSaving 
                      ? "bg-blue-400 cursor-wait" 
                      : "bg-blue-600 hover:bg-blue-700 hover:shadow-md"
                  }`}
               >
                  {isSaving ? "Saving Configuration..." : "Save Webhook Settings"}
               </button>

               {saveSuccess && (
                 <span className="text-sm font-medium text-green-600 dark:text-green-400 flex items-center gap-1 animate-pulse">
                   <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                   </svg>
                   Configuration saved successfully!
                 </span>
               )}
            </div>

         </div>
      </div>

    </div>
  );
}
