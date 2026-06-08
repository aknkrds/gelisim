BEGIN;

-- Case-insensitive email için
CREATE EXTENSION IF NOT EXISTS citext;

-- 1) users
CREATE TABLE IF NOT EXISTS users (
  id            BIGSERIAL PRIMARY KEY,
  name          TEXT NOT NULL CHECK (btrim(name) <> ''),
  email         CITEXT NOT NULL,
  password_hash TEXT NOT NULL CHECK (btrim(password_hash) <> ''),
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT users_email_uniq UNIQUE (email)
);

-- 2) roles
CREATE TABLE IF NOT EXISTS roles (
  id          BIGSERIAL PRIMARY KEY,
  role_name   TEXT NOT NULL CHECK (btrim(role_name) <> ''),
  description TEXT,
  CONSTRAINT roles_role_name_uniq UNIQUE (role_name)
);

-- 3) permissions
CREATE TABLE IF NOT EXISTS permissions (
  id          BIGSERIAL PRIMARY KEY,
  perm_key    TEXT NOT NULL CHECK (btrim(perm_key) <> ''),
  description TEXT,
  CONSTRAINT permissions_perm_key_uniq UNIQUE (perm_key)
);

-- 4) role_permissions (m2m)
CREATE TABLE IF NOT EXISTS role_permissions (
  role_id       BIGINT NOT NULL,
  permission_id BIGINT NOT NULL,
  PRIMARY KEY (role_id, permission_id),
  CONSTRAINT role_permissions_role_fk
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
  CONSTRAINT role_permissions_perm_fk
    FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
);

-- 5) user_roles (m2m)
CREATE TABLE IF NOT EXISTS user_roles (
  user_id BIGINT NOT NULL,
  role_id BIGINT NOT NULL,
  PRIMARY KEY (user_id, role_id),
  CONSTRAINT user_roles_user_fk
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT user_roles_role_fk
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
);

-- Roller (istenen 3 rol)
INSERT INTO roles (role_name, description) VALUES
  ('super_admin', 'Tam yetkili sistem yöneticisi'),
  ('admin',       'Operasyonel yönetici (kullanıcı/yetki yönetimi yok)'),
  ('personel',    'Standart personel')
ON CONFLICT (role_name) DO NOTHING;

-- Örnek izin anahtarları (modül erişimleri + RBAC yönetimi)
INSERT INTO permissions (perm_key, description) VALUES
  -- Kullanıcı & RBAC (sadece super_admin alabilsin)
  ('users.create',            'Kullanıcı oluşturma'),
  ('users.update',            'Kullanıcı güncelleme'),
  ('users.deactivate',        'Kullanıcı pasifleştirme'),
  ('rbac.assign_roles',       'Kullanıcıya rol atama'),
  ('rbac.assign_permissions', 'Role izin atama'),
  ('roles.manage',            'Rol yönetimi'),
  ('permissions.manage',      'İzin anahtarları yönetimi'),

  -- Operasyonel modüller (admin erişebilir)
  ('inventory.view',   'Stok görüntüleme'),
  ('inventory.edit',   'Stok yönetimi'),
  ('sales.view',       'Satış görüntüleme'),
  ('sales.edit',       'Satış yönetimi'),
  ('purchasing.view',  'Satınalma görüntüleme'),
  ('purchasing.edit',  'Satınalma yönetimi'),
  ('production.view',  'Üretim görüntüleme'),
  ('production.edit',  'Üretim yönetimi'),
  ('finance.view',     'Finans görüntüleme'),
  ('finance.edit',     'Finans yönetimi'),
  ('reports.view',     'Rapor görüntüleme'),
  ('reports.export',   'Rapor dışa aktarma')
ON CONFLICT (perm_key) DO NOTHING;

-- Güvenlik kuralı: users.*, rbac.*, roles.*, permissions.* sadece super_admin'a atanabilsin
CREATE OR REPLACE FUNCTION enforce_rbac_security_on_role_permissions()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_role_name TEXT;
  v_perm_key  TEXT;
