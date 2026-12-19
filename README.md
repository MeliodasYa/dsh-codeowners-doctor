# dsh-codeowners-doctor

Zero-token GitHub CODEOWNERS governance auditor: flags catch-all '*' rules placed after specific rules overriding security owners, missing owners for .github/workflows or auth/migrations paths, malformed owner handles missing '@', single-person bus-factor bottlenecks, and duplicate conflicting patterns.

Built for **DeepSeek Harness (`dsh`)**: zero npm dependencies, zero LLM tokens, owner-only API routes.

## Agent tools

- `codeowners_doctor_scan`: Scan CODEOWNERS files for overriding trailing '*', unowned workflows/auth paths, invalid owner tokens, single-person bus factor, and duplicate conflicting rules.
- `codeowners_doctor_generate_file`: Generate zero-dep layered GitHub CODEOWNERS template from 'defaultTeam=@org/core secTeam=@org/security infraTeam=@org/platform'.

## Develop

```bash
npm run check
```

## License

MIT
