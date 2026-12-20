# AGENTS.md — oqlos/dsllm

Follow the host contract in `/home/tom/github/AGENTS.md` and adopted standards in `.governance/manifest.json`.

- Do not alter files hashed in `plesk/SHA256SUMS.txt` without re-pinning `plesk/SHA256SUMS.txt` and `plesk-installer/Installer.php` in the same authorized ticket.
- Run PHP verification suite: `bash plesk/tests/check34.sh`
- Run Python smoke check: `PYTHONPATH=core python3 -c "import dsllm; print(dsllm.__all__)"`
- Verify governance: `wellman check`
