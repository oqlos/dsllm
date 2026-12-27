"""DSLLM · restricted deployment specifications.

The web server loads only when one of these names is used. A program that needs
only the decision modules does not need FastAPI.
"""

from importlib import import_module

_HOME = {"mount": "api", "schema_for": "api", "Engine": "engine", "Profile": "model", "default_profile": "catalog"}
__all__ = ["Engine", "Profile", "mount", "default_profile", "schema_for"]


def __getattr__(name):
    if name in _HOME:
        return getattr(import_module("." + _HOME[name], __name__), name)
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
