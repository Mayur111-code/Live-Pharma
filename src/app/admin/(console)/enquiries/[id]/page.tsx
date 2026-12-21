import CaseWorkspace from "@/components/admin/CaseWorkspace";

export default async function EnquiryWorkspacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CaseWorkspace kind="enquiry" id={Number(id)} />;
}
