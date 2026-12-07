import { redirect } from 'next/navigation';
import { readDb } from '@/lib/db';
import { getCurrentUser, ROLE_HOME } from '@/lib/session';
import { buildWorkspaceData } from '@/lib/workspace';
import AdminWorkspace from '@/components/AdminWorkspace';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/');
  if (user.role !== 'admin') redirect(ROLE_HOME[user.role] || '/');

  const db = await readDb();
  const initialData = buildWorkspaceData(db, user);

  return <AdminWorkspace initialData={initialData} />;
}
