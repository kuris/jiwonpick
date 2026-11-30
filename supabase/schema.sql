-- 지원픽 (JiwonPick) Database Schema
-- Supabase PostgreSQL

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For Korean full-text search

-- ============================================
-- Core Tables
-- ============================================

-- 지원사업 통합 정보
CREATE TABLE IF NOT EXISTS programs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  source_id TEXT NOT NULL,           -- 원본 API 고유 ID
  source_type TEXT NOT NULL,         -- 'gov24' | 'bizinfo' | 'kstartup' | etc
  title TEXT NOT NULL,
  summary TEXT,
  content TEXT,
  target_audience TEXT,              -- 지원 대상
  support_type TEXT,                 -- 현금/바우처/대출/교육 등
  support_amount TEXT,               -- 지원금액 (텍스트, 숫자 변환 어려울 수 있음)
  support_amount_numeric BIGINT,     -- 정렬용 숫자 (가능하면)
  application_start DATE,
  application_end DATE,
  application_method TEXT,
  required_documents TEXT,
  organization TEXT,                 -- 담당 기관
  contact_info TEXT,
  official_url TEXT,                 -- 공식 신청/공고 페이지
  status TEXT DEFAULT 'unknown',     -- 'open' | 'closed' | 'upcoming' | 'unknown'
  raw_data JSONB,                    -- 원본 API 응답 보관
  is_visible BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(source_type, source_id)
);

-- 데이터 출처 정보
CREATE TABLE IF NOT EXISTS program_sources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  source_type TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  api_endpoint TEXT,
  license_info TEXT,
  attribution_required TEXT,
  last_synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 카테고리
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  icon TEXT,
  description TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 프로그램-카테고리 매핑 (다대다)
CREATE TABLE IF NOT EXISTS program_categories (
  program_id UUID REFERENCES programs(id) ON DELETE CASCADE,
  category_id UUID REFERENCES categories(id) ON DELETE CASCADE,
  PRIMARY KEY (program_id, category_id)
);

-- 지역 정보
CREATE TABLE IF NOT EXISTS regions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT UNIQUE NOT NULL,         -- '11' (서울), '41' (경기) 등
  name TEXT NOT NULL,                -- '서울특별시'
  short_name TEXT,                   -- '서울'
  level INTEGER DEFAULT 1,           -- 1: 시도, 2: 시군구
  parent_code TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 프로그램-지역 매핑
CREATE TABLE IF NOT EXISTS program_regions (
  program_id UUID REFERENCES programs(id) ON DELETE CASCADE,
  region_id UUID REFERENCES regions(id) ON DELETE CASCADE,
  PRIMARY KEY (program_id, region_id)
);

-- ============================================
-- User Tables
-- ============================================

-- 사용자 프로필 (Supabase Auth 연동)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  is_admin BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 관심 지원사업
CREATE TABLE IF NOT EXISTS bookmarks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  program_id UUID REFERENCES programs(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, program_id)
);

-- 사용자 맞춤 조건
CREATE TABLE IF NOT EXISTS user_preferences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  age_group TEXT,
  region_code TEXT,
  occupation TEXT,
  marital_status TEXT,
  children_count INTEGER,
  household_type TEXT,
  income_level TEXT,
  is_startup BOOLEAN,
  is_business_owner BOOLEAN,
  interest_categories TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- Logging & Admin
-- ============================================

-- 검색 로그 (비식별)
CREATE TABLE IF NOT EXISTS search_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  keyword TEXT,
  filters JSONB,
  results_count INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 동기화 로그
CREATE TABLE IF NOT EXISTS sync_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  source_type TEXT NOT NULL,
  status TEXT NOT NULL,              -- 'success' | 'partial' | 'failed'
  records_fetched INTEGER DEFAULT 0,
  records_upserted INTEGER DEFAULT 0,
  error_message TEXT,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- 정보 오류 신고
