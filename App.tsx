
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { QRType, QRConfig, HistoryItem, WiFiConfig, VCardConfig } from './types';
import { APP_THEME, QR_LEVELS } from './constants';
import QRPreview from './components/QRPreview';
import { optimizeContent, generateVCardString, generateWiFiString } from './services/geminiService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<QRType>(QRType.URL);
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [cta, setCta] = useState<string>('');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      return saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });
  const logoInputRef = useRef<HTMLInputElement>(null);
  
  const [config, setConfig] = useState<QRConfig>({
    value: 'https://google.com',
    fgColor: '#000000',
    bgColor: '#ffffff',
    level: 'M',
    size: 400,
    margin: 4,
    type: QRType.URL,
    logoUrl: undefined,
    logoSize: 20
  });

  const [wifiData, setWifiData] = useState<WiFiConfig>({ ssid: '', password: '', encryption: 'WPA' });
  const [vcardData, setVcardData] = useState<VCardConfig>({
    firstName: '', lastName: '', organization: '', phone: '', email: '', url: ''
  });

  // Apply dark mode class to HTML element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Load history
  useEffect(() => {
    const saved = localStorage.getItem('qr_history');
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const saveToHistory = useCallback(() => {
    if (!config.value.trim()) return;
    const newItem: HistoryItem = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      config: { ...config },
      label: config.value.length > 25 ? config.value.substring(0, 22) + '...' : config.value
    };
    const updated = [newItem, ...history.slice(0, 9)];
    setHistory(updated);
    localStorage.setItem('qr_history', JSON.stringify(updated));
  }, [config, history]);

  const handleAIHelp = async () => {
    if (!config.value) return;
    setLoadingAI(true);
    setAiSuggestion(null);
    try {
      const result = await optimizeContent(config.value, activeTab);
      if (result) {
        setConfig(prev => ({ ...prev, value: result.optimizedText }));
        setAiSuggestion(result.suggestion);
        setCta(result.cta);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingAI(false);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setConfig(prev => ({ ...prev, logoUrl: event.target?.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeLogo = () => {
    setConfig(prev => ({ ...prev, logoUrl: undefined }));
    if (logoInputRef.current) logoInputRef.current.value = '';
  };

  const updateQRValue = (val: string) => {
    setConfig(prev => ({ ...prev, value: val }));
  };

  useEffect(() => {
    if (activeTab === QRType.WIFI) {
      updateQRValue(generateWiFiString(wifiData));
    } else if (activeTab === QRType.VCARD) {
      updateQRValue(generateVCardString(vcardData));
    }
  }, [wifiData, vcardData, activeTab]);

  const renderTabIcon = (type: QRType) => {
    switch (type) {
      case QRType.URL: return <i className="fa-solid fa-link"></i>;
      case QRType.TEXT: return <i className="fa-solid fa-align-left"></i>;
      case QRType.WIFI: return <i className="fa-solid fa-wifi"></i>;
      case QRType.VCARD: return <i className="fa-solid fa-id-card"></i>;
      case QRType.EMAIL: return <i className="fa-solid fa-envelope"></i>;
      case QRType.SMS: return <i className="fa-solid fa-comment-sms"></i>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
              <i className="fa-solid fa-qrcode"></i>
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-800 dark:text-slate-100">QR <span className="text-blue-600">Studio</span></span>
          </div>
          <div className="flex gap-4 items-center">
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-blue-600 transition-all"
              title="Toggle theme"
            >
              <i className={`fa-solid ${darkMode ? 'fa-sun' : 'fa-moon'}`}></i>
            </button>
            <button 
              onClick={saveToHistory}
              className="text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              <i className="fa-solid fa-bookmark mr-1"></i> Save Draft
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 p-6">
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-800 dark:text-slate-100">
              <i className="fa-solid fa-wand-magic-sparkles text-blue-600"></i>
              Content Settings
            </h2>
            
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mb-8">
              {Object.values(QRType).map((type) => (
                <button
                  key={type}
                  onClick={() => {
                    setActiveTab(type);
                    setConfig(prev => ({ ...prev, type }));
                  }}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                    activeTab === type 
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 text-blue-600 shadow-sm' 
                    : 'border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-500 hover:border-slate-200 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
                >
                  <span className="text-xl mb-2">{renderTabIcon(type)}</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider">{type}</span>
                </button>
              ))}
            </div>

            <div className="space-y-4">
              {activeTab === QRType.URL && (
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Website URL</label>
                  <div className="relative">
                    <input
                      type="url"
                      value={config.value}
                      onChange={(e) => updateQRValue(e.target.value)}
                      placeholder="https://example.com"
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all dark:text-slate-100"
                    />
                    <button 
                      onClick={handleAIHelp}
                      disabled={loadingAI}
                      className="absolute right-2 top-2 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-800 shadow-sm flex items-center gap-1 disabled:opacity-50 transition-colors"
                    >
                      {loadingAI ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-bolt"></i>}
                      {loadingAI ? 'Shortening...' : 'AI Shorten'}
                    </button>
                  </div>
                </div>
              )}

              {activeTab === QRType.TEXT && (
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Message Content</label>
                  <textarea
                    rows={4}
                    value={config.value}
                    onChange={(e) => updateQRValue(e.target.value)}
                    placeholder="Enter plain text to encode..."
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all dark:text-slate-100"
                  />
                  <button 
                    onClick={handleAIHelp}
                    disabled={loadingAI}
                    className="mt-2 w-full py-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
                  >
                    {loadingAI ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-magic"></i>}
                    AI Content Optimizer
                  </button>
                </div>
              )}

              {activeTab === QRType.WIFI && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Network Name (SSID)</label>
                    <input
                      type="text"
                      value={wifiData.ssid}
                      onChange={(e) => setWifiData({...wifiData, ssid: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Password</label>
                    <input
                      type="password"
                      value={wifiData.password}
                      onChange={(e) => setWifiData({...wifiData, password: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Encryption</label>
                    <select
                      value={wifiData.encryption}
                      onChange={(e) => setWifiData({...wifiData, encryption: e.target.value as any})}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-slate-100"
                    >
                      <option value="WPA">WPA/WPA2</option>
                      <option value="WEP">WEP</option>
                      <option value="nopass">None</option>
                    </select>
                  </div>
                </div>
              )}

              {activeTab === QRType.VCARD && (
                <div className="grid grid-cols-2 gap-4">
                  <input placeholder="First Name" className="p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-slate-100" onChange={e => setVcardData({...vcardData, firstName: e.target.value})} />
                  <input placeholder="Last Name" className="p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-slate-100" onChange={e => setVcardData({...vcardData, lastName: e.target.value})} />
                  <input placeholder="Phone" className="p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-slate-100" onChange={e => setVcardData({...vcardData, phone: e.target.value})} />
                  <input placeholder="Email" className="p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-slate-100" onChange={e => setVcardData({...vcardData, email: e.target.value})} />
                  <input placeholder="Company" className="p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl col-span-2 dark:text-slate-100" onChange={e => setVcardData({...vcardData, organization: e.target.value})} />
                </div>
              )}

              {aiSuggestion && (
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-900/30 p-4 rounded-xl flex items-start gap-3 animate-in fade-in duration-500">
                  <i className="fa-solid fa-circle-info text-amber-500 mt-1"></i>
                  <div className="flex-1">
                    <p className="text-xs font-bold text-amber-800 dark:text-amber-400 uppercase tracking-wide">AI Suggestion</p>
                    <p className="text-sm text-amber-700 dark:text-amber-300">{aiSuggestion}</p>
                  </div>
                  <button onClick={() => setAiSuggestion(null)} className="text-amber-400 hover:text-amber-600"><i className="fa-solid fa-times"></i></button>
                </div>
              )}
            </div>
          </section>

          <section className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 p-6">
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-800 dark:text-slate-100">
              <i className="fa-solid fa-palette text-blue-600"></i>
              Design & Branding
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-3 tracking-wider">Colors</label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Foreground</p>
                      <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl group hover:border-blue-200 dark:hover:border-blue-800 transition-colors">
                        <input 
                          type="color" 
                          value={config.fgColor} 
                          onChange={e => setConfig({...config, fgColor: e.target.value})}
                          className="w-10 h-10 rounded-lg cursor-pointer overflow-hidden border-0 bg-transparent p-0"
                        />
                        <span className="text-xs font-mono font-bold uppercase text-slate-600 dark:text-slate-300">{config.fgColor}</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Background</p>
                      <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl group hover:border-blue-200 dark:hover:border-blue-800 transition-colors">
                        <input 
                          type="color" 
                          value={config.bgColor} 
                          onChange={e => setConfig({...config, bgColor: e.target.value})}
                          className="w-10 h-10 rounded-lg cursor-pointer overflow-hidden border-0 bg-transparent p-0"
                        />
                        <span className="text-xs font-mono font-bold uppercase text-slate-600 dark:text-slate-300">{config.bgColor}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-3 tracking-wider">QR Robustness (Error Correction)</label>
                  <div className="grid grid-cols-4 gap-2">
                    {QR_LEVELS.map(level => (
                      <button
                        key={level.value}
                        onClick={() => setConfig({...config, level: level.value as any})}
                        className={`py-3 text-[11px] font-bold rounded-xl border-2 transition-all ${
                          config.level === level.value 
                          ? 'border-blue-600 bg-blue-600 text-white shadow-md' 
                          : 'border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-500 hover:border-slate-200 dark:hover:border-slate-700 hover:bg-white dark:hover:bg-slate-700'
                        }`}
                      >
                        {level.value}
                        <span className="block font-normal text-[9px] opacity-70">Recov. {level.label.split(' ')[1]}</span>
                      </button>
                    ))}
                  </div>
                  <p className="mt-2 text-[10px] text-slate-400">Use 'H' if adding a large logo for better scan reliability.</p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-3 tracking-wider">Embed Logo</label>
                  <div className="flex items-center gap-4">
                    {config.logoUrl ? (
                      <div className="relative group">
                        <img src={config.logoUrl} alt="Logo preview" className="w-16 h-16 rounded-xl object-contain bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2" />
                        <button 
                          onClick={removeLogo}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-[10px] shadow-lg hover:bg-red-600 transition-colors"
                        >
                          <i className="fa-solid fa-times"></i>
                        </button>
                      </div>
                    ) : (
                      <button 
                        onClick={() => logoInputRef.current?.click()}
                        className="w-16 h-16 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 hover:border-blue-400 dark:hover:border-blue-500 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-all"
                      >
                        <i className="fa-solid fa-plus mb-1"></i>
                        <span className="text-[10px] font-bold">LOGO</span>
                      </button>
                    )}
                    <input 
                      type="file" 
                      ref={logoInputRef}
                      onChange={handleLogoUpload}
                      className="hidden" 
                      accept="image/*"
                    />
                    <div className="flex-1">
                      <p className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Brand Identity</p>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500">Upload a PNG/JPG to place in the center of the QR.</p>
                    </div>
                  </div>
                  
                  {config.logoUrl && (
                    <div className="mt-6 space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Logo Size</label>
                        <span className="text-[10px] font-bold text-blue-600">{config.logoSize}%</span>
                      </div>
                      <input 
                        type="range" min="10" max="35" step="1"
                        value={config.logoSize}
                        onChange={e => setConfig({...config, logoSize: parseInt(e.target.value)})}
                        className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                      />
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">QR Dimensions</label>
                    <span className="text-[10px] font-bold text-blue-600">{config.size}px</span>
                  </div>
                  <input 
                    type="range" min="200" max="1000" step="10"
                    value={config.size}
                    onChange={e => setConfig({...config, size: parseInt(e.target.value)})}
                    className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <div className="flex justify-between mt-2 text-[10px] text-slate-400 dark:text-slate-500">
                    <span>Small</span>
                    <span>High Res (1000px)</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="lg:col-span-5 space-y-8">
          <div className="sticky top-24">
            <section className="mb-8">
              <QRPreview config={config} cta={cta} />
            </section>

            <section className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <i className="fa-solid fa-history text-blue-500"></i>
                  Recent History
                </h3>
                <button 
                  onClick={() => { setHistory([]); localStorage.removeItem('qr_history'); }}
                  className="text-[10px] font-bold text-slate-400 hover:text-red-500 transition-colors uppercase"
                >
                  Clear All
                </button>
              </div>
              <div className="space-y-3">
                {history.length === 0 ? (
                  <div className="py-8 text-center border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-xl">
                    <i className="fa-solid fa-clock-rotate-left text-slate-200 dark:text-slate-800 text-3xl mb-2"></i>
                    <p className="text-sm text-slate-400 dark:text-slate-600">No saved QRs yet</p>
                  </div>
                ) : (
                  history.map((item) => (
                    <div 
                      key={item.id} 
                      className="group p-3 bg-slate-50 dark:bg-slate-800 hover:bg-white dark:hover:bg-slate-700 hover:shadow-md border border-transparent hover:border-slate-100 dark:hover:border-slate-600 rounded-xl flex items-center gap-3 transition-all cursor-pointer"
                      onClick={() => {
                        setConfig(item.config);
                        setActiveTab(item.config.type);
                      }}
                    >
                      <div className="w-10 h-10 bg-white dark:bg-slate-700 rounded-lg flex items-center justify-center text-slate-400 border border-slate-100 dark:border-slate-600 group-hover:text-blue-500 group-hover:border-blue-100 dark:group-hover:border-blue-500 transition-colors">
                        <i className="fa-solid fa-qrcode text-sm"></i>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">{item.label}</p>
                        <p className="text-[9px] text-slate-400 dark:text-slate-500 uppercase font-black tracking-tighter">
                          {item.config.type} • {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <i className="fa-solid fa-chevron-right text-slate-300 dark:text-slate-600 text-xs opacity-0 group-hover:opacity-100 transition-opacity"></i>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      </main>

      <footer className="mt-20 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-400 dark:text-slate-500 text-sm mb-6">Powered by Gemini 3 Flash & Advanced Rendering</p>
          <div className="flex justify-center gap-8 text-slate-400 dark:text-slate-500">
            <a href="#" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex flex-col items-center gap-1">
              <i className="fa-brands fa-github text-2xl"></i>
              <span className="text-[9px] font-bold uppercase">Source</span>
            </a>
            <a href="#" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex flex-col items-center gap-1">
              <i className="fa-brands fa-twitter text-2xl"></i>
              <span className="text-[9px] font-bold uppercase">Updates</span>
            </a>
            <a href="#" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex flex-col items-center gap-1">
              <i className="fa-solid fa-book text-2xl"></i>
              <span className="text-[9px] font-bold uppercase">Docs</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
