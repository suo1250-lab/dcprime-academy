-- 강사 카드 "수업 소개 보기" 버튼용 칸 추가. 블로그 칸과 따로 쓸 수 있습니다. 여러 번 실행해도 안전.
alter table public.faculty add column if not exists class_url text;
-- 강보민 선생님: 블로그 칸에 임시로 넣어둔 수업 소개 주소를 새 칸으로 옮김
update public.faculty set class_url = '/korean-high/', blog_url = null where id = 25 and blog_url = '/korean-high/';
notify pgrst, 'reload schema';
