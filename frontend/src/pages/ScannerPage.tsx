import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  Barcode as BarcodeIcon,
  FileText,
  ArrowRight,
  RefreshCw,
  VideoOff,
  AlertCircle,
  QrCode,
  CheckCircle2,
} from 'lucide-react';
import { BrowserMultiFormatReader, IScannerControls } from '@zxing/browser';
import { Card, CardHeader, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Tabs } from '../components/ui/Tabs';
import { Input } from '../components/ui/Input';
import { mlService } from '../services/ml.service';
import { getApiErrorMessage } from '../services/api.service';
import { productService } from '../services/product.service';

export const ScannerPage: React.FC = () => {
  const [ocrResult, setOcrResult] = useState<any>(null);
  const [ocrError, setOcrError] = useState('');
  const [ocrBusy, setOcrBusy] = useState(false);
  const scanImage = async (file?: File) => {
    if (!file) return;
    setOcrError(''); setOcrResult(null); setOcrBusy(true);
    try { setOcrResult(await mlService.scanLabelOCR(file)); }
    catch (err) { setOcrError(getApiErrorMessage(err)); }
    finally { setOcrBusy(false); }
  };
  const [activeTab, setActiveTab] = useState('barcode');
  const [barcodeInput, setBarcodeInput] = useState('3017620422003');
  const [inputError, setInputError] = useState<string | null>(null);
  const navigate = useNavigate();

  // Camera state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [detectedCode, setDetectedCode] = useState<string | null>(null);
  const codeReaderRef = useRef<BrowserMultiFormatReader | null>(null);
  const cameraGeneration = useRef(0);
  const controlsRef = useRef<IScannerControls | null>(null);

  // Stop camera stream cleanly
  const stopCamera = useCallback(() => {
    cameraGeneration.current++;
    if (controlsRef.current) {
      try {
        controlsRef.current.stop();
      } catch {
        // ignore
      }
      controlsRef.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
    setCameraLoading(false);
  }, []);

  // Handle scanned string (either barcode or QR URL/payload)
  const handleScannedResult = useCallback(
    async (resultText: string) => {
      stopCamera();
      setDetectedCode(resultText);

      // Check if it's already a clean numeric barcode
      const cleanNumeric = resultText.replace(/\D/g, '');
      if ([8, 12, 13, 14].includes(cleanNumeric.length) && cleanNumeric === resultText.trim()) {
        navigate(`/analysis/${encodeURIComponent(cleanNumeric)}`);
        return;
      }

      // If it has URL structure or text, pass through the backend QR parser
      try {
        const qrResponse = await productService.parseQRCode(resultText);
        if (qrResponse.extracted_barcode) {
          navigate(`/analysis/${encodeURIComponent(qrResponse.extracted_barcode)}`);
        } else {
          setCameraError(
            `Scanned code does not contain a recognizable product barcode or GS1 link (Source: ${qrResponse.source_type || 'Unknown'}).`
          );
        }
      } catch {
        setCameraError('Unable to parse scanned code. Please enter the barcode manually.');
      }
    },
    [navigate, stopCamera]
  );

  // Start ZXing camera scanning
  const startCamera = async () => {
    const generation = ++cameraGeneration.current;
    setCameraError(null);
    setDetectedCode(null);
    setCameraLoading(true);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Camera access is not supported by your browser.');
      setCameraLoading(false);
      return;
    }

    try {
      if (!codeReaderRef.current) {
        codeReaderRef.current = new BrowserMultiFormatReader();
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });

      if (generation !== cameraGeneration.current || !videoRef.current) { stream.getTracks().forEach(track => track.stop()); return; }
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setIsCameraActive(true);
        setCameraLoading(false);

        // Start continuous decoding and store controls handle
        const controls = await codeReaderRef.current.decodeFromVideoElement(videoRef.current, (result, error) => {
          if (result && generation === cameraGeneration.current) {
            handleScannedResult(result.getText());
          }
          if (error && !(error.name === 'NotFoundException')) {
            // NotFoundException is standard during each frame scanning without a code
          }
        });
        if (generation !== cameraGeneration.current) controls.stop();
        else controlsRef.current = controls;
      }
    } catch (err: unknown) {
      stopCamera();
      const message = err instanceof Error ? err.message : String(err);
      if (message.includes('Permission') || message.includes('denied')) {
        setCameraError('Camera permission was denied. Please grant permission in browser settings.');
      } else {
        setCameraError(`Unable to start camera: ${message}`);
      }
    }
  };

  // Cleanup camera stream on tab change or unmount
  useEffect(() => {
    if (activeTab !== 'camera') {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [activeTab, stopCamera]);

  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = barcodeInput.trim();
    if (!clean) {
      setInputError('Please enter a valid product barcode.');
      return;
    }
    if (!/^\d+$/.test(clean) || ![8, 12, 13, 14].includes(clean.length)) {
      setInputError('Barcode must be between 8 and 14 digits (EAN-8, UPC-A, EAN-13, GTIN-14).');
      return;
    }
    setInputError(null);
    navigate(`/analysis/${encodeURIComponent(clean)}`);
  };

  const tabs = [
    { id: 'barcode', label: 'Barcode Lookup', icon: <BarcodeIcon className="h-4 w-4" /> },
    { id: 'camera', label: 'Live Camera / QR Scanner', icon: <Camera className="h-4 w-4" /> },
    { id: 'ocr', label: 'OCR Label Upload', icon: <FileText className="h-4 w-4" /> },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">Multimodal Smart Scanner</h1>
        <p className="mt-1 text-sm text-slate-500">
          Identify food products by scanning barcodes, GS1 Digital Links, QR codes, or manual entry.
        </p>
      </div>

      <Card>
        <CardHeader>
          <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} variant="pills" />
        </CardHeader>

        <CardContent className="pt-4">
          {activeTab === 'barcode' && (
            <form onSubmit={handleBarcodeSubmit} className="space-y-4">
              <Input
                label="Product Barcode (EAN-13 / UPC-A / GTIN)"
                value={barcodeInput}
                onChange={(e) => {
                  setBarcodeInput(e.target.value);
                  if (inputError) setInputError(null);
                }}
                placeholder="e.g., 3017620422003"
                error={inputError || undefined}
                helperText="Enter any 8, 12, 13, or 14-digit numeric barcode to fetch verified Open Food Facts data."
                leftIcon={<BarcodeIcon className="h-4 w-4 text-slate-400" />}
              />
              <div className="flex justify-end gap-3 pt-2">
                <Button type="submit" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Analyze Product
                </Button>
              </div>

              <div className="mt-6 rounded-lg bg-slate-50 p-4 border border-slate-200">
                <div className="text-xs font-semibold text-slate-700">Quick Test Barcodes:</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {[
                    { label: 'Nutella (Grade E)', code: '3017620422003' },
                    { label: 'Oat Milk (Grade B)', code: '7394376616037' },
                    { label: 'Coca-Cola (Grade E)', code: '5449000000996' },
                    { label: 'San Pellegrino (Grade A)', code: '8002270014901' },
                  ].map((sample) => (
                    <button
                      key={sample.code}
                      type="button"
                      onClick={() => {
                        setBarcodeInput(sample.code);
                        setInputError(null);
                      }}
                      className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600 hover:border-brand-500 hover:text-brand-600 transition-colors"
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>
              </div>
            </form>
          )}

          {activeTab === 'camera' && (
            <div className="space-y-4">
              <div className="relative overflow-hidden rounded-xl border border-slate-300 bg-slate-900 aspect-video flex flex-col items-center justify-center text-white">
                <video
                  ref={videoRef}
                  className={`absolute inset-0 h-full w-full object-cover ${
                    isCameraActive ? 'block' : 'hidden'
                  }`}
                  playsInline
                  muted
                />

                {/* Reticle Overlay when active */}
                {isCameraActive && (
                  <div className="relative z-10 flex flex-col items-center pointer-events-none">
                    <div className="h-48 w-64 rounded-xl border-2 border-brand-400 bg-brand-400/10 shadow-[0_0_15px_rgba(34,197,94,0.3)] relative">
                      <div className="absolute top-0 left-0 h-4 w-4 border-t-2 border-l-2 border-brand-400 -mt-1 -ml-1" />
                      <div className="absolute top-0 right-0 h-4 w-4 border-t-2 border-r-2 border-brand-400 -mt-1 -mr-1" />
                      <div className="absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-brand-400 -mb-1 -ml-1" />
                      <div className="absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 border-brand-400 -mb-1 -mr-1" />
                    </div>
                    <p className="mt-3 text-xs bg-slate-950/80 px-3 py-1 rounded-full text-slate-200">
                      Align barcode or QR code inside frame
                    </p>
                  </div>
                )}

                {/* Idle / Permission state */}
                {!isCameraActive && !cameraLoading && (
                  <div className="flex flex-col items-center p-6 text-center">
                    <Camera className="h-12 w-12 text-slate-500 mb-2" />
                    <h3 className="text-base font-semibold text-slate-100">Live Video Scanner</h3>
                    <p className="mt-1 max-w-sm text-xs text-slate-400">
                      Supports EAN-13, UPC-A, QR codes, and GS1 Digital Links for instant food item identification.
                    </p>
                    <Button
                      variant="primary"
                      size="sm"
                      className="mt-4"
                      onClick={startCamera}
                      leftIcon={<Camera className="h-4 w-4" />}
                    >
                      Start Camera
                    </Button>
                  </div>
                )}

                {/* Loading state */}
                {cameraLoading && (
                  <div className="flex flex-col items-center text-center">
                    <RefreshCw className="h-8 w-8 text-brand-400 animate-spin mb-2" />
                    <p className="text-xs text-slate-300">Requesting camera device access...</p>
                  </div>
                )}
              </div>

              {/* Status and Controls */}
              {isCameraActive && (
                <div className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Camera stream active</span>
                  </div>
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={stopCamera}
                    leftIcon={<VideoOff className="h-3.5 w-3.5" />}
                  >
                    Stop Camera
                  </Button>
                </div>
              )}

              {/* Detected feedback */}
              {detectedCode && (
                <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-xs">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Detected code: <strong className="font-mono">{detectedCode}</strong>. Fetching product...</span>
                </div>
              )}

              {/* Error Alert */}
              {cameraError && (
                <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-xs">
                  <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-semibold">Scanner Error</p>
                    <p className="mt-0.5">{cameraError}</p>
                  </div>
                </div>
              )}

              {/* Security info note */}
              <div className="flex items-start gap-2 text-2xs text-slate-500 p-2 bg-slate-50 rounded border border-slate-200">
                <QrCode className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span>
                  QR codes containing URLs are inspected on the backend for GS1 Digital Link identifiers and Open Food Facts targets without opening unverified web links.
                </span>
              </div>
            </div>
          )}

          {activeTab === 'ocr' && (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
              <FileText className="h-12 w-12 text-slate-400" />
              <h3 className="mt-4 text-base font-semibold text-slate-900">OCR Label Image Parsing</h3>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                Upload a clear label photo (up to 10 MB). Check all extracted values against the package.
              </p>
              <input className="mt-5 max-w-full" type="file" accept="image/*" disabled={ocrBusy} onChange={e => { void scanImage(e.target.files?.[0]); e.target.value = ''; }} />
              {ocrBusy && <p>Extracting label text…</p>}
              {ocrError && <p role="alert" className="text-red-600">{ocrError}</p>}
              {ocrResult && <div className="mt-4 w-full text-left"><p>{ocrResult.ocr_confidence_warning}</p><pre className="whitespace-pre-wrap break-words">{ocrResult.raw_extracted_text || 'No text recognized. Try a clearer image.'}</pre><pre className="whitespace-pre-wrap">{JSON.stringify(ocrResult.parsed_nutrition, null, 2)}</pre><p>{ocrResult.extracted_ingredients}</p></div>}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
