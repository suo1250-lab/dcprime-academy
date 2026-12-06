-- 메인 배너에 휴대폰용(세로) 이미지 칸 추가 + 텐투텐·국어 간담회 배너에 모바일 이미지 연결
-- 여러 번 실행해도 안전합니다.
alter table public.hero_slides add column if not exists mobile_image_url text;
update public.hero_slides set mobile_image_url = 'https://smnakhjdtbqgwocwlluz.supabase.co/storage/v1/object/public/hero-images/hero-1796550857000-tentoten-m.jpg' where id = 'da648c0a-e6ae-4a16-87ad-41440991d90b';
update public.hero_slides set mobile_image_url = 'https://smnakhjdtbqgwocwlluz.supabase.co/storage/v1/object/public/hero-images/hero-1796550857000-korean-m.jpg' where id = 'b1de9063-3061-4b19-a1c9-d69ff2f079eb';
notify pgrst, 'reload schema';
