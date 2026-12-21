import CaseWorkspace from "@/components/admin/CaseWorkspace";

export default async function QuoteWorkspacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CaseWorkspace kind="quote" id={Number(id)} />;
}
