"""Exercise real PostgreSQL RLS, workflow triggers, and concurrent stock updates.

Runs only against an ephemeral local Docker database. Hosted Supabase is untouched.
"""

import concurrent.futures
import pathlib
import subprocess
import time
import uuid

ROOT = pathlib.Path(__file__).resolve().parent.parent
CONTAINER = f"sipinjam-test-{uuid.uuid4().hex[:8]}"
USER_A = "10000000-0000-0000-0000-000000000001"
USER_B = "10000000-0000-0000-0000-000000000002"
STAFF = "10000000-0000-0000-0000-000000000003"
ADMIN = "10000000-0000-0000-0000-000000000004"
SIGNUP = "10000000-0000-0000-0000-000000000005"
MISSING = "10000000-0000-0000-0000-000000000099"
ITEM = "20000000-0000-0000-0000-000000000001"
CATEGORY = "30000000-0000-0000-0000-000000000001"
TODAY = "(now() at time zone 'Asia/Jakarta')::date"
checks = 0


def sql(query, user=None, expect_error=None):
    prefix = f"set role authenticated; select set_config('request.jwt.claim.sub', '{user}', false);" if user else ""
    result = subprocess.run(
        ["docker", "exec", "-i", CONTAINER, "psql", "-X", "-qAt", "-U", "postgres", "-v", "ON_ERROR_STOP=1"],
        input=prefix + query, text=True, capture_output=True, check=False,
    )
    if expect_error:
        assert result.returncode != 0 and expect_error in result.stderr, (result.stdout, result.stderr, expect_error)
        return result.stderr
    if result.returncode:
        raise AssertionError(f"SQL failed:\n{result.stderr}\n{query}")
    lines = result.stdout.strip().splitlines()
    return lines[-1] if lines else ""


def check(label, actual=True, expected=True):
    global checks
    assert actual == expected, f"{label}: expected {expected!r}, got {actual!r}"
    checks += 1
    print(f"PASS {label}", flush=True)


def reset(total=3):
    sql(f"truncate public.loans; update public.items set total_stock={total};")


def request(user=USER_A, quantity=1, start=0, end=0, loan_id=None):
    loan_id = loan_id or str(uuid.uuid4())
    sql(f"""insert into public.loans
      (id,user_id,item_id,quantity,start_date,end_date,pickup_time,purpose)
      values ('{loan_id}','{user}','{ITEM}',{quantity},{TODAY}+{start},{TODAY}+{end},'09:00','Pengujian kegiatan kampus');""", user)
    return loan_id


def rpc(name, loan_id, user=STAFF, reason=None, expect_error=None):
    extra = f", '{reason}'" if reason is not None else ""
    return sql(f"select (public.{name}('{loan_id}'{extra})).status;", user, expect_error)


