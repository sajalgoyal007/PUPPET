import LandingPage from '@/components/LandingPage';
import { PracticeShow } from '@/components/kathputli/PracticeShow';

// Only the server checks the certificate. Never pass credentials as props.
export const dynamic = 'force-dynamic';
export default function Home() {
  const voice = process.env.NEXT_PUBLIC_AGORA_APP_ID?.trim() &&
    process.env.NEXT_AGORA_APP_CERTIFICATE?.trim();
  return voice ? <LandingPage /> : <PracticeShow />;
}
