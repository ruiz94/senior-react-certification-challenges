# Challenge 3.2: HOC Pitfalls – Lost Refs, Stripped Statics & DisplayName

## Scenario
You are auditing an enterprise credential vault. An essential input component `<RawCredentialInput>` was wrapped using a Higher-Order Component (HOC) `withSecurityAudit`.

Two critical defects were discovered in production:
1. **Lost Ref:** When an authorized user attempts to auto-focus the secret key input, the application crashes or throws `inputRef.current is null`. The HOC wrapper swallowed the ref.
2. **Lost Statics:** `RawCredentialInput` exposes static security definitions (`supportedCiphers` and `formatCipher`). Because the HOC returns a new wrapper function without copying static members, `AuditedCredentialInput.supportedCiphers` evaluates to `undefined`, breaking metadata rendering.
3. **Anonymous in DevTools:** React DevTools displays `Anonymous` instead of `withSecurityAudit(RawCredentialInput)`.

## Objectives & Acceptance Criteria
1. **Ref Forwarding:** Wrap the inner component using `React.forwardRef` to ensure the parent ref attaches directly to the inner input element.
2. **Static Hoisting:** Copy non-React static properties and methods from `WrappedComponent` onto the returned HOC wrapper function.
3. **DevTools DisplayName:** Synthesize and assign a meaningful `displayName` following the convention `withSecurityAudit(${name})`.
4. **Verification:**
   - Supported Ciphers render as badges.
   - Clicking "⚡ Auto-Focus & Authorize" successfully focuses and selects the input element via the forwarded ref.

## Files
- `Problem.tsx`: The broken HOC implementation. Edit this file to solve the challenge.
- `Solution.tsx`: Reference implementation with `forwardRef`, static hoisting, and `displayName`.