CREATE TABLE IF NOT EXISTS program_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  program_id UUID REFERENCES programs(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  report_type TEXT,                  -- 'incorrect' | 'outdated' | 'other'
  description TEXT,
  status TEXT DEFAULT 'pending',     -- 'pending' | 'reviewed' | 'resolved'
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 관리자 설정
CREATE TABLE IF NOT EXISTS admin_settings (
  key TEXT PRIMARY KEY,
  value JSONB,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- Indexes
-- ============================================

CREATE INDEX IF NOT EXISTS idx_programs_source ON programs(source_type, source_id);
CREATE INDEX IF NOT EXISTS idx_programs_status ON programs(status);
CREATE INDEX IF NOT EXISTS idx_programs_dates ON programs(application_end);
CREATE INDEX IF NOT EXISTS idx_programs_title_trgm ON programs USING gin(title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_programs_updated ON programs(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookmarks_user ON bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_search_logs_created ON search_logs(created_at DESC);

-- ============================================
-- Row Level Security
-- ============================================

ALTER TABLE programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE program_reports ENABLE ROW LEVEL SECURITY;

-- programs: 누구나 읽기 가능 (공개 데이터)
CREATE POLICY "Programs are viewable by everyone" ON programs
  FOR SELECT USING (is_visible = true);

-- profiles: 본인만 읽기/수정
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- bookmarks: 본인만 CRUD
CREATE POLICY "Users can view own bookmarks" ON bookmarks
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own bookmarks" ON bookmarks
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own bookmarks" ON bookmarks
  FOR DELETE USING (auth.uid() = user_id);

-- user_preferences: 본인만 CRUD
CREATE POLICY "Users can manage own preferences" ON user_preferences
  FOR ALL USING (auth.uid() = user_id);

-- program_reports: 누구나 신고 가능, 본인 신고만 조회
CREATE POLICY "Anyone can report" ON program_reports
  FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can view own reports" ON program_reports
  FOR SELECT USING (auth.uid() = user_id);

-- ============================================
-- Initial Data
-- ============================================

INSERT INTO program_sources (source_type, name, api_endpoint, license_info, attribution_required) VALUES
  ('gov24', '행정안전부 공공서비스(혜택) 정보', 'https://api.odcloud.kr/api/gov24/v3', '이용허락범위 제한 없음', '공공데이터포털 출처 표시'),
  ('bizinfo', '기업마당 지원사업 정보', 'https://www.bizinfo.go.kr/uss/rss/bizinfoApi.do', '기업마당 이용약관 확인 필요', '기업마당 출처 표시')
ON CONFLICT (source_type) DO NOTHING;

INSERT INTO categories (slug, name, icon, sort_order) VALUES
  ('youth', '청년', 'Users', 1),
  ('middle', '중장년', 'User', 2),
  ('senior', '노인', 'Heart', 3),
  ('worker', '직장인', 'Briefcase', 4),
  ('smallbiz', '소상공인', 'Store', 5),
  ('startup', '예비창업자', 'Rocket', 6),
  ('sme', '중소기업', 'Building', 7),
  ('childbirth', '출산·육아', 'Baby', 8),
  ('multi-child', '다자녀', 'Users', 9),
  ('education', '교육', 'GraduationCap', 10),
  ('housing', '주거', 'Home', 11),
  ('employment', '취업', 'Briefcase', 12),
  ('health', '의료·건강', 'HeartPulse', 13),
  ('welfare', '생활복지', 'HandHeart', 14),
  ('culture', '문화·여가', 'Palette', 15),
  ('agriculture', '농어업', 'Wheat', 16),
  ('disabled', '장애인', 'Accessibility', 17),
  ('finance', '금융·대출', 'Banknote', 18)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO regions (code, name, short_name, level) VALUES
  ('00', '전국', '전국', 1),
  ('11', '서울특별시', '서울', 1),
  ('41', '경기도', '경기', 1),
  ('28', '인천광역시', '인천', 1),
  ('26', '부산광역시', '부산', 1),
  ('27', '대구광역시', '대구', 1),
  ('30', '대전광역시', '대전', 1),
  ('29', '광주광역시', '광주', 1),
  ('31', '울산광역시', '울산', 1),
  ('36', '세종특별자치시', '세종', 1),
  ('42', '강원특별자치도', '강원', 1),
  ('43', '충청북도', '충북', 1),
  ('44', '충청남도', '충남', 1),
  ('45', '전북특별자치도', '전북', 1),
  ('46', '전라남도', '전남', 1),
  ('47', '경상북도', '경북', 1),
  ('48', '경상남도', '경남', 1),
  ('50', '제주특별자치도', '제주', 1)
ON CONFLICT (code) DO NOTHING;

-- ============================================
-- Functions
-- ============================================

-- updated_at 자동 갱신
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER programs_updated_at
  BEFORE UPDATE ON programs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER preferences_updated_at
  BEFORE UPDATE ON user_preferences
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- CBT Question Bank (자격증 모의고사 문제은행)
-- ============================================

CREATE TABLE IF NOT EXISTS cbt_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  cert_key TEXT NOT NULL,
  cert_name TEXT NOT NULL,
  subject TEXT NOT NULL,
  question TEXT NOT NULL,
  choices JSONB NOT NULL,
  answer_index SMALLINT NOT NULL CHECK (answer_index BETWEEN 0 AND 3),
  explanation TEXT NOT NULL,
  source TEXT DEFAULT 'gemini',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(cert_key, question)
);

CREATE INDEX IF NOT EXISTS idx_cbt_questions_cert_key ON cbt_questions(cert_key);

ALTER TABLE cbt_questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "CBT questions are publicly readable"
  ON cbt_questions FOR SELECT USING (true);
