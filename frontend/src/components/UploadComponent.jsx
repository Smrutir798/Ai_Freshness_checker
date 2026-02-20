import { useCallback, useState, useRef } from "react";
import { useDropzone } from "react-dropzone";
import { FiUploadCloud, FiImage, FiZap, FiCamera, FiX } from "react-icons/fi";

export default function UploadComponent({ onAnalyze, loading }) {
  const [file, setFile] = useState(null);
  const [showCamera, setShowCamera] = useState(false);
  const [stream, setStream] = useState(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const onDrop = useCallback(
    (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        const f = acceptedFiles[0];
        setFile(f);
      }
    },
    []
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
      "image/gif": [".gif"],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
    disabled: loading || showCamera,
  });

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      setStream(mediaStream);
      setShowCamera(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      }, 100);
    } catch (err) {
      alert("Unable to access camera. Please check permissions.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setShowCamera(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0);
      
      canvas.toBlob((blob) => {
        if (blob) {
          const capturedFile = new File([blob], `capture-${Date.now()}.jpg`, { type: 'image/jpeg' });
          setFile(capturedFile);
          stopCamera();
        }
      }, 'image/jpeg', 0.9);
    }
  };

  const handleSubmit = () => {
    if (file && !loading) {
      onAnalyze(file);
    }
  };

  return (
    <div className="glass p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FiImage className="text-indigo-500" size={18} />
          <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Upload Food Image</h2>
        </div>
        <button
          onClick={showCamera ? stopCamera : startCamera}
          disabled={loading}
          className={`p-2 rounded-xl transition-all ${
            showCamera 
              ? 'bg-red-100 text-red-500 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400' 
              : 'bg-indigo-100 text-indigo-500 hover:bg-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-400'
          } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          title={showCamera ? "Close Camera" : "Use Camera"}
        >
          {showCamera ? <FiX size={18} /> : <FiCamera size={18} />}
        </button>
      </div>

      {/* Camera View */}
      {showCamera ? (
        <div className="space-y-4">
          <div className="relative rounded-xl overflow-hidden bg-black aspect-video">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
          </div>
          <button
            onClick={capturePhoto}
            className="glass-btn w-full flex items-center justify-center gap-2 text-sm"
          >
            <FiCamera size={16} />
            Capture Photo
          </button>
          <canvas ref={canvasRef} className="hidden" />
        </div>
      ) : (
        <>
          {/* Dropzone */}
          <div
            {...getRootProps()}
            className={`dropzone p-8 flex flex-col items-center gap-4 cursor-pointer transition-all ${
              isDragActive ? "active" : ""
            } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            <input {...getInputProps()} />

            <div
              className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all ${
                isDragActive
                  ? "bg-indigo-100 scale-110"
                  : "bg-slate-100 dark:bg-slate-700"
              }`}
            >
              <FiUploadCloud
                size={28}
                className={`transition-colors ${
                  isDragActive ? "text-indigo-500" : "text-slate-400"
                }`}
              />
            </div>

            {file ? (
              <div className="text-center">
                <p className="text-slate-700 dark:text-slate-200 font-medium text-sm">{file.name}</p>
                <p className="text-slate-400 text-xs mt-1">
                  {(file.size / 1024).toFixed(1)} KB &middot; Click or drop to
                  replace
                </p>
              </div>
            ) : (
              <div className="text-center">
                <p className="text-slate-600 dark:text-slate-300 font-medium text-sm">
                  {isDragActive
                    ? "Drop your image here..."
                    : "Drag & drop a food image"}
                </p>
                <p className="text-slate-400 text-xs mt-1">
                  or click to browse &middot; JPEG, PNG, WebP, GIF &middot; Max
                  10MB
                </p>
              </div>
            )}
          </div>
        </>
      )}

      {/* Analyze Button */}
      <button
        onClick={handleSubmit}
        disabled={!file || loading}
        className="glass-btn w-full flex items-center justify-center gap-2 text-sm"
      >
        {loading ? (
          <>
            <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            Analyzing...
          </>
        ) : (
          <>
            <FiZap size={16} />
            Analyze Freshness
          </>
        )}
      </button>
    </div>
  );
}