BEGIN
  SELECT role_name INTO v_role_name FROM roles WHERE id = NEW.role_id;
  SELECT perm_key  INTO v_perm_key  FROM permissions WHERE id = NEW.permission_id;

  IF v_perm_key ~ '^(users|rbac|roles|permissions)\.' AND v_role_name <> 'super_admin' THEN
    RAISE EXCEPTION 'Permission "%" sadece super_admin rolüne atanabilir (rol=%).', v_perm_key, v_role_name
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_rbac_security_on_role_permissions ON role_permissions;

CREATE TRIGGER trg_enforce_rbac_security_on_role_permissions
BEFORE INSERT OR UPDATE ON role_permissions
FOR EACH ROW
EXECUTE FUNCTION enforce_rbac_security_on_role_permissions();

-- Varsayılan atamalar
-- super_admin: tüm izinler
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON TRUE
WHERE r.role_name = 'super_admin'
ON CONFLICT DO NOTHING;

-- admin: operasyonel her şey, ama kullanıcı/yetki yönetimi yok
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON TRUE
WHERE r.role_name = 'admin'
  AND p.perm_key !~ '^(users|rbac|roles|permissions)\.'
ON CONFLICT DO NOTHING;

-- personel: sadece view izinleri (örnek)
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.perm_key LIKE '%.view'
WHERE r.role_name = 'personel'
ON CONFLICT DO NOTHING;

COMMIT;

BEGIN;

CREATE TABLE IF NOT EXISTS form_templates (
  id            BIGSERIAL PRIMARY KEY,
  template_code TEXT NOT NULL CHECK (btrim(template_code) <> ''),
  template_name TEXT NOT NULL CHECK (btrim(template_name) <> ''),
  version       INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  revision_date DATE,
  CONSTRAINT form_templates_template_code_uniq UNIQUE (template_code)
);

INSERT INTO form_templates (template_code, template_name, version, revision_date) VALUES
  ('FR.KK.001', 'Ambalaj Girdi Kontrol ve Serbest Bırakma Formu', 1, NULL),
  ('FR.KK.002', 'FR.KK.002', 1, NULL),
  ('FR.KK.003', 'FR.KK.003', 1, NULL),
  ('FR.KK.004', 'FR.KK.004', 1, NULL),
  ('FR.YS.001', 'FR.YS.001', 1, NULL),
  ('FR.YS.003', 'FR.YS.003', 1, NULL)
ON CONFLICT (template_code) DO UPDATE
SET
  template_name = EXCLUDED.template_name,
  version = EXCLUDED.version,
  revision_date = EXCLUDED.revision_date;

CREATE TABLE IF NOT EXISTS form_counters (
  template_code TEXT NOT NULL,
  year          INTEGER NOT NULL,
  last_seq      INTEGER NOT NULL CHECK (last_seq >= 0),
  PRIMARY KEY (template_code, year),
  CONSTRAINT form_counters_template_fk
    FOREIGN KEY (template_code) REFERENCES form_templates(template_code) ON DELETE CASCADE
);

