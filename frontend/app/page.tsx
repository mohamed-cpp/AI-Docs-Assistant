import UploadForm from "@/components/UploadForm";
import DocsList from "@/components/DocsList";
import Chat from "@/components/Chat";

export default function Home() {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1.8fr)]">
      <div className="flex flex-col gap-4">
        <UploadForm />
        <DocsList />
      </div>
      <div className="min-h-[420px]">
        <Chat />
      </div>
    </div>
  );
}
