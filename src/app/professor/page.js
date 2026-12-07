import { redirect } from 'next/navigation';
import { readDb } from '@/lib/db';
import { getCurrentUser, ROLE_HOME } from '@/lib/session';
import { buildWorkspaceData } from '@/lib/workspace';
import ProfessorWorkspace from '@/components/ProfessorWorkspace';

export const dynamic = 'force-dynamic';

export default async function ProfessorPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/');
  if (user.role !== 'professor') redirect(ROLE_HOME[user.role] || '/');

  const db = await readDb();
  const initialData = buildWorkspaceData(db, user);

  return <ProfessorWorkspace initialData={initialData} />;
}
