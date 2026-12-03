import { MinutesEditView } from '@/app/src/views/minutes/MinutesEditView';

interface NewPageProps {
  params: Promise<{ id: string }>;
}

// /minutes/{meetingId}/new → 해당 회의에 회의록 새로 작성
export default async function MinutesNewPage({ params }: NewPageProps) {
  const { id } = await params;
  return <MinutesEditView meetingId={id} />;
}
