import { NextRequest, NextResponse } from 'next/server'
import {
  findCbtExamByCertName,
  type CbtExamSet,
  type CbtQuestion,
} from '@/lib/cbt/questions'
import { inferSeriesFromName } from '@/lib/eligibility/cert'
import { createServiceClient } from '@/lib/supabase/admin'

const generatedCbtCache = new Map<string, { createdAt: number; exam: CbtExamSet }>()
const CACHE_TTL_MS = 60 * 60 * 1000 // 1시간 메모리 캐시
const TARGET_QUESTION_COUNT = 10

function isValidQuestion(q: unknown): q is CbtQuestion {
  if (!q || typeof q !== 'object') return false
  const obj = q as Record<string, unknown>
  return (
    typeof obj.subject === 'string' &&
    typeof obj.question === 'string' &&
    Array.isArray(obj.choices) &&
    obj.choices.length === 4 &&
    obj.choices.every((c) => typeof c === 'string' && c.trim().length > 0) &&
    typeof obj.answerIndex === 'number' &&
    obj.answerIndex >= 0 &&
    obj.answerIndex <= 3 &&
    typeof obj.explanation === 'string'
  )
}

function buildExamSet(certName: string, cacheKey: string, questions: CbtQuestion[]): CbtExamSet {
  const series = inferSeriesFromName(certName)
  return {
    id: `bank_${cacheKey}`,
    certName,
    series: ['기술사', '기능장', '기사', '산업기사', '기능사'].includes(series)
      ? `국가기술자격 · ${series}`
      : series,
    timeLimitMinutes: 15,
    passScore: 60,
    searchQuery: certName,
    questions,
  }
}

function pickRandom<T>(arr: T[], count: number): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy.slice(0, count)
}

function hasSupabaseAdmin(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SECRET_KEY
  )
}

async function fetchBankQuestions(certKey: string): Promise<CbtQuestion[]> {
  if (!hasSupabaseAdmin()) return []
  try {
    const supabase = createServiceClient()
    const { data, error } = await supabase
      .from('cbt_questions')
      .select('id, subject, question, choices, answer_index, explanation')
      .eq('cert_key', certKey)
      .limit(100)

    if (error || !data) return []

    const mapped: CbtQuestion[] = []
    for (const row of data) {
      if (
        Array.isArray(row.choices) &&
        row.choices.length === 4 &&
        typeof row.answer_index === 'number' &&
        row.answer_index >= 0 &&
        row.answer_index <= 3
      ) {
        mapped.push({
          id: String(row.id),
          subject: String(row.subject),
          question: String(row.question),
          choices: [
            String(row.choices[0]),
            String(row.choices[1]),
            String(row.choices[2]),
            String(row.choices[3]),
          ],
          answerIndex: row.answer_index as 0 | 1 | 2 | 3,
          explanation: String(row.explanation),
        })
      }
    }
    return mapped
  } catch {
    return []
  }
}

async function saveQuestionsToBank(
  certKey: string,
  certName: string,
  questions: CbtQuestion[]
): Promise<void> {
  if (!hasSupabaseAdmin() || questions.length === 0) return
  try {
    const supabase = createServiceClient()
    const rows = questions.map((q) => ({
      cert_key: certKey,
      cert_name: certName,
      subject: q.subject,
      question: q.question,
      choices: q.choices,
      answer_index: q.answerIndex,
      explanation: q.explanation,
      source: 'gemini',
    }))
    await supabase
      .from('cbt_questions')
      .upsert(rows, { onConflict: 'cert_key,question', ignoreDuplicates: true })
  } catch {
    // 테이블 미생성 등 DB 오류 시에도 사용자 응답은 정상 진행
  }
}

