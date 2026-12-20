# ecosystem-workflows
Workflows reutilizables (`workflow_call`): `docker-build`, `test`, `issue-guard`, `ai-task`.
Uso desde un proyecto: `uses: <owner>/ecosystem-workflows/.github/workflows/test.yml@main`.
Nota: `ai-task` llama a `./.github/workflows/issue-guard.yml`; en un repo llamador esa ruta debe resolverse como `<owner>/ecosystem-workflows/...@main` (ajustar al publicar).
