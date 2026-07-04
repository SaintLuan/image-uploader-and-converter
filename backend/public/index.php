<?php

declare(strict_types=1);

use App\Middleware\CorsMiddleware;
use App\Routes\UploadRoutes;
use Slim\Factory\AppFactory;

require __DIR__ . '/../vendor/autoload.php';

$app = AppFactory::create();

$app->addBodyParsingMiddleware();
$app->addRoutingMiddleware();
$app->add(new CorsMiddleware());
$app->addErrorMiddleware(true, true, true);

UploadRoutes::register($app);

$app->run();
