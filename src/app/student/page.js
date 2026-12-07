import { redirect } from 'next/navigation';
import { readDb } from '@/lib/db';
import { getCurrentUser, ROLE_HOME } from '@/lib/session';
import { buildWorkspaceData } from '@/lib/workspace';
import StudentWorkspace from '@/components/StudentWorkspace';

export const dynamic = 'force-dynamic';

export default async function StudentPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/');
  if (user.role !== 'student') redirect(ROLE_HOME[user.role] || '/');

  const db = await readDb();
  const initialData = buildWorkspaceData(db, user);

  return <StudentWorkspace initialData={initialData} />;
}
