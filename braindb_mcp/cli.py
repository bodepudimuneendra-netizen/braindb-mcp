"""
BrainDB FastMCP CLI Scaffolder (Python)
Usage:
    braindb-mcp init [target-dir] [--api-key KEY] [--url URL] [--force]
    braindb-init init [target-dir] [--api-key KEY] [--url URL] [--force]
    python -m braindb_mcp.cli init [target-dir]
"""

from __future__ import annotations

import argparse
import importlib.resources
import json
import sys
from pathlib import Path

VERSION = "1.0.0"
DEFAULT_SSE_URL = "https://mcp.braindb.tech/mcp/sse"


def _read_asset(filename: str, fallback: str = "") -> str:
    """Read bundled asset using importlib.resources with monorepo fallback."""
    try:
        assets_dir = importlib.resources.files("braindb_mcp").joinpath("assets")
        candidate = assets_dir.joinpath(filename)
        if candidate.is_file():
            return candidate.read_text(encoding="utf-8")
    except Exception:
        pass

    pkg_dir = Path(__file__).resolve().parent
    for base in (pkg_dir / "assets", pkg_dir.parent):
        path = base / filename
        if path.is_file():
            return path.read_text(encoding="utf-8")
    return fallback


def write_file_safe(file_path: Path, content: str, force: bool = False) -> bool:
    file_path.parent.mkdir(parents=True, exist_ok=True)
    if file_path.exists() and not force:
        try:
            rel = file_path.relative_to(Path.cwd())
        except ValueError:
            rel = file_path
        print(f"  [SKIP] {rel} already exists (use --force to overwrite)")
        return False

    file_path.write_text(content, encoding="utf-8")
    try:
        rel = file_path.relative_to(Path.cwd())
    except ValueError:
        rel = file_path
    print(f"  [CREATED] {rel}")
    return True


def run_init(
    target_dir: Path,
    api_key: str,
    sse_url: str,
    force: bool = False,
    client: str = "all",
) -> None:
    client_norm = client.strip().lower().replace("_", "-")
    if client_norm in ("claude", "claude-desktop", "claudedesktop", "claude-code"):
        client_norm = "claude"
    elif client_norm in ("cursor", "cursor-ide"):
        client_norm = "cursor"
    elif client_norm in ("antigravity", "gemini"):
        client_norm = "antigravity"
    elif client_norm in ("vscode", "code", "copilot", "cline"):
        client_norm = "vscode"
    elif client_norm in ("windsurf", "codeium"):
        client_norm = "windsurf"
    elif client_norm != "all":
        raise SystemExit(
            f"Error: Unknown client '{client}'. Valid options: antigravity, cursor, claude, vscode, windsurf, all."
        )

    print("\n" + "=" * 64)
    print("       BRAINDB FASTMCP UNIVERSAL RULE & MCP SCAFFOLDER")
    print("=" * 64)
    print(f"Target Workspace: {target_dir.resolve()}")
    print(f"Target Client:    {client_norm.upper()}\n")

    target_dir.mkdir(parents=True, exist_ok=True)

    rules_content = _read_asset("rules.md", "# BrainDB Rules\n\nConnect via FastMCP.")
    agents_content = _read_asset("AGENTS.md", rules_content)
    skill_content = _read_asset("SKILL.md", "")
    tools_api_content = _read_asset("mcp_tools_api.md", "")

    formatted_key = api_key if api_key.startswith("bdb_") else f"bdb_live_{api_key}"

    standard_mcp_str = json.dumps({
        "mcpServers": {
            "braindb": {
                "url": sse_url,
                "headers": {
                    "Authorization": f"Bearer {formatted_key}"
                }
            }
        }
    }, indent=2)

    vscode_mcp_str = json.dumps({
        "servers": {
            "braindb": {
                "type": "sse",
                "url": sse_url,
                "headers": {
                    "Authorization": f"Bearer {formatted_key}"
                }
            }
        }
    }, indent=2)

    windsurf_mcp_str = json.dumps({
        "mcpServers": {
            "braindb": {
                "serverUrl": sse_url,
                "headers": {
                    "Authorization": f"Bearer {formatted_key}"
                }
            }
        }
    }, indent=2)

    # 1. Universal AGENTS.md (Single Source of Truth)
    print("1. Installing Universal Rule Directives (AGENTS.md):")
    write_file_safe(target_dir / "AGENTS.md", agents_content, force)

    # 2. VS Code GitHub Copilot & .vscode/mcp.json
    if client_norm in ("vscode", "all"):
        print("\n2. Installing VS Code (GitHub Copilot) Instructions & MCP Config:")
        copilot_content = f"# GitHub Copilot Always-Active Directives for BrainDB\n\n{rules_content}"
        write_file_safe(target_dir / ".github" / "copilot-instructions.md", copilot_content, force)
        write_file_safe(target_dir / ".vscode" / "mcp.json", vscode_mcp_str, force)

    # 3. Cursor IDE (.cursor/rules/braindb.mdc & .cursor/mcp.json)
    if client_norm in ("cursor", "all"):
        print("\n3. Installing Cursor IDE Rules (.mdc) & MCP Gateway:")
        cursor_mdc = (
            "---\n"
            "description: \"BrainDB Cognitive Working Memory & GraphRAG Gateway Directives\"\n"
            "alwaysApply: true\n"
            "---\n\n"
            f"{rules_content}"
        )
        write_file_safe(target_dir / ".cursor" / "rules" / "braindb.mdc", cursor_mdc, force)
        write_file_safe(target_dir / ".cursor" / "mcp.json", standard_mcp_str, force)

    # 4. Claude Code & Claude Desktop
    if client_norm in ("claude", "all"):
        print("\n4. Installing Claude Code & Claude Desktop Rules:")
        write_file_safe(target_dir / "CLAUDE.md", rules_content, force)
        write_file_safe(target_dir / ".claude" / "rules" / "braindb.md", rules_content, force)

    # 5. Google Antigravity
    if client_norm in ("antigravity", "all"):
        print("\n5. Installing Google Antigravity Rules & Skills:")
        agy_rule = (
            "---\n"
            "trigger: always_on\n"
            "description: \"BrainDB Cognitive Memory Harness & Anti-Amnesia Protocol\"\n"
            "---\n\n"
            f"{rules_content}"
        )
        write_file_safe(target_dir / ".agents" / "rules" / "braindb.md", agy_rule, force)
        if skill_content:
            write_file_safe(target_dir / ".agents" / "skills" / "braindb-memory" / "SKILL.md", skill_content, force)
        if tools_api_content:
            write_file_safe(
                target_dir / ".agents" / "skills" / "braindb-memory" / "references" / "mcp_tools_api.md",
                tools_api_content,
                force,
            )

    # 6. Windsurf
    if client_norm in ("windsurf", "all"):
        print("\n6. Installing Windsurf Rules & MCP Config:")
        windsurf_rule = (
            "---\n"
            "trigger: always_on\n"
            "description: \"BrainDB Cognitive Working Memory Directives\"\n"
            "---\n\n"
            f"{rules_content}"
        )
        write_file_safe(target_dir / ".windsurf" / "rules" / "braindb.md", windsurf_rule, force)
        write_file_safe(target_dir / ".windsurf" / "mcp_config.json", windsurf_mcp_str, force)

    # 7. Standard Workspace .mcp.json
    print("\n7. Installing Standard Workspace .mcp.json:")
    write_file_safe(target_dir / ".mcp.json", standard_mcp_str, force)

    print("\n" + "=" * 64)
    print(f"✓ BrainDB rules & MCP configured for [{client_norm.upper()}]!")
    if client_norm in ("claude", "all"):
        print(
            f"  Claude Desktop bridge: npx -y mcp-remote {sse_url} "
            f"--header \"Authorization: Bearer {formatted_key}\""
        )
    print("=" * 64 + "\n")


