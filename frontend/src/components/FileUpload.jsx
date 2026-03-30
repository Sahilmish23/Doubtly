import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { X, FileText, Image as ImageIcon, UploadCloud } from 'lucide-react';
import toast from 'react-hot-toast';

export default function FileUpload({ files, setFiles, maxSize = 5242880, maxFiles = 5 }) {
  const onDrop = useCallback(
    (acceptedFiles) => {
      // Filter out files if limit exceeded
      const currentCount = files.length;
      const allowedCount = maxFiles - currentCount;
      const toAdd = acceptedFiles.slice(0, allowedCount);
      setFiles((prev) => [...prev, ...toAdd]);
    },
    [files, maxFiles, setFiles]
  );

  const onDropRejected = useCallback((fileRejections) => {
    fileRejections.forEach((file) => {
      file.errors.forEach((err) => {
        if (err.code === "file-too-large") {
           toast.error(`File is too large.`);
        } else {
           toast.error(`Rejection: ${err.message}`);
        }
      });
    });
  }, []);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    onDropRejected,
    maxSize,
    maxFiles: maxFiles - files.length,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp', '.JPEG', '.JPG', '.PNG', '.WEBP'],
      'application/pdf': ['.pdf', '.PDF'],
    },
  });

  const removeFile = (indexToRemove) => {
    setFiles((prev) => prev.filter((_, index) => index !== indexToRemove));
  };

  return (
    <div className="w-full">
      {/* Dropzone Area */}
      {files.length < maxFiles && (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 
            ${
              isDragActive
                ? 'border-accent-purple bg-accent-purple/10'
                : isDragReject
                ? 'border-red-500 bg-red-500/10'
                : 'border-white/10 hover:border-accent-purple/50 hover:bg-white/5'
            }`}
        >
          <input {...getInputProps()} />
          <UploadCloud className="w-8 h-8 text-gray-400 mx-auto mb-3" />
          <p className="text-sm text-gray-300 font-medium">
            {isDragActive ? 'Drop your files here...' : 'Drag & drop files, or click to select'}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Supports JPG, PNG, WEBP, PDF (Max {maxFiles} files, up to {Math.round(maxSize / (1024 * 1024))}MB each)
          </p>
        </div>
      )}

      {/* File Previews */}
      {files.length > 0 && (
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {files.map((file, idx) => (
            <div
              key={idx}
              className="flex items-center gap-3 bg-dark-600 border border-white/5 p-2 rounded-lg relative group"
            >
              {file.type.startsWith('image/') ? (
                <div className="w-10 h-10 rounded bg-dark-700 overflow-hidden flex-shrink-0">
                  <img src={URL.createObjectURL(file)} alt="preview" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="w-10 h-10 rounded bg-dark-700 flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5 text-accent-blue" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-200 truncate pr-6">{file.name}</p>
                <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
              <button
                type="button"
                onClick={() => removeFile(idx)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 bg-dark-500 rounded-full text-gray-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
