<?php

declare(strict_types=1);

namespace App\Services;

use RuntimeException;

class ImageService
{
    private const ALLOWED_MIME_TYPES = [
        'image/jpeg' => IMAGETYPE_JPEG,
        'image/png' => IMAGETYPE_PNG,
        'image/gif' => IMAGETYPE_GIF,
        'image/webp' => IMAGETYPE_WEBP,
        'image/bmp' => IMAGETYPE_BMP,
    ];

    public function __construct(
        private readonly string $uploadDir,
        private readonly int $quality = 80
    ) {
        if (!is_dir($this->uploadDir) && !mkdir($this->uploadDir, 0755, true)) {
            throw new RuntimeException('Não foi possível criar o diretório de uploads.');
        }
    }

    /**
     * @return array{filename: string, path: string, url: string, originalSize: int, webpSize: int}
     */
    public function convertToWebp(string $tmpPath, string $originalName, string $mimeType): array
    {
        if (!isset(self::ALLOWED_MIME_TYPES[$mimeType])) {
            throw new RuntimeException('Tipo de imagem não suportado. Use JPEG, PNG, GIF, WebP ou BMP.');
        }

        $imageInfo = getimagesize($tmpPath);
        if ($imageInfo === false) {
            throw new RuntimeException('Arquivo inválido ou corrompido.');
        }

        $image = $this->createImageFromFile($tmpPath, $imageInfo[2]);
        if ($image === false) {
            throw new RuntimeException('Não foi possível processar a imagem.');
        }

        $this->preserveTransparency($image, $imageInfo[2]);

        $filename = $this->generateFilename($originalName);
        $outputPath = $this->uploadDir . DIRECTORY_SEPARATOR . $filename;

        if (!imagewebp($image, $outputPath, $this->quality)) {
            imagedestroy($image);
            throw new RuntimeException('Falha ao converter a imagem para WebP.');
        }

        imagedestroy($image);

        $originalSize = filesize($tmpPath) ?: 0;
        $webpSize = filesize($outputPath) ?: 0;

        return [
            'filename' => $filename,
            'path' => $outputPath,
            'url' => '/uploads/' . $filename,
            'originalSize' => $originalSize,
            'webpSize' => $webpSize,
        ];
    }

    private function createImageFromFile(string $path, int $type): \GdImage|false
    {
        return match ($type) {
            IMAGETYPE_JPEG => imagecreatefromjpeg($path),
            IMAGETYPE_PNG => imagecreatefrompng($path),
            IMAGETYPE_GIF => imagecreatefromgif($path),
            IMAGETYPE_WEBP => imagecreatefromwebp($path),
            IMAGETYPE_BMP => imagecreatefrombmp($path),
            default => false,
        };
    }

    private function preserveTransparency(\GdImage $image, int $type): void
    {
        if ($type !== IMAGETYPE_PNG && $type !== IMAGETYPE_GIF) {
            return;
        }

        imagepalettetotruecolor($image);
        imagealphablending($image, false);
        imagesavealpha($image, true);
    }

    private function generateFilename(string $originalName): string
    {
        $basename = pathinfo($originalName, PATHINFO_FILENAME);
        $safeName = preg_replace('/[^a-zA-Z0-9_-]/', '-', $basename) ?: 'image';

        return $safeName . '-' . uniqid('', true) . '.webp';
    }
}
