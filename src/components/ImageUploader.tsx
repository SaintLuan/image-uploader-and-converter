"use client";

import { useCallback, useRef, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8080";

type UploadResult = {
  filename: string;
  url: string;
  originalSize: number;
  webpSize: number;
  reductionPercent: number;
};

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export default function ImageUploader() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [result, setResult] = useState<UploadResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Selecione um arquivo de imagem válido.");
      return;
    }

    setError(null);
    setResult(null);
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
  }, []);

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const onUpload = async () => {
    if (!selectedFile) return;

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("image", selectedFile);

    try {
      const response = await fetch(`${API_URL}/api/upload`, {
        method: "POST",
        body: formData,
      });

      const json = await response.json();

      if (!response.ok || !json.success) {
        throw new Error(json.error ?? "Erro ao enviar a imagem.");
      }

      setResult(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setPreview(null);
    setSelectedFile(null);
    setResult(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="flex w-full max-w-2xl flex-col gap-8">
      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-medium uppercase tracking-wider text-zinc-500">
          Upload & Preview
        </h2>

        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
          className={`flex min-h-56 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed transition-colors ${
            isDragging
              ? "border-violet-500 bg-violet-50 dark:bg-violet-950/30"
              : "border-zinc-300 bg-zinc-50 hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-zinc-500"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={onInputChange}
            className="hidden"
          />

          {preview ? (
            <img
              src={preview}
              alt="Preview da imagem selecionada"
              className="max-h-64 max-w-full rounded-lg object-contain p-4"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 p-8 text-center text-zinc-500">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-12 w-12 text-zinc-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                />
              </svg>
              <p className="text-sm">
                Arraste uma imagem ou clique para selecionar
              </p>
              <p className="text-xs text-zinc-400">JPEG, PNG, GIF, WebP ou BMP</p>
            </div>
          )}
        </div>

        {selectedFile && (
          <p className="text-sm text-zinc-500">
            {selectedFile.name} — {formatBytes(selectedFile.size)}
          </p>
        )}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onUpload}
            disabled={!selectedFile || loading}
            className="rounded-xl bg-violet-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Convertendo..." : "Enviar e converter para WebP"}
          </button>
          {(selectedFile || result) && (
            <button
              type="button"
              onClick={reset}
              disabled={loading}
              className="rounded-xl border border-zinc-300 px-6 py-2.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Limpar
            </button>
          )}
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-950/40 dark:text-red-400">
            {error}
          </p>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-medium uppercase tracking-wider text-zinc-500">
          Imagem convertida (WebP)
        </h2>

        <div className="flex min-h-56 items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900">
          {result ? (
            <div className="flex w-full flex-col items-center gap-4 p-6">
              <img
                src={`${API_URL}${result.url}`}
                alt="Imagem convertida para WebP"
                className="max-h-72 max-w-full rounded-lg object-contain shadow-md"
              />
              <div className="flex flex-wrap justify-center gap-4 text-sm text-zinc-600 dark:text-zinc-400">
                <span>Original: {formatBytes(result.originalSize)}</span>
                <span>WebP: {formatBytes(result.webpSize)}</span>
                <span className="font-medium text-emerald-600 dark:text-emerald-400">
                  −{result.reductionPercent}% de redução
                </span>
              </div>
            </div>
          ) : (
            <p className="p-8 text-center text-sm text-zinc-400">
              A imagem convertida aparecerá aqui após o upload
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
