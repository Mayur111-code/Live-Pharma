import PageEditor from "@/components/admin/PageEditorClient";

export default async function EditPageRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PageEditor id={Number(id)} />;
}
