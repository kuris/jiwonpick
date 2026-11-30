import { notFound } from 'next/navigation'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { CbtRunner } from '@/components/CbtRunner'
import { CBT_EXAM_SETS, getCbtExamById } from '@/lib/cbt/questions'

export function generateStaticParams() {
  return CBT_EXAM_SETS.map((exam) => ({ id: exam.id }))
}

export default async function CbtExamPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const exam = getCbtExamById(id)
  if (!exam) notFound()

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8">
        <CbtRunner exam={exam} />
      </main>
      <Footer />
    </div>
  )
}
