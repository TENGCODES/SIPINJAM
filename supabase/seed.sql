-- SIPINJAM demo catalog seed.
-- Run this after the initial migration. The statements are idempotent by category name and item code.

insert into public.categories (name, icon, color)
values
  ('Elektronik', 'laptop-outline', '#D9E4C8'),
  ('Peralatan Kelas', 'school-outline', '#FBD9C4'),
  ('Perlengkapan Acara', 'megaphone-outline', '#FBE6A8'),
  ('Laboratorium', 'flask-outline', '#D9E4C8')
on conflict (name) do update
set icon = excluded.icon,
    color = excluded.color;

insert into public.items (
  code,
  name,
  category_id,
  description,
  condition,
  location,
  total_stock,
  available_stock,
  max_duration_days,
  image_url,
  is_active
)
select
  seed.code,
  seed.name,
  categories.id,
  seed.description,
  seed.condition::public.item_condition,
  seed.location,
  seed.total_stock,
  seed.available_stock,
  seed.max_duration_days,
  seed.image_url,
  true
from (
  values
    ('EL-PRJ-012', 'Proyektor Epson EB-X06', 'Elektronik', 'Proyektor WXGA dengan kecerahan 3.600 lumen untuk presentasi kelas dan kegiatan kampus.', 'baik', 'Gudang A Lt. 2', 5, 5, 3, null::text),
    ('EL-LAP-001', 'Laptop ASUS Vivobook 14', 'Elektronik', 'Laptop ringan untuk presentasi, pelatihan, dan kebutuhan administrasi kegiatan.', 'baik', 'Gudang A Lt. 2', 6, 6, 5, null::text),
    ('EL-CAM-004', 'Kamera Canon EOS 90D', 'Elektronik', 'Kamera DSLR untuk dokumentasi kegiatan akademik dan kemahasiswaan.', 'baik', 'Studio Media Lt. 1', 2, 2, 4, null::text),
    ('EL-MIC-007', 'Mikrofon Wireless Shure', 'Elektronik', 'Sepasang mikrofon wireless untuk seminar, kuliah umum, dan acara organisasi.', 'baik', 'Gudang B Lt. 1', 4, 4, 3, null::text),
    ('EL-SPK-003', 'Speaker Portable JBL EON', 'Elektronik', 'Speaker portable dengan baterai untuk kegiatan di dalam maupun luar ruangan.', 'cukup', 'Gudang B Lt. 1', 3, 3, 3, null::text),
    ('EL-REC-002', 'Audio Recorder Zoom H5', 'Elektronik', 'Perekam audio digital untuk wawancara, riset, dan produksi podcast.', 'baik', 'Studio Media Lt. 1', 2, 2, 5, null::text),
    ('PKT-WHT-001', 'Papan Tulis Portable', 'Peralatan Kelas', 'Papan tulis portable dengan dua sisi untuk kelas dan lokakarya.', 'baik', 'Ruang Sarana Lt. 1', 8, 8, 5, null::text),
    ('PKT-CHA-020', 'Kursi Lipat Besi', 'Peralatan Kelas', 'Kursi lipat untuk kelas tambahan, rapat, dan kegiatan mahasiswa.', 'baik', 'Gudang C Lt. 1', 30, 30, 7, null::text),
    ('PKT-TAB-010', 'Meja Lipat Persegi', 'Peralatan Kelas', 'Meja lipat praktis untuk kelas, pameran, dan kegiatan kelompok.', 'cukup', 'Gudang C Lt. 1', 12, 12, 7, null::text),
    ('PKT-TRI-006', 'Tripod Proyektor', 'Peralatan Kelas', 'Tripod kokoh untuk pemasangan proyektor di ruang tanpa meja presentasi.', 'baik', 'Gudang A Lt. 2', 4, 4, 3, null::text),
    ('ACA-TNT-001', 'Tenda Lipat 3x3 Meter', 'Perlengkapan Acara', 'Tenda lipat untuk bazar, pameran, dan kegiatan luar ruangan.', 'baik', 'Gudang C Lt. 2', 4, 4, 7, null::text),
    ('ACA-SND-002', 'Sound System Portable', 'Perlengkapan Acara', 'Paket sound system portable dengan mixer dan dua speaker aktif.', 'cukup', 'Gudang B Lt. 1', 2, 2, 5, null::text),
    ('ACA-CAB-003', 'Kabel Ekstensi 20 Meter', 'Perlengkapan Acara', 'Kabel ekstensi dengan terminal empat lubang untuk kebutuhan acara.', 'baik', 'Gudang B Lt. 1', 10, 10, 5, null::text),
    ('LAB-MIC-001', 'Mikroskop Binokuler Olympus', 'Laboratorium', 'Mikroskop binokuler untuk praktikum biologi dan pengamatan preparat.', 'baik', 'Laboratorium Biologi', 6, 6, 3, null::text),
    ('LAB-OSC-002', 'Oscilloscope Digital Rigol', 'Laboratorium', 'Oscilloscope digital untuk praktikum rangkaian dan pengukuran sinyal.', 'baik', 'Laboratorium Elektronika', 3, 3, 3, null::text),
    ('LAB-MUL-003', 'Multimeter Digital Fluke', 'Laboratorium', 'Multimeter digital untuk pengukuran tegangan, arus, dan resistansi.', 'cukup', 'Laboratorium Elektronika', 8, 8, 5, null::text)
) as seed(code, name, category_name, description, condition, location, total_stock, available_stock, max_duration_days, image_url)
join public.categories on categories.name = seed.category_name
on conflict (code) do update
set name = excluded.name,
    category_id = excluded.category_id,
    description = excluded.description,
    condition = excluded.condition,
    location = excluded.location,
    total_stock = excluded.total_stock,
    available_stock = excluded.available_stock,
    max_duration_days = excluded.max_duration_days,
    image_url = excluded.image_url,
    is_active = true;

-- Demo users must be created in Supabase Authentication first because passwords are managed by Auth.
-- 1. Create four users in Authentication > Users with email and password.
-- 2. After their profiles are auto-created, run the role update statements below with their UUIDs.
-- 3. Replace each placeholder UUID before executing the statements.
--
-- update public.profiles set full_name = 'Demo Mahasiswa', nim_nip = '240705116', role = 'mahasiswa' where id = '00000000-0000-0000-0000-000000000001';
-- update public.profiles set full_name = 'Demo Dosen', nim_nip = '198701012020121001', role = 'dosen' where id = '00000000-0000-0000-0000-000000000002';
-- update public.profiles set full_name = 'Demo Petugas', nim_nip = '199001012020121002', role = 'petugas' where id = '00000000-0000-0000-0000-000000000003';
-- update public.profiles set full_name = 'Demo Admin', nim_nip = '198501012020121003', role = 'admin' where id = '00000000-0000-0000-0000-000000000004';
