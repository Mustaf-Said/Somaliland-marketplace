There are issues in the **Create Job Ad** and **Create Job Seeker Ad** forms that need to be fixed.

Project stack:
Next.js 15 (App Router), TypeScript, Tailwind, Supabase backend.

Both forms currently have two problems.

---

PROBLEM 1 — Console error from Toast component

When submitting the form this error appears:

Error:
Unknown event handler property `onOpenChange`. It will be ignored.

Stack trace shows:

components/ui/toast.tsx
components/ui/toaster.tsx
app/providers.tsx

The error points to this code:

<div
  ref={ref}
  className={cn(toastVariants({ variant }), className)}
  {...props}
/>

Tasks:

1. Find why `onOpenChange` is being passed to a `<div>`.
2. Remove or correctly handle the invalid prop.
3. Ensure the toast system works correctly with Next.js 15 and React 18/19.
4. The toast component should only pass valid DOM props to `<div>`.

---

PROBLEM 2 — Forms fail on submit

Both forms show validation or submission errors when clicking **Submit**.

Forms affected:

- Create Job Ad
- Create Job Seeker Ad

Tasks:

1. Fix the form submission logic.
2. Ensure proper validation.
3. Ensure the Supabase insert request works correctly.
4. Display success or error messages using the toast system.

---

PROBLEM 3 — Image upload not working

Photo upload does not work in either form.

Requirements:

- Photo upload should be optional.
- If a photo is selected, it should upload to **Supabase Storage**.
- After upload, store the public URL in `photo_url`.
- If no photo is selected, submission should still work.

Tasks:

1. Fix the file input handling.
2. Upload the file to Supabase Storage.
3. Generate a public URL.
4. Save the URL to the database.

---

EXPECTED RESULT

- Both forms submit successfully.
- Toast notifications work correctly.
- Optional photo upload works.
- No console errors appear.

Please debug the existing implementation and fix the issues rather than rewriting the entire system.
