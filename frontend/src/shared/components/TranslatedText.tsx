import { t, usePreferences } from "../../app/preferences";

// Ant Design keeps validation messages until the next edit. Subscribe the
// message itself so changing language never requires revalidating the form.
export function TranslatedText({ text }: { text: string }) {
  usePreferences();
  return <>{t(text)}</>;
}
