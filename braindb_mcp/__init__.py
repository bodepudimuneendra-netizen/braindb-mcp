"""
BrainDB FastMCP Package
SOTA Cognitive Memory & GraphRAG Gateway for Autonomous Agents & IDEs
"""

from __future__ import annotations

from pathlib import Path

__version__ = "1.0.0"

_BUNDLED_ASSETS = Path(__file__).resolve().parent / "assets"
_REPO_ROOT = Path(__file__).resolve().parent.parent
PACKAGE_ROOT = _BUNDLED_ASSETS if (_BUNDLED_ASSETS / "AGENTS.md").is_file() else _REPO_ROOT

PATHS = {
    "agents": PACKAGE_ROOT / "AGENTS.md",
    "rules": PACKAGE_ROOT / "rules.md",
    "skill": PACKAGE_ROOT / "SKILL.md",
    "instructions": PACKAGE_ROOT / "instructions.md",
    "tools_api": PACKAGE_ROOT / "mcp_tools_api.md",
    "templates": PACKAGE_ROOT / "templates",
}
