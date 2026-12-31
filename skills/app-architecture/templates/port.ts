// A call out of the process that a test can swap for a fake.
//
//   export const mailer = port<Mailer>(() => createResendMailer(settings.email));
//   mailer.get().send(message);
//
//   const restore = mailer.replace(fakeMailer);   // in a test; call restore() afterwards

export interface Port<T> {
  get(): T;
  replace(fake: T): () => void;
}

export function port<T>(create: () => T): Port<T> {
  let created: { value: T } | null = null;
  let fake: { value: T } | null = null;
  return {
    get() {
      if (fake) {
        return fake.value;
      }
      created ??= { value: create() };
      return created.value;
    },
    replace(value) {
      const previous = fake;
      fake = { value };
      return () => {
        fake = previous;
      };
    },
  };
}
