# Developer API and the Postman collection

Scriwo's developer API lets a company's own software send WhatsApp messages (to people and to groups), send files, read chats and manage
contacts. **Developers, Postman & examples** holds a Postman collection of every call, with the steps to use it and the same calls as curl.

## Where it is

| What | Address | Notes |
|---|---|---|
| Collection (Postman v2.1) | `GET /api/public/developer/postman-collection.json` | Import by link in Postman (Import, Link). `?download=1` makes a browser save it. |
| Environment (optional) | `GET /api/public/developer/postman-environment.json` | Only `baseUrl`, `apiKey` (secret) and `phone`. |

Both are public and hold nothing secret: the key is a variable the developer pastes into Postman.

## What is in the collection

1. **Start here**: list the company's WhatsApp numbers (saves the first connected one as `sessionName`), check one, health.
2. **Send a message to a person**: open the chat with a number (`POST /api/conversations`), send the text (`POST /api/conversations/:id/messages`), quote a message, open a chat with a saved contact.
3. **Send a message to a group**: find the group chats (`GET /api/conversations?filter=groups`), send into one, create a group (`POST /api/conversations/group`).
4. **Send a picture, video, audio or document**: prepare (`POST /api/attachments/prepare`), upload to the address it returns, send (`POST /api/attachments/:id/send`).
5. **Read chats and messages**: list, get, messages, search, mark read, delete a message.
6. **Contacts**: list, look up a number, get, create, update, delete.
7. **Labels**: list, create, put labels on contacts.

## Things a developer must know (also in the collection's own description)

- Keys are made in **Developers, API keys** (Business plan). A key carries one or more scopes: `inbox` (chats, messages, groups, files),
  `contacts` (contacts and labels), `sessions` (the numbers, read only). A request with the wrong scope answers `403`. The key form lets
  several scopes be ticked; chats and numbers are ticked to start, which is what a first message needs.
- **Every send needs an `idempotencyKey`** (up to 128 characters). The same key again never sends twice, so a retry is safe.
- Sending to a person is two calls (open the chat, then send). A group is a chat found in the list of groups.
- At most 60 messages a minute per company.

## How it stays true

`src/services/developerApi.js` is the one list both files are built from. `tests/developer-postman.test.js` sends **every** request in it to the
real server with a key of the scope it names (it must reach a real endpoint) and with a key of another scope (it must be refused), and runs the
examples end to end: list numbers, open a chat, send, send again with the same key, a group, contacts and labels. A path or scope that drifts, or
a send without an idempotency key, fails a test.

An active Postman environment overrides the collection's variables, so the environment file holds only what the developer supplies; the values
the requests save while they run (number, chat, group, message, contact, label) live in the collection, and a test checks the two never overlap.

The collection was also run in Postman's own runner (Newman) against the live API: numbers, open a chat, send, quote, find groups, read chats.
