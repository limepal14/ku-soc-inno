# Guidelines

Conventions backed by **≥2** real, verbatim code examples. Anything with fewer is omitted below.

## Use utility classes to define responsive layouts, including grid structure and breakpoint-specific columns.

- `app/components/AttachmentsFormComponent.vue`:

  ```
  class="grid grid-cols-2 2xl:grid-cols-3"
  ```

- `app/components/CaseBrowser.vue`:

  ```
  class="w-full relative grid grid-cols-1 gap-2 lg:grid-cols-[1fr_260px_280px_100px]"
  ```

## Make interactive controls visibly interactive with pointer and hover styling.

- `app/components/BarrierItem.vue`:

  ```
  class="rounded-full bg-transparent border border-indigo-500 text-indigo-500 hover:bg-indigo-200 active:bg-indigo-300 cursor-pointer"
  ```

- `app/components/CaseCategorySelector.vue`:

  ```
  class="p-0 text-gray-400 transition-all hover:text-gray-600 cursor-pointer"
  ```

- `app/components/CaseSearchResultCard.vue`:

  ```
  class="cursor-pointer"
  ```

- `app/components/CaseTags.vue`:

  ```
  class="cursor-pointer transition-all hover:bg-sky-200"
  ```

## Declare component props through Vue prop declarations and make their expected types explicit.

- `app/components/AttachmentsFormComponent.vue`:

  ```
  type: Number,
  ```

- `app/components/CaseDetails.vue`:

  ```
  const props = defineProps({
  ```

- `app/components/CaseSearchResultCard.vue`:

  ```
  type: Object as PropType<CaseSerialized>,
  ```

## Use typed event declarations for component-emitted events.

- `app/components/ClearInputButton.vue`:

  ```
  const emit = defineEmits<{
  ```

- `app/components/CreateAccountModal.vue`:

  ```
  const emit = defineEmits<{ close: [boolean] }>();
  ```

## Mark password-entry fields with the password input type.

- `app/components/ChangePasswordForm.vue`:

  ```
  type="password"
  ```

- `app/components/CreateAccountForm.vue`:

  ```
  type="password"
  ```
