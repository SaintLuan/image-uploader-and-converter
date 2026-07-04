import ImageUploader from "@/components/ImageUploader";

export default function Home() {
  return (
    <div className="flex min-h-full flex-col items-center bg-zinc-100 px-4 py-12 dark:bg-zinc-950">
      <header className="mb-10 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Upload & WebP Converter
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Envie uma imagem e converta automaticamente para WebP via API PHP
        </p>
      </header>

      <ImageUploader />
    </div>
  );
}
