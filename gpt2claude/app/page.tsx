import { WizardContainer } from "@/components/wizard/wizard-container";

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="mb-2 text-3xl font-bold tracking-tight">GPT2Claude</h1>
        <p className="mb-8 text-muted-foreground">
          ChatGPT 대화, 메모리, Custom Instructions를 Claude로 마이그레이션
        </p>
        <WizardContainer />
      </div>
    </main>
  );
}