export async function POST(request: NextRequest) {
  let certName = ''
  let refresh = false
  try {
    const body = await request.json()
    certName = typeof body?.certName === 'string' ? body.certName.trim() : ''
    refresh = Boolean(body?.refresh)
  } catch {
    return NextResponse.json(
      { success: false, error: '자격증 이름을 입력해 주세요.' },
      { status: 400 }
    )
  }

  if (certName.length < 2 || certName.length > 40) {
    return NextResponse.json(
      { success: false, error: '자격증 이름은 2자 이상 40자 이하로 입력해 주세요.' },
      { status: 400 }
    )
  }

  const cacheKey = certName.replace(/\s+/g, '').toLowerCase()

  // 1) Supabase 누적 문제은행 조회 (10문항 이상 누적되어 있으면 즉시 출제)
  if (!refresh) {
    const bankQuestions = await fetchBankQuestions(cacheKey)
    if (bankQuestions.length >= TARGET_QUESTION_COUNT) {
      const sampled = pickRandom(bankQuestions, TARGET_QUESTION_COUNT)
      return NextResponse.json({
        success: true,
        source: 'supabase_bank',
        bankTotal: bankQuestions.length,
        exam: buildExamSet(certName, cacheKey, sampled),
      })
    }

    const cached = generatedCbtCache.get(cacheKey)
    if (cached && Date.now() - cached.createdAt < CACHE_TTL_MS) {
      return NextResponse.json({ success: true, source: 'cache', exam: cached.exam })
    }
  }

  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY
  if (!apiKey) {
    const bankQuestions = await fetchBankQuestions(cacheKey)
    if (bankQuestions.length > 0) {
      return NextResponse.json({
        success: true,
        source: 'supabase_bank',
        bankTotal: bankQuestions.length,
        exam: buildExamSet(certName, cacheKey, bankQuestions.slice(0, TARGET_QUESTION_COUNT)),
      })
    }
    const fallback = findCbtExamByCertName(certName)
    if (fallback) {
      return NextResponse.json({ success: true, source: 'static', exam: fallback })
    }
    return NextResponse.json(
      {
        success: false,
        needsApiKey: true,
        error:
          'GEMINI_API_KEY가 설정되지 않아 AI 문제 생성이 대기 중입니다. 기본 제공 5개 종목은 바로 응시할 수 있습니다.',
      },
      { status: 503 }
    )
  }

  const prompt = `당신은 대한민국 국가자격·전문자격 시험 출제 전문가입니다.
"${certName}" 자격증의 공식 출제기준과 핵심 이론을 바탕으로, 저작권 문제가 없는 새로운 학습용 객관식 연습문제 10문항을 출제해 주세요.

반드시 아래 JSON 스키마로만 응답하세요:
{
  "questions": [
    {
      "subject": "세부 과목명",
      "question": "명확하고 정확한 4지선다 문제",
      "choices": ["보기1", "보기2", "보기3", "보기4"],
      "answerIndex": 0,
      "explanation": "정답 이유와 핵심 개념 1~2문장 해설"
    }
  ]
}

주의사항:
- answerIndex는 0, 1, 2, 3 중 하나여야 합니다.
- 모든 보기와 해설은 한국어로 작성하세요.
- 실제 기출문제를 그대로 복사하지 말고, 핵심 개념을 묻는 새로운 연습문제로 출제하세요.`

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.4,
            thinkingConfig: { thinkingBudget: 0 },
          },
        }),
        signal: AbortSignal.timeout(25000),
      }
    )

    if (!res.ok) {
      const fallback = findCbtExamByCertName(certName)
      if (fallback) {
        return NextResponse.json({ success: true, source: 'static', exam: fallback })
      }
      return NextResponse.json(
        { success: false, error: `AI 문제 생성 응답 오류 (${res.status})` },
        { status: 502 }
      )
    }

    const json = await res.json()
    const rawText: string =
      json?.candidates?.[0]?.content?.parts?.[0]?.text || ''
    const parsed = JSON.parse(rawText)
    const rawQuestions: unknown[] = Array.isArray(parsed?.questions)
      ? parsed.questions
      : []

    const validQuestions: CbtQuestion[] = rawQuestions
      .filter(isValidQuestion)
      .slice(0, TARGET_QUESTION_COUNT)
      .map((q, idx) => ({
        id: `ai_${cacheKey}_${Date.now()}_${idx + 1}`,
        subject: q.subject.trim(),
        question: q.question.trim(),
        choices: [
          q.choices[0].trim(),
          q.choices[1].trim(),
          q.choices[2].trim(),
          q.choices[3].trim(),
        ],
        answerIndex: q.answerIndex as 0 | 1 | 2 | 3,
        explanation: q.explanation.trim(),
      }))

    if (validQuestions.length < 3) {
      const fallback = findCbtExamByCertName(certName)
      if (fallback) {
        return NextResponse.json({ success: true, source: 'static', exam: fallback })
      }
      return NextResponse.json(
        { success: false, error: '생성된 문항 형식이 올바르지 않습니다. 다시 시도해 주세요.' },
        { status: 502 }
      )
    }

    // 2) 생성된 문항을 Supabase 문제은행에 누적 저장
    await saveQuestionsToBank(cacheKey, certName, validQuestions)

    const exam = buildExamSet(certName, cacheKey, validQuestions)
    generatedCbtCache.set(cacheKey, { createdAt: Date.now(), exam })
    return NextResponse.json({ success: true, source: 'gemini', exam })
  } catch (e) {
    const fallback = findCbtExamByCertName(certName)
    if (fallback) {
      return NextResponse.json({ success: true, source: 'static', exam: fallback })
    }
    return NextResponse.json(
      {
        success: false,
        error: e instanceof Error ? e.message : 'AI 문제 생성 중 오류가 발생했습니다.',
      },
      { status: 500 }
    )
  }
}