CREATE OR REPLACE FUNCTION form_template_prefix(p_template_code TEXT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT replace(upper(btrim(p_template_code)), '.', '-');
$$;

CREATE OR REPLACE FUNCTION next_form_number(p_template_code TEXT, p_date DATE DEFAULT CURRENT_DATE)
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  v_year   INTEGER := EXTRACT(YEAR FROM p_date)::INTEGER;
  v_seq    INTEGER;
  v_prefix TEXT := form_template_prefix(p_template_code);
BEGIN
  INSERT INTO form_counters (template_code, year, last_seq)
  VALUES (p_template_code, v_year, 1)
  ON CONFLICT (template_code, year)
  DO UPDATE SET last_seq = form_counters.last_seq + 1
  RETURNING last_seq INTO v_seq;

  RETURN v_prefix || '-' || v_year::TEXT || '-' || lpad(v_seq::TEXT, 4, '0');
END;
$$;

CREATE TABLE IF NOT EXISTS filled_forms (
  id            BIGSERIAL PRIMARY KEY,
  form_number   TEXT NOT NULL,
  template_code TEXT NOT NULL,
  user_id       BIGINT NOT NULL,
  status        TEXT NOT NULL DEFAULT 'draft' CHECK (btrim(status) <> ''),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  form_data     JSONB NOT NULL DEFAULT '{}'::jsonb,

  CONSTRAINT filled_forms_form_number_uniq UNIQUE (form_number),
  CONSTRAINT filled_forms_template_fk
    FOREIGN KEY (template_code) REFERENCES form_templates(template_code) ON DELETE RESTRICT,
  CONSTRAINT filled_forms_user_fk
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT
);

ALTER TABLE filled_forms
  ADD COLUMN IF NOT EXISTS share_token VARCHAR NULL,
  ADD COLUMN IF NOT EXISTS is_locked BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS assigned_to_role VARCHAR NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_filled_forms_share_token
  ON filled_forms (share_token)
  WHERE share_token IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_filled_forms_is_locked ON filled_forms (is_locked);
CREATE INDEX IF NOT EXISTS idx_filled_forms_assigned_to_role ON filled_forms (assigned_to_role);

CREATE OR REPLACE FUNCTION filled_forms_before_insert()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.form_number IS NULL OR btrim(NEW.form_number) = '' THEN
    NEW.form_number := next_form_number(NEW.template_code, CURRENT_DATE);
  END IF;

  NEW.created_at := COALESCE(NEW.created_at, now());
  NEW.updated_at := COALESCE(NEW.updated_at, NEW.created_at);

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_filled_forms_before_insert ON filled_forms;

CREATE TRIGGER trg_filled_forms_before_insert
BEFORE INSERT ON filled_forms
FOR EACH ROW
EXECUTE FUNCTION filled_forms_before_insert();

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_filled_forms_set_updated_at ON filled_forms;

CREATE TRIGGER trg_filled_forms_set_updated_at
BEFORE UPDATE ON filled_forms
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE INDEX IF NOT EXISTS idx_filled_forms_template_code ON filled_forms (template_code);
CREATE INDEX IF NOT EXISTS idx_filled_forms_user_id ON filled_forms (user_id);
CREATE INDEX IF NOT EXISTS idx_filled_forms_status ON filled_forms (status);
CREATE INDEX IF NOT EXISTS idx_filled_forms_created_at ON filled_forms (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_filled_forms_form_data_gin ON filled_forms USING GIN (form_data);

COMMIT;

BEGIN;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'filled_forms_status_allowed'
      AND conrelid = 'filled_forms'::regclass
  ) THEN
    ALTER TABLE filled_forms
      ADD CONSTRAINT filled_forms_status_allowed
      CHECK (status IN ('draft', 'pending', 'approved'));
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION validate_frkk001_form_data(p_form_data JSONB)
RETURNS BOOLEAN
LANGUAGE plpgsql
AS $$
DECLARE
  v_qc JSONB;
  v_ec JSONB;
  v_pt JSONB;
  v_gi JSONB;
BEGIN
  IF jsonb_typeof(p_form_data) <> 'object' THEN
    RETURN FALSE;
  END IF;

  v_gi := p_form_data->'general_info';
  v_pt := p_form_data->'packaging_types';
  v_qc := p_form_data->'quality_criteria';
  v_ec := p_form_data->'extra_controls';

  IF jsonb_typeof(v_gi) <> 'object'
     OR jsonb_typeof(v_pt) <> 'object'
     OR jsonb_typeof(v_qc) <> 'object'
     OR jsonb_typeof(v_ec) <> 'object' THEN
    RETURN FALSE;
  END IF;

  IF jsonb_typeof(v_gi->'material_code') <> 'string'
     OR jsonb_typeof(v_gi->'material_name') <> 'string'
     OR jsonb_typeof(v_gi->'arrival_date') <> 'string'
     OR jsonb_typeof(v_gi->'control_date') <> 'string'
     OR jsonb_typeof(v_gi->'delivery_note_no') <> 'string'
     OR jsonb_typeof(v_gi->'lot_no') <> 'string'
     OR jsonb_typeof(v_gi->'quantity_received') <> 'string'
     OR jsonb_typeof(v_gi->'quantity_sample') <> 'string'
     OR jsonb_typeof(v_gi->'storage_area') <> 'string'
     OR jsonb_typeof(v_gi->'supplier') <> 'string' THEN
    RETURN FALSE;
  END IF;

  IF jsonb_typeof(v_pt->'cap') <> 'boolean'
     OR jsonb_typeof(v_pt->'aluminum_tube') <> 'boolean'
     OR jsonb_typeof(v_pt->'tin_tube') <> 'boolean'
     OR jsonb_typeof(v_pt->'valve') <> 'boolean'
     OR jsonb_typeof(v_pt->'actuator') <> 'boolean'
     OR jsonb_typeof(v_pt->'box') <> 'boolean'
     OR jsonb_typeof(v_pt->'bamboo_stick') <> 'boolean'
     OR jsonb_typeof(v_pt->'vacuum_set') <> 'boolean'
     OR jsonb_typeof(v_pt->'glass_bottle') <> 'boolean'
     OR jsonb_typeof(v_pt->'plastic_bottle') <> 'boolean'
     OR jsonb_typeof(v_pt->'label') <> 'boolean'
     OR jsonb_typeof(v_pt->'set_carton') <> 'boolean'
     OR jsonb_typeof(v_pt->'other') <> 'string' THEN
    RETURN FALSE;
  END IF;

  IF (v_qc->>'color') NOT IN ('U', 'UD')
     OR (v_qc->>'printing') NOT IN ('U', 'UD')
     OR (v_qc->>'barcode_lot') NOT IN ('U', 'UD')
     OR (v_qc->>'surface') NOT IN ('U', 'UD')
     OR (v_qc->>'cleaning') NOT IN ('U', 'UD')
     OR (v_qc->>'durability') NOT IN ('U', 'UD')
     OR (v_qc->>'certificate') NOT IN ('U', 'UD')
     OR (v_qc->>'labeling') NOT IN ('U', 'UD')
     OR (v_qc->>'dimensions') NOT IN ('U', 'UD') THEN
    RETURN FALSE;
  END IF;

  IF jsonb_typeof(v_ec->'cap_valve_actuator') <> 'object'
     OR jsonb_typeof(v_ec->'label') <> 'object' THEN
    RETURN FALSE;
  END IF;

  IF (v_ec->'cap_valve_actuator'->>'thread_structure') NOT IN ('U', 'UD')
     OR (v_ec->'cap_valve_actuator'->>'open_close') NOT IN ('U', 'UD')
     OR (v_ec->'cap_valve_actuator'->>'spray_performance') NOT IN ('U', 'UD')
     OR (v_ec->'cap_valve_actuator'->>'gasket_structure') NOT IN ('U', 'UD')
     OR (v_ec->'cap_valve_actuator'->>'sealing') NOT IN ('U', 'UD') THEN
    RETURN FALSE;
  END IF;

  IF (v_ec->'label'->>'print_shift') NOT IN ('U', 'UD')
     OR (v_ec->'label'->>'color_match') NOT IN ('U', 'UD')
     OR (v_ec->'label'->>'cutting') NOT IN ('U', 'UD')
     OR (v_ec->'label'->>'adhesive_performance') NOT IN ('U', 'UD')
     OR (v_ec->'label'->>'revision_correct') NOT IN ('U', 'UD') THEN
    RETURN FALSE;
  END IF;

  RETURN TRUE;
END;
$$;

CREATE OR REPLACE FUNCTION enforce_frkk001_form_data()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.template_code = 'FR.KK.001' THEN
    IF NOT validate_frkk001_form_data(NEW.form_data) THEN
      RAISE EXCEPTION 'FR.KK.001 için form_data beklenen yapıda değil'
        USING ERRCODE = '22023';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_frkk001_form_data ON filled_forms;

CREATE TRIGGER trg_enforce_frkk001_form_data
BEFORE INSERT OR UPDATE ON filled_forms
FOR EACH ROW
EXECUTE FUNCTION enforce_frkk001_form_data();

COMMIT;
