import { useFonts, Fraunces_500Medium, Fraunces_400Regular_Italic } from '@expo-google-fonts/fraunces';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';

/** Loads the app's two typefaces. Returns true once they're ready (or failed, so the app never hangs). */
export function useAppFonts(): boolean {
  const [loaded, error] = useFonts({ Fraunces_500Medium, Fraunces_400Regular_Italic, Inter_400Regular, Inter_500Medium, Inter_600SemiBold });
  return loaded || !!error;
}
