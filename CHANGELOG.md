# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/), and this project adheres to [Semantic Versioning](https://semver.org/).

## [0.1.0] - 2026-03-10

### Added

- GenUI component system — AI dynamically renders UI components (DataList, DetailPanel, Graph, WeatherCard, TripCard, etc.)
- Declarative REST API service integration via `services.yaml`
- Multi-intent parallel processing — single message can trigger multiple sub-tasks
- Emotional memory system — time-aware context, behavioral signals, user memory extraction
- Narrative flow — story-driven information delivery with mood and rhythm
- AG-UI protocol compatibility — standard SSE event stream, works with CopilotKit and `@ag-ui/client`
- Streaming SSE responses with interrupt and retry support
- Mobile-ready with Capacitor iOS packaging
- Docker support (Dockerfile + docker-compose)
- CI pipeline for frontend (lint, typecheck, test, build) and backend (pytest)
- i18n support (Chinese / English)
