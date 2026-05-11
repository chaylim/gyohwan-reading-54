# 교환독서 MVP 데이터 스키마 초안

## 공통 원칙
- 모든 핵심 테이블은 `created_at`, `updated_at`를 가진다.
- 사용자 식별자는 `profiles.id = auth.users.id`를 기준으로 한다.
- 상태값은 enum 또는 text + check constraint로 관리 가능하다.
- MVP에서는 최소 필드만 구현하고, 확장 필드는 추후 추가한다.

---

## 1. profiles
### 목적
사용자의 기본 프로필과 지역 정보를 저장한다.

### 핵심 컬럼
- `id`: uuid, PK, auth.users 참조
- `email`: text
- `nickname`: text
- `region_code`: text
- `region_label`: text
- `bio`: text, nullable
- `avatar_url`: text, nullable
- `created_at`: timestamptz
- `updated_at`: timestamptz

### 상태값
- 별도 상태 없음

### 비고
- MVP에서는 닉네임과 지역이 필수다.
- 향후 선호 장르 태그, 독서 스타일 태그 추가 가능

---

## 2. books
### 목적
사용자가 교환 가능한 책 정보를 등록한다.

### 핵심 컬럼
- `id`: uuid, PK
- `owner_id`: uuid, FK -> profiles.id
- `title`: text
- `author`: text
- `cover_image_url`: text, nullable
- `description`: text, nullable
- `exchange_reason`: text, nullable
- `book_condition`: text
- `annotation_allowed`: boolean
- `region_code`: text
- `region_label`: text
- `meetup_time_note`: text, nullable
- `status`: text
- `created_at`: timestamptz
- `updated_at`: timestamptz

### 상태값
- `draft`: 작성 중
- `available`: 교환 가능
- `reserved`: 제안 수락 후 교환 예정
- `exchanged`: 실제 교환 완료
- `archived`: 더 이상 노출 안 함
- `reported`: 신고 검토 상태

### 비고
- MVP에서는 `available`, `reserved`, `exchanged`, `archived` 정도만 우선 사용 가능

---

## 3. swap_proposals
### 목적
한 사용자가 상대 책에 대해 자신의 책을 제안한 기록을 저장한다.

### 핵심 컬럼
- `id`: uuid, PK
- `proposer_user_id`: uuid, FK -> profiles.id
- `proposer_book_id`: uuid, FK -> books.id
- `receiver_user_id`: uuid, FK -> profiles.id
- `requested_book_id`: uuid, FK -> books.id
- `message`: text, nullable
- `status`: text
- `created_at`: timestamptz
- `updated_at`: timestamptz

### 상태값
- `pending`: 응답 대기
- `accepted`: 수락됨
- `rejected`: 거절됨
- `cancelled`: 제안자 취소
- `expired`: 일정 시간 내 미응답 종료

### 제약
- 같은 `proposer_book_id + requested_book_id` 조합의 중복 `pending` 제안 방지
- 두 책 모두 `available`일 때만 제안 가능

---

## 4. swaps
### 목적
실제로 성사된 교환 관계를 저장한다.

### 핵심 컬럼
- `id`: uuid, PK
- `proposal_id`: uuid, FK -> swap_proposals.id
- `user_a_id`: uuid, FK -> profiles.id
- `user_a_book_id`: uuid, FK -> books.id
- `user_b_id`: uuid, FK -> profiles.id
- `user_b_book_id`: uuid, FK -> books.id
- `status`: text
- `chat_room_id`: uuid, nullable
- `started_at`: timestamptz, nullable
- `completed_at`: timestamptz, nullable
- `created_at`: timestamptz
- `updated_at`: timestamptz

### 상태값
- `accepted`: 제안 수락 직후
- `meetup_scheduling`: 장소/시간 조율 중
- `meetup_scheduled`: 약속 확정
- `meetup_completed`: 실제 만남 완료
- `reading`: 대화/기록 진행 중
- `completed`: 교환 및 후기 종료
- `cancelled`: 중도 취소
- `disputed`: 분쟁 상태

### 비고
- MVP 핵심 상태는 `accepted -> meetup_scheduling -> meetup_scheduled -> meetup_completed -> reading -> completed`

---

## 5. meetup_plans
### 목적
직거래 약속 장소와 시간을 관리한다.

### 핵심 컬럼
- `id`: uuid, PK
- `swap_id`: uuid, FK -> swaps.id
- `suggested_by_user_id`: uuid, FK -> profiles.id
- `location_text`: text
- `scheduled_at`: timestamptz, nullable
- `note`: text, nullable
- `status`: text
- `created_at`: timestamptz
- `updated_at`: timestamptz

### 상태값
- `proposed`: 제안됨
- `confirmed`: 확정됨
- `changed`: 수정됨
- `cancelled`: 취소됨
- `completed`: 만남 완료 반영됨

