import React, { useState, useEffect, useRef } from "react";
import { 
  Camera, 
  Upload, 
  Plus, 
  Trash2, 
  Zap, 
  TrendingDown, 
  TrendingUp, 
  Sparkles, 
  RefreshCw, 
  HelpCircle, 
  Sun,
  Shield,
  Info,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  FileText
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import { Appliance, CalculationResult, PresetAppliance } from "./types";
import { PRESET_APPLIANCES, PEA_SOLAR_PACKAGES, performPEACalculations } from "./constants";

export default function App() {
  // --- Active Appliances State ---
  const [activeAppliances, setActiveAppliances] = useState<Appliance[]>([
    {
      id: "preset-air",
      nameTh: "เครื่องปรับอากาศ (12,000 BTU)",
      nameEn: "Air Conditioner (12,000 BTU)",
      brandAndModel: "เครื่องใช้ไฟฟ้ามาตรฐาน",
      estimatedWatts: 1000,
      typicalDailyHours: 8,
      quantity: 1,
      peakPercent: 50,
      savingTips: PRESET_APPLIANCES.air_12k.savingTips,
    },
    {
      id: "preset-fridge",
      nameTh: "ตู้เย็น (2 ประตู / 7-10 คิว)",
      nameEn: "Refrigerator (2-Door)",
      brandAndModel: "เครื่องใช้ไฟฟ้ามาตรฐาน",
      estimatedWatts: 150,
      typicalDailyHours: 24,
      quantity: 1,
      peakPercent: 40,
      savingTips: PRESET_APPLIANCES.refrigerator.savingTips,
    },
    {
      id: "preset-tv",
      nameTh: "โทรทัศน์ LED (55 นิ้ว)",
      nameEn: "LED TV (55\")",
      brandAndModel: "เครื่องใช้ไฟฟ้ามาตรฐาน",
      estimatedWatts: 120,
      typicalDailyHours: 4,
      quantity: 1,
      peakPercent: 70,
      savingTips: PRESET_APPLIANCES.tv.savingTips,
    }
  ]);

  // --- Disclaimer Alert State ---
  const [showDisclaimer, setShowDisclaimer] = useState<boolean>(() => {
    try {
      const accepted = localStorage.getItem("pea_rayong_disclaimer_accepted");
      return accepted !== "true";
    } catch {
      return true;
    }
  });

  const handleAcceptDisclaimer = () => {
    try {
      localStorage.setItem("pea_rayong_disclaimer_accepted", "true");
    } catch (e) {
      console.error(e);
    }
    setShowDisclaimer(false);
  };

  // --- Parameter Configurations State ---
  const [ftRate, setFtRate] = useState<number>(0.3972); // TH FT rate Baht/unit
  const [isSmallScale, setIsSmallScale] = useState<boolean>(false); // Small category 1.1 vs Normal 1.2
  const [customPeakPercent, setCustomPeakPercent] = useState<number>(45); // Global TOU layout defaults

  // --- Image Scan States ---
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [scannedResult, setScannedResult] = useState<any | null>(null);

  // --- Camera States ---
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);

  // --- Calculations ---
  const [calcResult, setCalcResult] = useState<CalculationResult | null>(null);

  useEffect(() => {
    const results = performPEACalculations(activeAppliances, ftRate, isSmallScale);
    setCalcResult(results);
  }, [activeAppliances, ftRate, isSmallScale]);

  // --- Camera Stream Handlers ---
  const startCamera = async () => {
    setApiError(null);
    setScannedResult(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsCameraActive(true);
    } catch (err: any) {
      console.error("Camera access failed", err);
      setApiError("ไม่สามารถเปิดกล้องถ่ายภาพได้ กรุณาใช้วิธีอัปโหลดไฟล์รูปภาพแแทน");
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
    }
    setCameraStream(null);
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg");
        setImagePreview(dataUrl);
        stopCamera();
        analyzePhoto(dataUrl, "image/jpeg");
      }
    }
  };

  // --- File Upload Handler ---
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setApiError(null);
      setScannedResult(null);
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setImagePreview(base64String);
        analyzePhoto(base64String, file.type);
      };
      reader.readAsDataURL(file);
    }
  };

  // --- Call Express API for Gemini Analysis ---
  const analyzePhoto = async (base64DataUrl: string, mimeType: string) => {
    setIsAnalyzing(true);
    setApiError(null);

    // Remove metadata prefix e.g. "data:image/jpeg;base64," from dataUrl
    const base64Data = base64DataUrl.split(",")[1];

    try {
      const response = await fetch("/api/analyze-appliance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image: base64Data,
          mimeType: mimeType,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "เกิดข้อผิดพลาดในการวิเคราะห์รูปภาพ");
      }

      setScannedResult(data);
    } catch (err: any) {
      console.error(err);
      setApiError(err.message || "ล้มเหลวในการส่งข้อมูลวิเคราะห์ AI");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // --- Add Scanned Appliance to List ---
  const addScannedToList = () => {
    if (!scannedResult) return;

    const newAppliance: Appliance = {
      id: `scanned-${Date.now()}`,
      nameTh: scannedResult.applianceNameTh,
      nameEn: scannedResult.applianceType,
      brandAndModel: scannedResult.brandAndModel || "ตรวจจับจากภาพถ่าย",
      estimatedWatts: scannedResult.estimatedWatts || 200,
      typicalDailyHours: scannedResult.typicalDailyHours || 4,
      quantity: 1,
      peakPercent: customPeakPercent,
      savingTips: scannedResult.savingTips || [
        "เปิดใช้งานเท่าที่จำเป็น",
        "ถอดปลั๊กทุกครั้งเมื่อไม่ได้ใช้งานอย่างต่อเนื่อง",
        "เลือกใช้เครื่องใช้ไฟฟ้ามาตรฐานเบอร์ 5 เพื่อเสถียรภาพระยะยาว"
      ]
    };

    setActiveAppliances((prev) => [newAppliance, ...prev]);
    // Clear scanned state following positive action
    setScannedResult(null);
    setImagePreview(null);
    setImageFile(null);
  };

  // --- Action Handlers for Preset Addition ---
  const addPresetToList = (key: string) => {
    const preset = PRESET_APPLIANCES[key];
    if (!preset) return;

    const newAppliance: Appliance = {
      id: `${key}-${Date.now()}`,
      nameTh: preset.nameTh,
      nameEn: preset.nameEn,
      brandAndModel: "เครื่องใช้ไฟฟ้ามาตรฐาน",
      estimatedWatts: preset.estimatedWatts,
      typicalDailyHours: preset.typicalDailyHours,
      quantity: 1,
      peakPercent: preset.peakPercent,
      savingTips: preset.savingTips
    };

    setActiveAppliances((prev) => [...prev, newAppliance]);
  };

  // --- Update Single Appliance Property ---
  const updateAppliance = (id: string, updates: Partial<Appliance>) => {
    setActiveAppliances((prev) =>
      prev.map((app) => (app.id === id ? { ...app, ...updates } : app))
    );
  };

  // --- Remove Appliance ---
  const removeAppliance = (id: string) => {
    setActiveAppliances((prev) => prev.filter((app) => app.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* Header Bar */}
      <header className="bg-gradient-to-r from-purple-800 to-indigo-950 text-white shadow-lg sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 md:py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/10 rounded-xl backdrop-blur-md">
              <Zap className="h-7 w-7 text-yellow-300 fill-yellow-300 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-purple-200 bg-clip-text text-transparent">
                PEA Smart Power Calculator & Solar Advisor
              </h1>
              <p className="text-xs text-purple-200 font-medium">
                เครื่องคำนวณการใช้ไฟฟ้าอัจฉริยะ เปรียบเทียบมิเตอร์ TOU และวิเคราะห์โซลาร์เซลล์ด้วยระบบ AI
              </p>
            </div>
          </div>

          {/* Quick Configs */}
          <div className="flex flex-wrap items-center gap-4 bg-black/20 p-2 rounded-xl border border-white/10">
            {/* Meter Category Toggle */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-300 font-medium">ประเภทผู้ใช้:</span>
              <button
                onClick={() => setIsSmallScale(false)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                  !isSmallScale 
                  ? "bg-purple-600 text-white shadow-sm" 
                  : "text-slate-300 hover:bg-white/5"
                }`}
              >
                Category 1.2 (ปกติ)
              </button>
              <button
                onClick={() => setIsSmallScale(true)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                  isSmallScale 
                  ? "bg-purple-600 text-white shadow-sm" 
                  : "text-slate-300 hover:bg-white/5"
                }`}
              >
                Category 1.1 (บ้านเล็ก)
              </button>
            </div>

            {/* FT Rate Input */}
            <div className="flex items-center gap-2 border-l border-white/15 pl-4">
              <span className="text-xs text-slate-300 font-medium flex items-center gap-1">
                ค่า FT: 
                <span className="text-[10px] text-yellow-300 bg-yellow-400/10 px-1 py-0.5 rounded">ปัจจุบัน</span>
              </span>
              <div className="flex items-center">
                <input
                  type="number"
                  step="0.0001"
                  value={ftRate}
                  onChange={(e) => setFtRate(parseFloat(e.target.value) || 0)}
                  className="w-18 bg-white/10 text-white font-mono text-center text-xs py-0.5 px-1.5 rounded-md border border-white/15 focus:outline-none focus:ring-1 focus:ring-purple-400"
                />
                <span className="text-[10px] text-slate-300 ml-1">บาท/หน่วย</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Dashboard */}
      <main className="max-w-7xl mx-auto px-4 py-6 md:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* --- LEFT HAND SIDE: Appliance Scanner & Home Checklist (Lg: 7 cols) --- */}
        <div className="lg:col-span-7 flex flex-col gap-6">

          {/* Card 1: AI Camera / File Scanner */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5 overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-purple-100 rounded-lg text-purple-700">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900 flex items-center gap-1.5">
                    สแกนและประเมินด้วย AI
                    <span className="text-[10px] bg-red-100 text-red-600 font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                      ใหม่
                    </span>
                  </h2>
                  <p className="text-xs text-slate-500">เพียงถ่ายรูปเครื่องใช้ไฟฟ้า หรือฉลากเบอร์ 5</p>
                </div>
              </div>
              
              {isCameraActive && (
                <button
                  onClick={stopCamera}
                  className="text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 px-2.5 py-1 rounded-lg transition"
                >
                  ยกเลิกกล้อง
                </button>
              )}
            </div>

            {/* Interactive Scanner Core */}
            <div className="relative border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50 flex flex-col items-center justify-center min-h-64 p-6 text-center group transition hover:border-purple-300">
              
              {/* 1. Normal View (Static Select / Drop) */}
              {!isCameraActive && !imagePreview && (
                <div className="flex flex-col items-center justify-center gap-3">
                  <div className="w-14 h-14 rounded-full bg-purple-50 flex items-center justify-center text-purple-600 mb-1 group-hover:scale-105 transition-all">
                    <Camera className="h-7 w-7" />
                  </div>
                  <div className="max-w-sm">
                    <p className="text-sm font-semibold text-slate-800">คลิกเพื่อใช้งานสแกนเนอร์ไฟฟ้า</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      ระบบ AI จะตรวจจับแบรนด์ รุ่น ขนาดยอดนิยม และแนะนำการประหยัดไฟโดยอัตโนมัติ
                    </p>
                  </div>
                  
                  <div className="flex flex-wrap items-center justify-center gap-2.5 mt-3">
                    <button
                      onClick={startCamera}
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold shadow-sm flex items-center gap-1.5 transition"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      เปิดกล้องถ่ายภาพ
                    </button>
                    
                    <label className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold cursor-pointer shadow-sm flex items-center gap-1.5 transition">
                      <Upload className="h-3.5 w-3.5 text-slate-500" />
                      อัปโหลดรูปภาพ
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                    </label>
                  </div>
                </div>
              )}

              {/* 2. Interactive Camera Core */}
              {isCameraActive && (
                <div className="w-full flex flex-col items-center gap-3">
                  <div className="relative w-full max-w-md rounded-lg overflow-hidden bg-black aspect-video border border-slate-300 shadow-inner">
                    <video
                      ref={videoRef}
                      className="w-full h-full object-cover"
                      playsInline
                      muted
                    />
                    <div className="absolute inset-0 border-2 border-purple-500 rounded-lg pointer-events-none opacity-30 animate-pulse" />
                  </div>
                  <button
                    onClick={capturePhoto}
                    className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-full shadow-md text-xs flex items-center gap-1.5 transition-all active:scale-95"
                  >
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-ping mr-1" />
                    กดถ่ายภาพเลย
                  </button>
                </div>
              )}

              {/* 3. Pre-Analysis Loading Overlay */}
              {imagePreview && (
                <div className="w-full flex flex-col items-center gap-4">
                  <div className="relative max-w-xs rounded-xl overflow-hidden shadow-sm border border-slate-200 bg-white">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-40 object-cover"
                      referrerPolicy="no-referrer"
                    />
                    {isAnalyzing && (
                      <div className="absolute inset-0 bg-purple-900/60 backdrop-blur-xs flex flex-col items-center justify-center text-white p-3">
                        <RefreshCw className="h-8 w-8 animate-spin mb-2 text-yellow-300" />
                        <span className="text-xs font-semibold tracking-wide">วิเคราะห์กำลังผลิตไฟภายนอก 5 วินาที</span>
                        <span className="text-[10px] text-purple-200 mt-1">กำลังประมวลผลด้วยโมเดล Gemini...</span>
                      </div>
                    )}
                  </div>

                  {!isAnalyzing && !scannedResult && (
                    <div className="flex gap-2">
                      <label className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer transition">
                        เปลี่ยนรูป
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleFileChange}
                        />
                      </label>
                      <button
                        onClick={() => {
                          setImagePreview(null);
                          setScannedResult(null);
                        }}
                        className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold rounded-lg transition"
                      >
                        ยกเลิก
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Error Message banner */}
            {apiError && (
              <div className="mt-3 bg-red-50 border border-red-100 text-red-700 p-3 rounded-lg flex items-start gap-2 text-xs">
                <AlertTriangle className="h-4.5 w-4.5 text-red-500 shrink-0 self-center" />
                <div>
                  <span className="font-bold">เกิดข้อขัดข้องชั่วขราว: </span>
                  {apiError}
                </div>
              </div>
            )}

            {/* Scanned Result Card details */}
            <AnimatePresence>
              {scannedResult && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="mt-5 p-4 rounded-xl border border-purple-200 bg-purple-50/20"
                >
                  <div className="flex items-start justify-between gap-2 border-b border-purple-100/60 pb-3 mb-3">
                    <div className="flex gap-3">
                      <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 shrink-0">
                        <Sparkles className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-bold text-slate-900 text-sm">
                            {scannedResult.applianceNameTh}
                          </h3>
                          <span className="text-[10px] bg-purple-200/50 text-purple-700 px-1.5 py-0.5 rounded font-mono">
                            {scannedResult.applianceType}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 font-medium">
                          แบรนด์/รุ่น:{" "}
                          <span className="text-slate-800">{scannedResult.brandAndModel}</span>
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-xs text-slate-400">ความสอดคล้อง AI</div>
                      <div className="font-mono text-purple-600 font-bold text-sm">
                        {scannedResult.confidence}%
                      </div>
                    </div>
                  </div>

                  {/* Appliance scan estimations */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                    <div className="bg-white p-2.5 rounded-lg border border-slate-100">
                      <div className="text-[10px] text-slate-400 font-medium">กำลังไฟปกติ</div>
                      <div className="font-mono text-base font-bold text-slate-800 mt-0.5">
                        {scannedResult.estimatedWatts} <span className="text-xs text-slate-500">วัตต์ (W)</span>
                      </div>
                      <span className="text-[9px] text-slate-400">{scannedResult.wattsRange}</span>
                    </div>

                    <div className="bg-white p-2.5 rounded-lg border border-slate-100">
                      <div className="text-[10px] text-slate-400 font-medium">การใช้งานเฉลี่ยต่อวัน</div>
                      <div className="font-mono text-base font-bold text-slate-800 mt-0.5">
                        {scannedResult.typicalDailyHours} <span className="text-xs text-slate-500">ชม./วัน</span>
                      </div>
                      <span className="text-[9px] text-purple-600 font-medium">มาตรฐานบ้านคนไทย</span>
                    </div>

                    <div className="bg-white p-2.5 rounded-lg border border-slate-100">
                      <div className="text-[10px] text-slate-400 font-medium font-bold text-purple-600">พลังไฟฟ้าที่ใช้</div>
                      <div className="font-mono text-base font-bold text-purple-700 mt-0.5">
                        {((scannedResult.estimatedWatts * scannedResult.typicalDailyHours) / 1000).toFixed(2)}{" "}
                        <span className="text-xs text-purple-500">หน่วย (kWh)</span>
                      </div>
                      <span className="text-[9px] text-slate-400">คิดเป็นต่อวัน/เครื่อง</span>
                    </div>
                  </div>

                  {/* AI energy-saving suggestions */}
                  <div className="mb-4">
                    <div className="text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                      <Lightbulb className="h-3.5 w-3.5 text-yellow-500" />
                      คำแนะนำเฉพาะตัวตามแนวทาง PEA:
                    </div>
                    <ul className="text-[11px] text-slate-600 space-y-1 list-disc list-inside bg-white p-3 rounded-lg border border-slate-100">
                      {scannedResult.savingTips?.map((tip: string, idx: number) => (
                        <li key={idx} className="leading-relaxed">
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Add action */}
                  <div className="flex gap-2 justify-end">
                    <button
                      onClick={() => {
                        setScannedResult(null);
                        setImagePreview(null);
                        setImageFile(null);
                      }}
                      className="px-3.5 py-1.5 text-xs text-slate-500 hover:bg-slate-100 rounded-lg font-medium transition"
                    >
                      ล้างผลลัพธ์
                    </button>
                    <button
                      onClick={addScannedToList}
                      className="px-4 py-1.5 bg-purple-700 hover:bg-purple-800 text-white rounded-lg text-xs font-bold shadow-sm flex items-center gap-1 transition"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      บันทึกไปยังรายการเครื่องใช้ไฟฟ้าในบ้าน
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Card 2: Preset App adder list */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5">
            <h3 className="font-bold text-slate-900 text-sm mb-3 flex items-center gap-1.5">
              <span>เพิ่มจากคลังข้อมูลเครื่องใช้ไฟฟ้าทั่วไป</span>
              <span className="text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded font-normal">
                กดเลือกด่วน
              </span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {Object.keys(PRESET_APPLIANCES).map((key) => {
                const preset = PRESET_APPLIANCES[key];
                return (
                  <button
                    key={key}
                    onClick={() => addPresetToList(key)}
                    className="p-2 border border-slate-100 bg-slate-50 hover:bg-purple-50/50 hover:border-purple-300 rounded-xl text-left transition group"
                  >
                    <div className="text-xs font-bold text-slate-800 tracking-tight group-hover:text-purple-700 truncate">
                      {preset.nameTh.replace(/เครื่องปรับอากาศ\s*/, "แอร์ ")}
                    </div>
                    <div className="font-mono text-[10px] text-slate-400 mt-1 max-w-full flex items-center justify-between">
                      <span>{preset.estimatedWatts}W</span>
                      <Plus className="h-3 w-3 text-slate-400 group-hover:text-purple-600 transition" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Card 3: Checklist manager */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  เครื่องใช้ไฟฟ้าที่มีอยู่ภายในบ้าน ({activeAppliances.length} รายการ)
                </h3>
                <p className="text-xs text-slate-400">ปรับเปลี่ยนการปรับตั้งและเวลาใช้งานต่อวันเพื่อวิเคราะห์ความสอดคล้อง</p>
              </div>

              <button
                onClick={() => {
                  setActiveAppliances([]);
                }}
                className="text-xs font-semibold text-slate-400 hover:text-red-500 transition"
              >
                ลบทั้งหมด
              </button>
            </div>

            {activeAppliances.length === 0 ? (
              <div className="text-center py-10 text-slate-400 flex flex-col items-center justify-center gap-2">
                <Lightbulb className="h-8 w-8 text-slate-300" />
                <p className="text-sm">ไม่มีเครื่องใช้ไฟฟ้าในรายการในขณะนี้</p>
                <p className="text-xs max-w-sm">กรุณาลองแอดทางด้านบน หรือ ถ่ายภาพเครื่องใช้ไฟฟ้าเพื่อสร้างข้อมูลอัจฉริยะ</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3.5 max-h-120 overflow-y-auto pr-1">
                {activeAppliances.map((app) => {
                  const dailyUnits = (app.estimatedWatts * app.typicalDailyHours / 1000) * app.quantity;
                  const monthlyUnits = dailyUnits * 30;

                  return (
                    <div
                      key={app.id}
                      className="p-3.5 border border-slate-200 bg-white hover:border-slate-300 rounded-xl flex flex-col gap-3 relative group transition-all"
                    >
                      <button
                        onClick={() => removeAppliance(app.id)}
                        className="absolute top-3.5 right-3.5 text-slate-400 hover:text-red-500 opacity-80 sm:opacity-0 group-hover:opacity-100 transition duration-150"
                        title="ลบออก"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>

                      {/* Header row */}
                      <div className="flex items-start gap-2.5 max-w-[85%]">
                        <div className="p-1.5 bg-slate-100 text-slate-700 rounded-lg shrink-0 text-xs font-mono font-bold">
                          {app.typicalDailyHours === 24 ? "24H" : `${app.typicalDailyHours}ชม.`}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-xs sm:text-sm">
                            {app.nameTh}
                          </h4>
                          <span className="text-[10px] text-slate-400 font-medium">
                            {app.brandAndModel || "เครื่องใช้ไฟฟ้าทั่วไป"} | {app.estimatedWatts}W
                          </span>
                        </div>
                      </div>

                      {/* Editable Inputs row */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-slate-50 p-2 rounded-lg border border-slate-100">
                        {/* 1. Quant */}
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 block mb-0.5">
                            จำนวนเครื่อง:
                          </label>
                          <input
                            type="number"
                            min="1"
                            max="50"
                            value={app.quantity}
                            onChange={(e) => updateAppliance(app.id, { quantity: Math.max(1, parseInt(e.target.value) || 1) })}
                            className="w-full bg-white text-xs border border-slate-200 rounded px-1.5 py-1 font-mono text-center font-semibold"
                          />
                        </div>

                        {/* 2. Watts */}
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 block mb-0.5">
                            กำลังไฟฟ้า (Watts):
                          </label>
                          <input
                            type="number"
                            min="1"
                            max="10000"
                            value={app.estimatedWatts}
                            onChange={(e) => updateAppliance(app.id, { estimatedWatts: Math.max(1, parseInt(e.target.value) || 1) })}
                            className="w-full bg-white text-xs border border-slate-200 rounded px-1.5 py-1 font-mono text-center"
                          />
                        </div>

                        {/* 3. Run Hours */}
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 block mb-0.5">
                            ใช้งาน (ชั่วโมง/วัน):
                          </label>
                          <input
                            type="number"
                            min="0.1"
                            max="24"
                            step="0.1"
                            value={app.typicalDailyHours}
                            onChange={(e) => updateAppliance(app.id, { typicalDailyHours: Math.min(24, Math.max(0.1, parseFloat(e.target.value) || 1)) })}
                            className="w-full bg-white text-xs border border-slate-200 rounded px-1.5 py-1 font-mono text-center font-semibold"
                          />
                        </div>

                        {/* 4. Peak Percent */}
                        <div>
                          <div className="flex items-center justify-between mb-0.5">
                            <label className="text-[10px] font-bold text-slate-500">
                              ช่วง Peak (TOU):
                            </label>
                            <span className="text-[9px] font-mono font-bold text-purple-600">
                              {app.peakPercent}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            step="5"
                            value={app.peakPercent}
                            onChange={(e) => updateAppliance(app.id, { peakPercent: parseInt(e.target.value) })}
                            className="w-full h-1 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-purple-600 my-1.5"
                          />
                        </div>
                      </div>

                      {/* Display calculations for this appliance */}
                      <div className="flex items-center justify-between text-[11px] px-1 text-slate-500 font-medium">
                        <div className="flex items-center gap-1 text-slate-400">
                          <Info className="h-3.5 w-3.5 text-slate-300" />
                          <span>ไฟ Peak {(monthlyUnits * (app.peakPercent / 100)).toFixed(1)}u / Off-Peak {(monthlyUnits * (1 - app.peakPercent / 100)).toFixed(1)}u ต่อเดือน</span>
                        </div>
                        <div>
                          การใช้ไฟรวม:{" "}
                          <span className="font-mono font-bold text-slate-800 text-xs">
                            {monthlyUnits.toFixed(1)} หน่วย/เดือน
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* --- RIGHT HAND SIDE: Advanced Calculations & Comparisons (Lg: 5 cols) --- */}
        <div className="lg:col-span-5 flex flex-col gap-6">

          {/* Card 1: Power consumption stats */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5">
            <h2 className="font-bold text-slate-900 text-base mb-4 flex items-center gap-1.5">
              <FileText className="h-5 w-5 text-indigo-600" />
              สรุปหน่วยการใช้พลังงานไฟฟ้า
            </h2>

            <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-100 text-center">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-xs text-slate-400 font-semibold block">ปริมาณไฟต่อวัน</span>
                <span className="font-mono text-xl sm:text-2xl font-bold text-slate-900 mt-1 block">
                  {calcResult?.totalDailyUnits.toFixed(2) || "0.00"}
                </span>
                <span className="text-[10px] text-slate-400">หน่วย (kWh)</span>
              </div>

              <div className="bg-gradient-to-br from-indigo-50/50 to-purple-50/30 p-3 rounded-xl border border-indigo-100">
                <span className="text-xs text-indigo-600 font-bold block">ปริมาณไฟต่อเดือน</span>
                <span className="font-mono text-xl sm:text-2xl font-bold text-indigo-700 mt-1 block">
                  {calcResult?.totalUnits.toFixed(1) || "0"}
                </span>
                <span className="text-[10px] text-indigo-500 font-semibold">หน่วย (30 วัน)</span>
              </div>
            </div>

            {/* Custom TOU slider tool tips */}
            <div className="mt-4">
              <div className="bg-amber-50/70 border border-amber-100 text-neutral-700 p-2.5 rounded-lg text-xs space-y-1.5">
                <div className="font-semibold text-amber-800 flex items-center gap-1">
                  <Info className="h-3.5 w-3.5" />
                  สูตรค่าไฟของ PEA (ประเภทบ้านอยู่อาศัย):
                </div>
                <p className="text-[11px] leading-relaxed">
                  ยอดรวมในบิลประกอบด้วย <span className="font-medium text-amber-900">ค่าไฟฟ้าฐาน</span> (คิดตามอัตราก้าวหน้า หรือ TOU) + 
                  <span className="font-medium text-amber-900"> ค่า FT</span> ({ftRate.toFixed(4)} บาท/หน่วย) + 
                  <span className="font-medium text-amber-900"> ค่าบริการรายเดือน</span> (มิเตอร์ปกติ {isSmallScale ? "5.07" : "24.62"} บาท หรือ TOU 24.62 บาท) แล้วจึงนำมาคูณด้วยภาษี <span className="font-medium text-amber-900">VAT 7%</span>
                </p>
              </div>
            </div>
          </div>

          {/* Card 2: Interactive meter comparison */}
          {calcResult && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5 flex flex-col gap-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-bold text-slate-900 text-sm">
                  เปรียบเทียบ มิเตอร์ปกติ VS มิเตอร์ TOU
                </h3>
              </div>

              {/* standard progressive meter Card visual */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white flex flex-col gap-2 relative">
                <div className="absolute top-3 right-3 text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full font-medium">
                  อัตราก้าวหน้าทั่วไป (1.1 / 1.2)
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider block">มิเตอร์ปกติ (แบบเดิม)</h4>
                  <p className="font-mono text-2xl font-bold text-slate-800 mt-1">
                    ฿{calcResult.standardTotalCost.toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>

                {/* breakdown table */}
                <div className="text-[11px] text-slate-400 space-y-1 border-t border-slate-100/70 pt-2.5 mt-1">
                  <div className="flex justify-between">
                    <span>ค่าพลังงานไฟฟ้าฐานก้าวหน้า:</span>
                    <span className="font-mono text-slate-700">฿{calcResult.standardBaseCost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>ค่าคู่ FT ({ftRate.toFixed(4)} บ./หน่วย):</span>
                    <span className="font-mono text-slate-700">฿{calcResult.standardFtCost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>ค่าสิทธิบริการรายเดือน:</span>
                    <span className="font-mono text-slate-700">฿{calcResult.standardServiceCharge.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-slate-100/80 pt-1 text-slate-500 font-bold">
                    <span>ภาษีมูลค่าเพิ่ม VAT 7%:</span>
                    <span className="font-mono text-slate-700">฿{calcResult.standardVat.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* TOU meter Card visual */}
              <div className="p-4 rounded-xl border border-purple-200 bg-purple-50/20 flex flex-col gap-2 relative shadow-xs">
                <div className="absolute top-3 right-3 text-[9px] text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full font-bold">
                  ประเภทอัตรา 1225 (TOU)
                </div>
                <div>
                  <h4 className="text-xs font-bold text-purple-700 uppercase tracking-wider block">มิเตอร์ TOU (ตามช่วงเวลา)</h4>
                  <p className="font-mono text-2xl font-bold text-purple-900 mt-1">
                    ฿{calcResult.touTotalCost.toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>

                {/* breakdown table */}
                <div className="text-[11px] text-slate-500 space-y-1 border-t border-purple-100/80 pt-2.5 mt-1">
                  <div className="flex justify-between">
                    <span>พลังงานไฟ Peak ({calcResult.touPeakUnits.toFixed(1)} u × ฿5.2674):</span>
                    <span className="font-mono text-slate-700 font-medium">฿{calcResult.touPeakCost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>พลังงานไฟ Off-Peak ({calcResult.touOffPeakUnits.toFixed(1)} u × ฿2.6295):</span>
                    <span className="font-mono text-slate-700 font-medium">฿{calcResult.touOffPeakCost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>ค่าบริการรายเดือน (อัตรา 1225):</span>
                    <span className="font-mono text-slate-700 font-medium">฿24.62</span>
                  </div>
                  <div className="flex justify-between">
                    <span>ค่า FT ({ftRate.toFixed(4)} บ./หน่วย):</span>
                    <span className="font-mono text-slate-700">฿{calcResult.touFtCost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-purple-200/50 pt-1 text-purple-900 font-bold">
                    <span>ภาษีมูลค่าเพิ่ม VAT 7%:</span>
                    <span className="font-mono text-purple-800">฿{calcResult.touVat.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Recommendation indicator */}
              <div className="pt-2">
                {calcResult.standardTotalCost > calcResult.touTotalCost ? (
                  <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-100 text-slate-700">
                    <div className="flex items-center gap-2 mb-1.5 text-emerald-800 font-bold text-xs">
                      <TrendingDown className="h-4.5 w-4.5 text-emerald-600 shrink-0" />
                      <span>แนะนำให้เปลี่ยนมาใช้มิเตอร์ TOU!</span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-600">
                      พฤติกรรมการใช้ไฟของบ้านคุณ เหมาะสมที่จะเปลี่ยนเป็นแบบ TOU มากกว่า โดยคุณจะประหยัดเพิ่มได้ถึง{" "}
                      <span className="font-bold text-emerald-700 underline">
                        {(calcResult.standardTotalCost - calcResult.touTotalCost).toFixed(2)} บาท/เดือน
                      </span>{" "}
                      เนื่องจากมีสัดส่วนการใช้ไฟฟ้าช่วง Off-Peak (22.00 - 09.00 หรือเสาร์-อาทิตย์ทั้งหมด) สูงคุ้มค่ากับค่าบริการรายเดือนที่ลดลงเหลือเพียง 24.62 บาทแล้ว
                    </p>
                  </div>
                ) : (
                  <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-100 text-slate-700">
                    <div className="flex items-center gap-2 mb-1.5 text-amber-800 font-bold text-xs">
                      <Shield className="h-4.5 w-4.5 text-amber-600 shrink-0" />
                      <span>แนะนำให้ใช้งาน มิเตอร์ปกติ แบบเดิมต่อ</span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-600">
                      พฤติกรรมการใช้กระแสไฟฟ้าส่วนใหญ่ค่อนไปทางช่วง Peak (09.00 - 22.00 น. วันธรรมดา) ซึ่งคิดค่าไฟในอัตราสูงถึง 5.2674 บาท/หน่วย การไปใช้ TOU คุณจะเสียค่าไฟเพิ่มขึ้นประมาณ{" "}
                      <span className="font-bold text-red-600">
                        {(calcResult.touTotalCost - calcResult.standardTotalCost).toFixed(2)} บาท/เดือน
                      </span>{" "}
                      แนะนำหมุนเวียนพฤติกรรมใช้งานเครื่องใช้ไฟฟ้ากำลังสูงไปในกลุ่มช่วงคืนช่วง Off-Peak หรือเสาร์อาทิตย์เพิ่มขึ้นก่อนเปลี่ยน
                    </p>
                  </div>
                )}
              </div>

              {/* Hours timeline visualization guidance */}
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-[10px] text-slate-500">
                <span className="font-bold text-slate-600 block mb-1">ช่วงเวลาของบิล TOU (Time of Use Rate):</span>
                <ul className="space-y-0.5 list-disc list-inside">
                  <li><span className="font-bold text-red-600">Peak Rate (฿5.2674)</span> - จันทร์-ศุกร์ เวลา 09.00 - 22.00 น.</li>
                  <li><span className="font-bold text-emerald-600">Off-Peak (฿2.6295)</span> - จันทร์-ศุกร์ 22.00 - 09.00 น., เสาร์-อาทิตย์ และวันหยุดราชการทั้งวัน</li>
                </ul>
              </div>
            </div>
          )}

          {/* Card 3: Solar Installation Recommendations (Specifically PEA Pricing) */}
          {calcResult && calcResult.recommendedSolarPackage && (
            <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white rounded-2xl p-5 shadow-md flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-amber-400 rounded-lg text-slate-950">
                  <Sun className="h-5 w-5 fill-slate-950" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-yellow-300">
                    วิเคราะห์ระบบโซลาร์เซลล์ (PEA Solar Rooftop)
                  </h3>
                  <p className="text-[10px] text-slate-300">การติดตั้งแบบเบ็ดเสร็จอย่างเป็นทางการจาก PEA</p>
                </div>
              </div>

              <div className="bg-white/10 p-3.5 rounded-xl border border-white/10">
                <div className="text-xs text-slate-300">ขนาดติดตั้งที่เหมาะสมกับโหลดกลางวันของคุณ</div>
                <div className="text-lg font-bold text-white mt-1">
                  PEA Solar Rooftop ขนาด {calcResult.recommendedSolarPackage.sizeKw} kWp
                </div>
                <div className="text-[11px] text-purple-200 mt-0.5">
                  ({calcResult.recommendedSolarPackage.phase === 1 ? "ระบบไฟ 1 เฟส" : "ระบบไฟ 3 เฟส"})
                </div>

                <p className="text-[11px] text-slate-200 mt-2 leading-relaxed border-t border-white/10 pt-2">
                  {calcResult.recommendedSolarPackage.desc}
                </p>
              </div>

              {/* Financial metrics */}
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="bg-white/5 p-2 rounded-lg border border-white/5">
                  <div className="text-[10px] text-slate-300">งบลงทุนค่าติดตั้ง PEA</div>
                  <div className="text-sm sm:text-base font-bold text-yellow-300 font-mono mt-0.5">
                    ฿{calcResult.recommendedSolarPackage.priceBath.toLocaleString("th-TH")}
                  </div>
                  <span className="text-[9px] text-slate-300">รวมจัดหา ติดตั้ง และขอเชื่อมโยง</span>
                </div>

                <div className="bg-white/5 p-2 rounded-lg border border-white/5">
                  <div className="text-[10px] text-slate-300">ประหยัดเฉลี่ยต่อเดือน</div>
                  <div className="text-sm sm:text-base font-bold text-emerald-400 font-mono mt-0.5 animate-pulse">
                    ฿{calcResult.solarSavingsBaht.toLocaleString("th-TH", { maximumFractionDigits: 0 })}
                  </div>
                  <span className="text-[9px] text-slate-300">~{calcResult.solarReductionUnits} หน่วย/เดือน</span>
                </div>
              </div>

              <div className="bg-amber-400 text-slate-950 p-3 rounded-xl flex items-center justify-between text-xs font-bold shadow-sm">
                <span>ระยะเวลาคืนทุน (Payback Period):</span>
                <span className="font-mono text-sm underline shrink-0">
                  {calcResult.paybackYears.toFixed(1)} ปี
                </span>
              </div>

              <div className="text-[10px] text-slate-300 leading-relaxed bg-black/25 p-2.5 rounded-lg border border-white/5">
                <span className="font-bold text-white mb-0.5 block">หมายเหตุสำคัญการติดตั้งของ PEA:</span>
                การคำนวณเบื้องต้นอ้างอิงจากชั่วโมงแดดจ้าเต็มพิกัดเฉลี่ย 4 ชั่วโมงต่อวัน โดยเน้นทดแทนการใช้ไฟในชั่วโมง Peak กลางวันเพื่อผลประโยชน์สูงสุด ราคาในตารางรวมดำเนินเรื่องยื่นอนุญาตกับหน่วยงานรัฐเรียบร้อยแล้ว
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer credits and information */}
      <footer className="bg-slate-900 text-slate-400 py-10 border-t border-slate-800 mt-12">
        <div className="max-w-4xl mx-auto px-4 text-xs space-y-6 text-center">
          <div className="space-y-2">
            <p className="font-semibold text-sm text-slate-200">
              PEA RAYONG Smart Power Calculator V1.0 - ระบบจำลองการจัดการไฟฟ้าอัจฉริยะสำหรับคุณ
            </p>
            <p className="max-w-2xl mx-auto leading-relaxed text-slate-400">
              ระบบสแกนรูปภาพขับเคลื่อนโดย Gemini Vision API ซึ่งทำการตรวจประเมินหาวัตต์ตามมาตรฐานเครื่องใช้ไฟฟ้ายอดนิยม คอร์สคำนวณยึดตามหน้าเว็บโครงสร้างอัตราค่าบริการของ PEA (Provincial Electricity Authority) และข้อกำหนด TOU เผยแพร่อย่างเป็นทางการ
            </p>
          </div>

          {/* Contact Details PEA Rayong */}
          <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-4.5 max-w-lg mx-auto text-left space-y-3">
            <div className="flex items-center gap-2 text-amber-500 font-semibold text-xs border-b border-slate-800 pb-2 leading-none">
              <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
              การไฟฟ้าส่วนภูมิภาคจังหวัดระยอง (PEA RAYONG)
            </div>
            <div className="grid grid-cols-1 gap-2 text-slate-300 text-xs">
              <p className="flex items-start gap-1">
                <span className="font-medium text-slate-500 shrink-0">ที่อยู่:</span>
                <span>143 ม.2 ถ.สุขุมวิท ต.เนินพระ อ.เมือง จ.ระยอง 21000</span>
              </p>
              <p className="flex items-center gap-1">
                <span className="font-medium text-slate-500 shrink-0">โทร:</span>
                <span className="font-mono text-slate-200">038-611132 ,038-967420</span>
              </p>
              <p className="flex items-center gap-1">
                <span className="font-medium text-slate-500 shrink-0">E-mail:</span>
                <a href="mailto:rayong@pea.co.th" className="font-mono text-purple-400 hover:underline">rayong@pea.co.th</a>
              </p>
            </div>
          </div>

          <p className="text-slate-600 pt-4 border-t border-slate-800/60 font-sans">
            © 2026 Provincial Electricity Authority Simulator (Rayong Branch). All rights reserved.
          </p>
        </div>
      </footer>

      {/* Disclaimer Dialog Modal Popup */}
      <AnimatePresence>
        {showDisclaimer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleAcceptDisclaimer}
              className="absolute inset-0 bg-slate-950/70 backdrop-blur-md"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col z-10"
            >
              {/* Header colored bar (PEA Purple/Orange gradient theme) */}
              <div className="h-2 bg-gradient-to-r from-purple-600 via-pink-500 to-amber-500" />
              
              <div className="p-6 sm:p-8 flex flex-col gap-5">
                {/* Icon & Title */}
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl shrink-0 mt-0.5 border border-amber-100">
                    <AlertTriangle className="h-6 w-6 stroke-[2.25]" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 leading-tight">
                      ข้อความชี้แจงสำคัญ
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      การคิดคำนวณอัตราค่าใช้ไฟฟ้าเบื้องต้น
                    </p>
                  </div>
                </div>

                {/* Content text */}
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-4.5 text-sm leading-relaxed text-slate-700">
                  <p className="text-slate-600 font-sans tracking-wide">
                    แอพพลิเคชั่นนี้เป็นการคำนวณคร่าวๆ เบื้องต้นเท่านั้น ไม่ใช่ค่าไฟจริง 100% อาจแตกต่างจากบิลจริงเนื่องจาก การใช้ไฟจริงในแต่ละช่วงเวลา ส่วนลดพิเศษ ค่าปรับ หรือปัจจัยอื่นๆ
                  </p>
                </div>

                {/* Disclaimer confirmation check */}
                <div className="text-[11px] text-slate-400 leading-relaxed bg-amber-50/20 border border-amber-100/30 rounded-lg p-2.5">
                  * อ้างอิงอัตราค่าบริการของการไฟฟ้าส่วนภูมิภาค (PEA) ล่าสุด
                </div>

                {/* Button actions */}
                <div className="flex justify-end gap-3 mt-1">
                  <button
                    onClick={handleAcceptDisclaimer}
                    className="w-full py-3 px-6 bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-800 hover:to-indigo-800 text-white font-semibold rounded-xl text-sm transition-all shadow-md hover:shadow-lg active:scale-98 focus:outline-hidden focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 duration-200"
                  >
                    รับทราบและเข้าสู่แอพพลิเคชัน
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