def main(argv: list[str] | None = None) -> None:
    raw_args = list(sys.argv[1:] if argv is None else argv)
    if raw_args and raw_args[0] == "init":
        raw_args = raw_args[1:]

    parser = argparse.ArgumentParser(
        prog="braindb-mcp",
        description="BrainDB FastMCP Setup & Scaffolding Tool"
    )
    parser.add_argument(
        "target",
        nargs="?",
        default=".",
        help="Target workspace directory (default: current directory)"
    )
    parser.add_argument(
        "--client", "-c",
        default="all",
        help="Target client IDE: antigravity, cursor, claude, vscode, windsurf, or all"
    )
    parser.add_argument(
        "--interactive", "-I",
        action="store_true",
        help="Interactive client selection prompt"
    )
    parser.add_argument(
        "--api-key",
        default="YOUR_API_KEY",
        help="BrainDB API key (e.g. bdb_live_...)"
    )
    parser.add_argument(
        "--url",
        default=DEFAULT_SSE_URL,
        help="FastMCP gateway SSE URL"
    )
    parser.add_argument(
        "--force", "-f",
        action="store_true",
        help="Overwrite existing files"
    )
    parser.add_argument(
        "--version", "-v",
        action="version",
        version=f"braindb-mcp v{VERSION}"
    )

    args = parser.parse_args(raw_args)
    target_path = Path(args.target).resolve()
    chosen_client = args.client

    if args.interactive or (not raw_args and sys.stdin.isatty()):
        print("\n" + "=" * 64)
        print("       BRAINDB UNIVERSAL IDE SCAFFOLDER WIZARD")
        print("=" * 64)
        print("Select your AI Development Environment:")
        print("  [1] Google Antigravity        (MCP + .agents/rules + skills + AGENTS.md)")
        print("  [2] Cursor IDE                (MCP + .cursor/rules/*.mdc + AGENTS.md)")
        print("  [3] Claude Desktop & Code     (MCP + CLAUDE.md + .claude/rules + AGENTS.md)")
        print("  [4] VS Code (Copilot/Cline)   (MCP + .github/copilot-instructions.md + AGENTS.md)")
        print("  [5] Windsurf                  (MCP + .windsurf/rules + AGENTS.md)")
        print("  [6] All AI IDEs (Universal)   (Scaffold all MCP configs + all IDE rules + skills)")
        choice = input("\nEnter choice [1-6] (default: 6): ").strip()
        client_map = {
            "1": "antigravity",
            "2": "cursor",
            "3": "claude",
            "4": "vscode",
            "5": "windsurf",
            "6": "all",
            "": "all",
        }
        chosen_client = client_map.get(choice, "all")

    run_init(target_path, args.api_key, args.url, args.force, client=chosen_client)


if __name__ == "__main__":
    main()
