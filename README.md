# Upload Image WebP

Projeto full-stack para upload de imagens com conversão automática para **WebP**.

- **Frontend:** Next.js (React + TypeScript + Tailwind)
- **Backend:** PHP 8.1+ com Slim Framework + GD

## Estrutura

```
upload-image-webp/
├── frontend/     # Next.js — tela de upload e preview
└── backend/      # API Slim — upload e conversão WebP
```

## Pré-requisitos

- Node.js 20+
- PHP 8.1+ com extensão **GD** habilitada (`php -m | grep gd`)
- Composer

## Backend (API PHP)

```bash
cd backend
composer install
composer start
```

A API sobe em `http://127.0.0.1:8080`.

### Endpoints

| Método | Rota           | Descrição                          |
|--------|----------------|------------------------------------|
| GET    | `/health`      | Health check                       |
| POST   | `/api/upload`  | Upload de imagem (campo `image`)   |

**Resposta de sucesso (`POST /api/upload`):**

```json
{
  "success": true,
  "data": {
    "filename": "foto-abc123.webp",
    "url": "/uploads/foto-abc123.webp",
    "originalSize": 245000,
    "webpSize": 89000,
    "reductionPercent": 63.7
  }
}
```

As imagens convertidas ficam em `backend/public/uploads/`.

## Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
```

Acesse `http://localhost:3000`.

Configure a URL da API em `frontend/.env.local`:

```
NEXT_PUBLIC_API_URL=http://127.0.0.1:8080
```

## Fluxo

1. Usuário seleciona ou arrasta uma imagem no frontend
2. Preview local é exibido imediatamente
3. Ao clicar em "Enviar", a imagem vai para `POST /api/upload`
4. O PHP converte para WebP via GD e salva em `public/uploads/`
5. A imagem convertida é exibida na área de retorno abaixo

## Formatos suportados

JPEG, PNG, GIF, WebP e BMP.
