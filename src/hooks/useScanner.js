import { useState, useRef, useCallback } from "react";
import Quagga from "@ericblade/quagga2";

export const useScanner = () => {
  const [scannerActive, setScannerActive] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const scannerRef = useRef(null);
  const streamRef = useRef(null);

  const startScanner = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Check camera permissions
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });

      streamRef.current = stream;

      // Initialize Quagga
      await Quagga.init(
        {
          inputStream: {
            name: "Live",
            type: "LiveStream",
            target: scannerRef.current,
            constraints: {
              facingMode: "environment",
              width: { min: 640, ideal: 1280, max: 1920 },
              height: { min: 480, ideal: 720, max: 1080 },
            },
          },
          decoder: {
            readers: [
              "code_128_reader",
              "ean_reader",
              "ean_8_reader",
              "code_39_reader",
              "codabar_reader",
              "upc_reader",
              "upc_e_reader",
            ],
            multiple: false,
          },
          locate: true,
          numOfWorkers: navigator.hardwareConcurrency || 4,
          frequency: 10,
        },
        (err) => {
          if (err) {
            setError(err.message);
            setIsLoading(false);
            return;
          }

          Quagga.start();
          setScannerActive(true);
          setIsLoading(false);

          // Listen for detected barcodes
          Quagga.onDetected((data) => {
            if (data?.codeResult?.code) {
              handleBarcodeDetected(data.codeResult.code);
            }
          });
        },
      );
    } catch (err) {
      setError(err.message);
      setIsLoading(false);
    }
  }, []);

  const stopScanner = useCallback(() => {
    if (scannerActive) {
      Quagga.stop();
      setScannerActive(false);
    }

    // Stop camera stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    setScanResult(null);
  }, [scannerActive]);

  const handleBarcodeDetected = useCallback(
    (barcode) => {
      setScanResult({
        code: barcode,
        timestamp: new Date().toISOString(),
      });

      // Stop scanner after successful scan
      setTimeout(() => {
        stopScanner();
      }, 1000);
    },
    [stopScanner],
  );

  const resetScanner = useCallback(() => {
    stopScanner();
    setScanResult(null);
    setError(null);
  }, [stopScanner]);

  // Cleanup on unmount
  const cleanup = useCallback(() => {
    stopScanner();
    Quagga.offDetected();
  }, [stopScanner]);

  return {
    scannerRef,
    scannerActive,
    scanResult,
    error,
    isLoading,
    startScanner,
    stopScanner,
    resetScanner,
    cleanup,
  };
};
