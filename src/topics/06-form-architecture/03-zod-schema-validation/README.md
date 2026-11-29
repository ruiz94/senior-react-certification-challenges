# Challenge 6.3: Schema Validation with Zod & Safe Parsing

## Scenario
You are building an enterprise KYC (Know Your Customer) onboarding form.
Currently, submitting invalid data triggers an unhandled `ZodError` exception that crashes the UI.

### Why this happens
1. `KycSchema.parse(...)` **throws** an exception when validation fails, rather than returning structured error feedback.
2. In React applications, throwing unhandled errors inside event handlers results in component crashes.
3. Calling modifier methods like `schema.optional()` returns a new instance and does not mutate the schema in place.

## Objectives & Acceptance Criteria
1. **Safe Parsing:** Use `KycSchema.safeParse(rawData)` to validate form submissions without throwing exceptions.
2. **Type Inference:** Export the static TypeScript type using `z.infer<typeof KycSchema>`.
3. **Field-Level Error Mapping:** Use `result.error.flatten().fieldErrors` to render targeted error messages under the corresponding invalid input fields.
4. **Verification:**
   - Submitting invalid inputs renders red warning messages under the specific fields without throwing runtime exceptions.
   - Submitting valid inputs displays the KYC verification success badge.

## Files
- `Problem.tsx`: The form with crashing `.parse()` calls. Edit this file.
- `Solution.tsx`: Reference implementation using `safeParse()` and `z.infer`.
