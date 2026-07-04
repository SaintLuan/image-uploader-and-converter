<?php

declare(strict_types=1);

namespace App\Routes;

use App\Services\ImageService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\App;

class UploadRoutes
{
    public static function register(App $app): void
    {
        $uploadDir = __DIR__ . '/../../public/uploads';

        $app->get('/health', function (Request $request, Response $response) {
            $payload = json_encode(['status' => 'ok', 'message' => 'API funcionando']);
            $response->getBody()->write($payload ?: '{}');

            return $response->withHeader('Content-Type', 'application/json');
        });

        $app->post('/api/upload', function (Request $request, Response $response) use ($uploadDir) {
            $uploadedFiles = $request->getUploadedFiles();

            if (!isset($uploadedFiles['image'])) {
                $payload = json_encode(['success' => false, 'error' => 'Nenhuma imagem enviada. Use o campo "image".']);
                $response->getBody()->write($payload ?: '{}');

                return $response
                    ->withStatus(400)
                    ->withHeader('Content-Type', 'application/json');
            }

            $file = $uploadedFiles['image'];

            if ($file->getError() !== UPLOAD_ERR_OK) {
                $payload = json_encode(['success' => false, 'error' => 'Erro no upload do arquivo.']);
                $response->getBody()->write($payload ?: '{}');

                return $response
                    ->withStatus(400)
                    ->withHeader('Content-Type', 'application/json');
            }

            try {
                $tmpPath = sys_get_temp_dir() . DIRECTORY_SEPARATOR . uniqid('upload_', true);
                $file->moveTo($tmpPath);

                $imageService = new ImageService($uploadDir);
                $result = $imageService->convertToWebp(
                    $tmpPath,
                    $file->getClientFilename() ?? 'image',
                    $file->getClientMediaType() ?? 'application/octet-stream'
                );

                @unlink($tmpPath);

                $reduction = $result['originalSize'] > 0
                    ? round((1 - $result['webpSize'] / $result['originalSize']) * 100, 1)
                    : 0;

                $payload = json_encode([
                    'success' => true,
                    'data' => [
                        'filename' => $result['filename'],
                        'url' => $result['url'],
                        'originalSize' => $result['originalSize'],
                        'webpSize' => $result['webpSize'],
                        'reductionPercent' => $reduction,
                    ],
                ]);

                $response->getBody()->write($payload ?: '{}');

                return $response->withHeader('Content-Type', 'application/json');
            } catch (\Throwable $e) {
                $payload = json_encode(['success' => false, 'error' => $e->getMessage()]);
                $response->getBody()->write($payload ?: '{}');

                return $response
                    ->withStatus(422)
                    ->withHeader('Content-Type', 'application/json');
            }
        });
    }
}
