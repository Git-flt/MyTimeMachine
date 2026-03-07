# MyTimeMachine Backend Minimal Contract (Wall/Chat)

> status: draft-v0 (for mock alignment)

## Goals
- Provide minimal API contract for replacing localStorage with backend services.
- Keep request/response fields aligned with existing front-end data model.

## Common
- Content-Type: `application/json; charset=utf-8`
- Time format: unix epoch milliseconds (`at`)
- Error format:

```json
{
  "error": {
    "code": "RATE_LIMITED",
    "message": "发言太快了，请稍后再试",
    "retryAfterMs": 3000
  }
}
```

## Memory Wall

### GET /api/wall
Response `200`
```json
{
  "items": [
    { "author": "GoldenFrame", "text": "...", "at": 1700000000000 }
  ]
}
```

### POST /api/wall
Request
```json
{
  "author": "昵称",
  "text": "回忆内容"
}
```

Response `201`
```json
{
  "item": { "author": "昵称", "text": "回忆内容", "at": 1700000000000 }
}
```

Validation
- `author`: required, string, trim length 1~20
- `text`: required, string, trim length 1~280
- sanitize `<` `>`

Rate Limit
- per client: 1 post / 8s
- over limit: `429` + `RATE_LIMITED`

## Flashback Chat

### GET /api/chat
Response `200`
```json
{
  "items": [
    { "name": "PaperBoy", "msg": "...", "at": 1700000000000 }
  ]
}
```

### POST /api/chat
Request
```json
{
  "name": "昵称",
  "msg": "消息内容"
}
```

Response `201`
```json
{
  "item": { "name": "昵称", "msg": "消息内容", "at": 1700000000000 }
}
```

Validation
- `name`: required, string, trim length 1~20
- `msg`: required, string, trim length 1~200
- sanitize `<` `>`

Rate Limit
- per client: 1 message / 8s
- over limit: `429` + `RATE_LIMITED`

## Frontend Data Source Switch
- `window.MTM_DATA_SOURCE = 'local' | 'mock-api' | 'mock-api-http'`
- default: `local`
- mock-api mode follows this contract in-memory for integration tests.

- `mock-api-http` mode consumes `/api/wall` and `/api/chat` from an HTTP server.