def run():
    subprocess.run(["docker", "run", "--rm", "-d", "--name", CONTAINER, "-e", "POSTGRES_HOST_AUTH_METHOD=trust", "postgres:16"], check=True, capture_output=True)
    for _ in range(100):
        ready = subprocess.run(["docker", "exec", CONTAINER, "pg_isready", "-h", "127.0.0.1", "-U", "postgres"], capture_output=True)
        if ready.returncode == 0:
            break
        time.sleep(0.1)
    else:
        raise AssertionError("Local PostgreSQL did not become ready")

    sql("""
      create role authenticated nologin;
      create role anon nologin;
      create schema auth;
      create schema storage;
      create table auth.users (id uuid primary key, raw_user_meta_data jsonb default '{}'::jsonb);
      create function auth.uid() returns uuid language sql stable as $$
        select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
      $$;
      grant usage on schema public, auth, storage to authenticated, anon;
      grant execute on function auth.uid() to authenticated, anon;
      create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
      create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
      alter table storage.objects enable row level security;
      grant select,insert,update,delete on storage.objects to authenticated;
    """)
    for migration in sorted((ROOT / "supabase/migrations").glob("*.sql")):
        sql(migration.read_text())
    sql((ROOT / "supabase/seed.sql").read_text())
    check("all migrations and seed execute", sql("select count(*) from public.items;"), "16")
    sql(f"""insert into auth.users (id,raw_user_meta_data) values
      ('{USER_A}','{{"full_name":"Mahasiswa A"}}'), ('{USER_B}','{{"full_name":"Dosen B"}}'),
      ('{STAFF}','{{"full_name":"Petugas"}}'), ('{ADMIN}','{{"full_name":"Admin"}}');
      update public.profiles set role='dosen' where id='{USER_B}';
      update public.profiles set role='petugas' where id='{STAFF}';
      update public.profiles set role='admin' where id='{ADMIN}';
      insert into public.categories(id,name) values ('{CATEGORY}','Pengujian');
      insert into public.items(id,code,name,category_id,location,total_stock,available_stock,max_duration_days)
      values ('{ITEM}','TEST-01','Barang pengujian','{CATEGORY}','Gudang uji',3,3,10);
    """)
    check("auth trigger creates default student profile", sql(f"select role from public.profiles where id='{USER_A}';", USER_A), "mahasiswa")
    sql(f"insert into auth.users (id,raw_user_meta_data) values ('{SIGNUP}','{{\"full_name\":\"Untrusted Signup\",\"nim_nip\":\"12345\",\"role\":\"admin\"}}');")
    check("self-registration cannot set role through user metadata", sql(f"select role from public.profiles where id='{SIGNUP}';"), "mahasiswa")
    check("student sees only own profile", sql("select count(*) from public.profiles;", USER_A), "1")
    check("staff sees all profiles", sql("select count(*) from public.profiles;", STAFF), "5")
    sql(f"update public.profiles set role='admin' where id='{USER_A}';", USER_A, "Hanya admin")
    check("student cannot elevate role")
    sql(f"update public.profiles set id='{MISSING}' where id='{USER_A}';", USER_A, "Identitas profil")
    check("profile identity is immutable")
    sql(f"update public.profiles set role='dosen' where id='{ADMIN}';", ADMIN, "admin sendiri")
    check("admin cannot remove own admin access")
    sql("insert into public.categories(name) values ('Tidak diizinkan');", STAFF, "row-level security")
    check("category writes require admin")
    sql("insert into public.categories(name) values ('Kategori admin');", ADMIN)
    check("admin can create categories")
    sql(f"insert into storage.objects(bucket_id,name) values ('item-images','student.jpg');", USER_A, "row-level security")
    sql("insert into storage.objects(bucket_id,name) values ('item-images','staff.jpg');", STAFF)
    check("image storage enforces staff writes")

    a = request()
    b = request(USER_B)
    check("student cannot read another user's loan", sql(f"select count(*) from public.loans where id='{b}';", USER_A), "0")
    check("lecturer can read own loan", sql(f"select count(*) from public.loans where id='{b}';", USER_B), "1")
    check("staff can read both loans", sql("select count(*) from public.loans;", STAFF), "2")
    sql(f"insert into public.loans(user_id,item_id,quantity,start_date,end_date,pickup_time,purpose) values ('{USER_B}','{ITEM}',1,{TODAY},{TODAY},'09:00','Pengajuan palsu');", USER_A, "row-level security")
    check("student cannot submit as another borrower")
    for name in ["approve_loan", "reject_loan", "handover_loan", "return_loan"]:
        for user in [USER_A, MISSING]:
            rpc(name, a, user=user, reason="Ditolak" if name == "reject_loan" else None, expect_error="Hanya petugas")
    check("all RPCs reject student and missing-profile identities")
    sql(f"update public.loans set status='disetujui' where id='{a}';", STAFF, "permission denied")
    check("direct loan mutations are blocked")
    sql(f"insert into public.loans(user_id,item_id,quantity,start_date,end_date,pickup_time,purpose) values ('{USER_A}','{ITEM}',1,{TODAY}-1,{TODAY},'09:00','Tanggal lampau');", USER_A, "sudah berlalu")
    check("past start dates are rejected")
    sql(f"insert into public.loans(user_id,item_id,quantity,start_date,end_date,pickup_time,purpose) values ('{USER_A}','{ITEM}',1,{TODAY},{TODAY}+11,'09:00','Durasi panjang');", USER_A, "Durasi peminjaman")
    check("inclusive duration limit is enforced")

    check("approval succeeds", rpc("approve_loan", a), "disetujui")
    check("approval preserves physical stock", sql(f"select available_stock from public.items where id='{ITEM}';"), "3")
    check("handover succeeds", rpc("handover_loan", a), "dipinjam")
    check("handover subtracts stock", sql(f"select available_stock from public.items where id='{ITEM}';"), "2")
    rpc("handover_loan", a, expect_error="belum disetujui")
    check("repeated handover cannot subtract twice")
    sql(f"update public.items set available_stock=3 where id='{ITEM}';", STAFF)
    check("manual edit cannot fabricate stock", sql(f"select available_stock from public.items where id='{ITEM}';"), "2")
    check("return succeeds", rpc("return_loan", a), "dikembalikan")
    check("return restores stock", sql(f"select available_stock from public.items where id='{ITEM}';"), "3")
    rpc("return_loan", a, expect_error="sudah dikembalikan")
    check("repeated return cannot add twice")
    rpc("reject_loan", b, reason="", expect_error="wajib diisi")
    check("rejection requires a reason")
    check("rejection succeeds", rpc("reject_loan", b, reason="Barang diperlukan untuk kegiatan kampus"), "ditolak")

    reset(1)
    request(start=1, end=1)
    request(USER_B, start=3, end=3)
    check("independent reservations use per-day peak capacity", sql(f"select public.get_item_availability('{ITEM}',{TODAY}+1,{TODAY}+3);", USER_A), "0")
    sql(f"update public.items set total_stock=2 where id='{ITEM}';", STAFF)
    request(start=1, end=3)
    check("a spanning request fits independent reservations")
    sql(f"update public.items set total_stock=1 where id='{ITEM}';", STAFF, "jadwal peminjaman")
    check("stock reduction respects reserved capacity")

    reset(1)
    future = request(start=1, end=1)
    rpc("approve_loan", future)
    rpc("handover_loan", future, expect_error="selama jadwal")
    check("early handover cannot disrupt another booking")

    reset(1)
    # Hold the row lock to ensure requests actually compete in separate sessions.
    def competing_request(index):
        loan_id = str(uuid.uuid4())
        query = f"""begin; insert into public.loans(id,user_id,item_id,quantity,start_date,end_date,pickup_time,purpose)
          values ('{loan_id}','{USER_A}','{ITEM}',1,{TODAY},{TODAY},'09:00','Permintaan bersamaan');
          select pg_sleep(0.15); commit;"""
        try:
            sql(query, USER_A)
            return True
        except AssertionError as error:
            assert "melebihi stok" in str(error), str(error)
            return False
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(competing_request, range(6)))
    check("six concurrent requests cannot overbook one unit", sum(results), 1)
    check("only one concurrent reservation persists", sql("select count(*) from public.loans;"), "1")

    only_loan = sql("select id from public.loans limit 1;")
    rpc("approve_loan", only_loan)
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        outcomes = list(pool.map(lambda _: transition_result("handover_loan", only_loan), range(2)))
    check("concurrent duplicate handover updates once", sum(outcomes), 1)
    check("concurrent handover leaves zero stock", sql(f"select available_stock from public.items where id='{ITEM}';"), "0")
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        outcomes = list(pool.map(lambda _: transition_result("return_loan", only_loan), range(2)))
    check("concurrent duplicate return updates once", sum(outcomes), 1)
    check("concurrent return restores exactly one unit", sql(f"select available_stock from public.items where id='{ITEM}';"), "1")

    print(f"\n{checks} database checks passed.", flush=True)


def transition_result(name, loan_id):
    try:
        rpc(name, loan_id)
        return True
    except AssertionError as error:
        assert "tidak ditemukan" in str(error), str(error)
        return False


try:
    run()
finally:
    subprocess.run(["docker", "rm", "-f", CONTAINER], capture_output=True, check=False)
