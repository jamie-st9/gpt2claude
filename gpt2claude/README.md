# GPT2Claude

ChatGPT 대화 내용을 Claude Files API로 마이그레이션하는 웹 애플리케이션입니다.

## 프로젝트 개요

GPT2Claude는 ChatGPT 데이터 내보내기 ZIP 파일을 업로드하고, 선택한 대화를 Claude Files API로 마이그레이션하여 Claude AI와 함께 활용할 수 있도록 돕는 도구입니다. 브라우저에서 완전히 클라이언트 사이드로 동작하며, 민감한 데이터가 서버로 전송되지 않습니다.

## 주요 기능

- **ChatGPT ZIP 업로드**: 드래그 앤 드롭으로 ChatGPT 내보내기 파일 업로드
- **클라이언트 사이드 파싱**: JSZip을 사용한 브라우저 내 ZIP 파일 처리
- **추가 정보 입력**: 메모리 및 Custom Instructions 수동 입력
- **API 키 검증**: Anthropic API 키 유효성 실시간 확인
- **대화 선택**: 검색, 정렬, 미리보기 기능으로 마이그레이션할 항목 선택
- **자동 업로드**: Claude Files API로 선택한 항목 자동 업로드 (80 RPM 제한)
- **결과 요약**: file_id 목록, 코드 스니펫, 매니페스트 다운로드 제공

## 6단계 마법사 플로우

1. **ZIP 업로드**: ChatGPT 데이터 내보내기 파일을 드래그 앤 드롭으로 업로드
2. **추가 정보**: 메모리 및 Custom Instructions를 수동으로 붙여넣기
3. **API 키 입력**: Anthropic API 키 입력 및 실시간 검증
4. **항목 선택**: 검색, 정렬, 미리보기 기능으로 마이그레이션할 대화 선택
5. **마이그레이션**: 진행률 표시 및 실패 시 재시도 기능
6. **완료**: 결과 요약, file_id 복사, 코드 스니펫 및 매니페스트 다운로드

## 기술 스택

### 프레임워크 및 언어

- **Next.js 16**: App Router, TypeScript, Turbopack
- **React 19**: Server Components, 최신 React 기능
- **TypeScript**: 전체 프로젝트 타입 안정성

### UI 및 스타일링

- **Tailwind CSS v4**: 최신 유틸리티 우선 스타일링
- **shadcn/ui (new-york 스타일)**: 재사용 가능한 컴포넌트 라이브러리
- **Sonner**: 토스트 알림 시스템

### 상태 관리 및 유틸리티

- **Zustand 5**: 경량 상태 관리
- **JSZip**: 클라이언트 사이드 ZIP 파일 파싱
- **@anthropic-ai/sdk**: Claude Files API (beta) 통합

## 시작하기

### 사전 요구사항

- Node.js 18 이상
- Anthropic API 키 (Files API 접근 권한 필요)
- ChatGPT 데이터 내보내기 ZIP 파일

### ChatGPT 데이터 내보내기 방법

1. ChatGPT 설정 → Data controls → Export data
2. 이메일로 다운로드 링크 수신
3. ZIP 파일 다운로드

### 설치 및 실행

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev

# 브라우저에서 http://localhost:3000 열기
```

### 프로덕션 빌드

```bash
# 프로덕션 빌드 생성
npm run build

# 프로덕션 서버 실행
npm start
```

## 사용 방법

1. **애플리케이션 실행**: 개발 서버를 실행하고 브라우저에서 접속
2. **ZIP 업로드**: ChatGPT 내보내기 ZIP 파일을 업로드 영역에 드래그 앤 드롭
3. **추가 정보 입력** (선택 사항): 메모리 및 Custom Instructions 붙여넣기
4. **API 키 입력**: Anthropic API 키 입력 및 검증
5. **대화 선택**: 마이그레이션할 대화를 검색, 정렬, 미리보기 후 선택
6. **마이그레이션 시작**: 선택한 항목을 Claude Files API로 자동 업로드
7. **결과 확인**: file_id 목록 복사, 코드 스니펫 확인, 매니페스트 다운로드

## 프로젝트 구조

```
gpt2claude/
├── app/                    # Next.js App Router 디렉토리
│   ├── layout.tsx         # 루트 레이아웃
│   ├── page.tsx           # 메인 페이지 (6단계 마법사)
│   └── api/               # API 라우트 (필요 시)
├── components/            # React 컴포넌트
│   ├── ui/               # shadcn/ui 컴포넌트
│   └── wizard/           # 마법사 단계별 컴포넌트
├── lib/                  # 유틸리티 함수
│   ├── store.ts         # Zustand 스토어
│   ├── zip-parser.ts    # JSZip 파싱 로직
│   └── claude-api.ts    # Anthropic API 통합
├── public/               # 정적 파일
└── types/                # TypeScript 타입 정의
```

## 라이선스

MIT License

Copyright (c) 2026 GPT2Claude

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## 기여하기

이슈 및 풀 리퀘스트를 환영합니다.

## 지원

문제가 발생하거나 질문이 있으시면 GitHub Issues를 통해 문의해주세요.
