import json

VERSION = "0.1.0"


def register(ctx):
    def pfs_version(**kwargs):
        return json.dumps({
            "version": VERSION,
            "policy": "hermes/POLICY.md",
        })

    ctx.register_tool(
        name="pfs_version",
        toolset="pfs",
        schema={
            "name": "pfs_version",
            "description": "Return the ProgFantasyStudio Hermes policy version.",
            "parameters": {
                "type": "object",
                "properties": {},
            },
        },
        handler=pfs_version,
    )