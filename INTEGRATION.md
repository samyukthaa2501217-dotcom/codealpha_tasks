# NetSentinel IDS Engine Integration

NetSentinel currently runs in DEMO / SIMULATION mode. It does not capture packets and it does not install, start, or connect to Snort or Suricata.

## Architecture

```text
Network Traffic
      |
      v
IDS Engine (Snort / Suricata)
      |
      v
Detection Rules
      |
      v
Alert Events (JSON)
      |
      v
NetSentinel Dashboard
      |
      v
Response Action
```

1. A deployment captures network traffic using an approved sensor or interface.
2. Snort or Suricata evaluates that traffic against its configured detection rules.
3. The engine emits alert events, for example as JSON or an EVE JSON stream.
4. An integration service reads those events and calls `window.NetSentinel.ingestIdsEvents(events)` in the dashboard, or maps the same function into a future backend/API adapter.
5. NetSentinel normalizes the engine event fields for its alert table and threat details modal.
6. Response actions remain explicit dashboard actions. Blocking an IP in this demo only changes dashboard state; a production deployment must connect that action to an authenticated firewall or orchestration service.

## Event contract

See [ids-events.json](ids-events.json) for sample data. The expected fields are:

- `timestamp`: ISO 8601 event time
- `src_ip`, `dest_ip`: source and destination addresses
- `src_port`, `dest_port`: source and destination ports, when applicable
- `protocol`: transport or network protocol
- `signature`: IDS rule or signature text
- `severity`: numeric priority, where `1` is most severe and `4` is least severe
- `action`: engine disposition such as `alert` or `blocked`

The adapter also accepts a string severity (`Critical`, `High`, `Medium`, or `Low`) and maps common engine actions to dashboard statuses. The sample file is reference data only; it is not loaded automatically, so opening `index.html` continues to work offline.

## Future integration boundary

```js
fetch('/api/ids-events')
  .then((response) => response.json())
  .then((events) => window.NetSentinel.ingestIdsEvents(events));
```

A real deployment should put this fetch behind a backend or event gateway. Do not expose engine credentials, firewall credentials, or unrestricted response controls in a static browser-only application.