### 비고
- MVP에서는 가장 최근 `confirmed` 레코드를 현재 약속으로 사용 가능
- 추후 다중 후보 시간 관리 기능 확장 가능

---

## 6. chat_rooms
### 목적
교환 성사 후 열리는 기간제 1:1 채팅방을 저장한다.

### 핵심 컬럼
- `id`: uuid, PK
- `swap_id`: uuid, FK -> swaps.id
- `user_a_id`: uuid, FK -> profiles.id
- `user_b_id`: uuid, FK -> profiles.id
- `status`: text
- `opened_at`: timestamptz
- `expires_at`: timestamptz, nullable
- `closed_at`: timestamptz, nullable
- `created_at`: timestamptz
- `updated_at`: timestamptz

### 상태값
- `active_pre_meetup`: 약속 조율 중 채팅 가능
- `active_reading`: 교환 후 독서 대화 진행 중
- `read_only`: 기간 종료 후 읽기 전용
- `closed`: 종료됨

### 비고
- MVP에서는 `active_pre_meetup`, `active_reading`, `closed`만으로도 운영 가능

---

## 7. messages
### 목적
채팅방 내 메시지를 저장한다.

### 핵심 컬럼
- `id`: uuid, PK
- `chat_room_id`: uuid, FK -> chat_rooms.id
- `sender_user_id`: uuid, FK -> profiles.id
- `message_type`: text
- `content`: text
- `created_at`: timestamptz
- `updated_at`: timestamptz, nullable
- `deleted_at`: timestamptz, nullable

### 상태값
- 별도 상태보다는 `message_type` 중심

### message_type 값
- `text`: 일반 메시지
- `quote`: 인상 문장
- `note`: 짧은 감상
- `system`: 시스템 안내

---

## 8. reading_logs
### 목적
독서 기록과 감상 메모를 구조화해 저장한다.

### 핵심 컬럼
- `id`: uuid, PK
- `swap_id`: uuid, FK -> swaps.id
- `user_id`: uuid, FK -> profiles.id
- `book_id`: uuid, FK -> books.id
- `log_type`: text
- `title`: text, nullable
- `content`: text
- `created_at`: timestamptz
- `updated_at`: timestamptz

### log_type 값
- `quote`: 인상 문장
- `reflection`: 짧은 감상
- `question`: 질문
- `progress`: 읽는 중 메모

### 비고
- 메시지와 별개로 독서 기록 아카이빙에 사용 가능
- MVP에서는 `quote`, `reflection` 우선

---

## 9. reviews
### 목적
교환 종료 후 사용자 평가를 저장한다.

### 핵심 컬럼
- `id`: uuid, PK
- `swap_id`: uuid, FK -> swaps.id
- `reviewer_user_id`: uuid, FK -> profiles.id
- `reviewee_user_id`: uuid, FK -> profiles.id
- `punctuality_score`: int
- `book_condition_score`: int
- `conversation_score`: int
- `overall_score`: int
- `comment`: text, nullable
- `created_at`: timestamptz
- `updated_at`: timestamptz

### 상태값
- 별도 상태 없음

### 비고
- 한 swap 당 한 사용자가 상대에게 1회 리뷰만 작성 가능하도록 unique 제약 고려

---

## 10. reports
### 목적
문제 상황, 노쇼, 부적절한 대화 등을 신고한다.

### 핵심 컬럼
- `id`: uuid, PK
- `swap_id`: uuid, FK -> swaps.id, nullable
- `reporter_user_id`: uuid, FK -> profiles.id
- `reported_user_id`: uuid, FK -> profiles.id
- `reason_type`: text
- `description`: text, nullable
- `status`: text
- `created_at`: timestamptz
- `updated_at`: timestamptz

### reason_type 값 예시
- `no_show`
- `book_condition_mismatch`
- `abusive_chat`
- `spam`
- `other`

### 상태값
- `submitted`: 접수됨
- `reviewing`: 검토 중
- `resolved`: 처리 완료
- `dismissed`: 반려

---

## 11. 상태값 요약

### books.status
- `draft`
- `available`
- `reserved`
- `exchanged`
- `archived`
- `reported`

### swap_proposals.status
- `pending`
- `accepted`
- `rejected`
- `cancelled`
- `expired`

### swaps.status
- `accepted`
- `meetup_scheduling`
- `meetup_scheduled`
- `meetup_completed`
- `reading`
- `completed`
- `cancelled`
- `disputed`

### meetup_plans.status
- `proposed`
- `confirmed`
- `changed`
- `cancelled`
- `completed`

### chat_rooms.status
- `active_pre_meetup`
- `active_reading`
- `read_only`
- `closed`

---

## 12. MVP 1차 실제 구현 추천 범위
처음부터 모든 테이블을 구현하지 말고 아래 순서로 간다.

### 1차
- profiles
- books
- swap_proposals

### 2차
- swaps
- meetup_plans
- chat_rooms
- messages

### 3차
- reading_logs
- reviews
- reports