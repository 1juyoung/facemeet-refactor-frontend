import { MinutesEditView } from '@/app/src/views/minutes/MinutesEditView';

interface EditPageProps {
  params: Promise<{ id: string }>;
}

export default async function MinutesEditPage({ params }: EditPageProps) {
  const { id } = await params;
  // /minutes/{noteId}/edit → 회의록 수정
  return <MinutesEditView noteId={id} />;
}
