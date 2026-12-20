# DSLLM (`oqlos/dsllm`)

Restricted NL → DSL deployment specifications, SVGDoc Studio, and PHP/Sorust server runtime (v34.0.0 / installer v35).

## Repository Layout

- `core/dsllm/` — Python core (`Engine`, `Profile`, `mount`, `default_profile`, `schema_for`, deterministic Polish NL → DSL engine).
- `interaction/` — SVGDoc interactive assets (`svgdoc16/`, `svgdoc18/`, `svgdoc33/`) and Playwright tests (`tests34/`).
- `plesk/` — PHP 8.4 multi-portal server (`src/`, `public/`, `bin/`, `releases/`, `sorust/`, `tests/`).
- `plesk-installer/` — Unprivileged manifest-pinned release installer (`install.php`, `Installer.php`, `admin/roots.php`, `sorust/`).
- `qa-linux/` — QEMU Linux VM verification harness (`run.sh`, `verify.php`, `http-cycle.php`).

## Quickstart

### Python core

```bash
PYTHONPATH=core python3 -c "import dsllm; print(dsllm.__all__)"
```

> **Note on PyPI naming:** The bare PyPI package name `dsllm` is occupied by an unrelated project (`frenkd/dsllm`). This package uses `name = "oqlos-dsllm"` in `pyproject.toml`.

### PHP server verification

```bash
bash plesk/tests/check34.sh
```

## Documentation & Error Catalog

- [Documentation Index](docs/README.md)
- [Error Catalog](errors/README.md)
- [Agent Standards](AGENTS.md)
