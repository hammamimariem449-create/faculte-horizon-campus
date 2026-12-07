import { redirect } from 'next/navigation';
import LoginPortal from '@/components/LoginPortal';
import { getCurrentUser, ROLE_HOME } from '@/lib/session';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const user = await getCurrentUser();
  if (user && ROLE_HOME[user.role]) {
    redirect(ROLE_HOME[user.role]);
  }
  return <LoginPortal />;
}
