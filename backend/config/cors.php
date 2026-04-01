<?php

return [
    'paths'                => ['api/*'],
    'allowed_methods'      => ['*'],
    'allowed_origins'      => [env('FRONTEND_URL', 'http://localhost:3000')],
    'allowed_origins_patterns' => ['/^https?:\/\/[a-z0-9-]+\.worknest\.app$/'],
    'allowed_headers'      => ['*'],
    'exposed_headers'      => [],
    'max_age'              => 0,
    'supports_credentials' => false,
];
