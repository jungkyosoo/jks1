-- Categories table
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#94a3b8',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Events table
CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  date DATE NOT NULL,
  start_time TEXT NOT NULL DEFAULT '09:00',
  end_time TEXT NOT NULL DEFAULT '10:00',
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  memo TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Index for fast date lookup
CREATE INDEX IF NOT EXISTS idx_events_date ON events(date);

-- Insert default categories
INSERT INTO categories (id, name, color) VALUES
  ('00000000-0000-0000-0000-000000000001', '업무', '#0ea5e9'),
  ('00000000-0000-0000-0000-000000000002', '개인', '#a855f7'),
  ('00000000-0000-0000-0000-000000000003', '미팅', '#ff5733'),
  ('00000000-0000-0000-0000-000000000004', '건강', '#14b8a6'),
  ('00000000-0000-0000-0000-000000000005', '공부', '#f59e0b')
ON CONFLICT (id) DO NOTHING;

-- Enable RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- Public read/write policies (no auth required for this app)
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow public read categories') THEN
    CREATE POLICY "Allow public read categories" ON categories FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow public insert categories') THEN
    CREATE POLICY "Allow public insert categories" ON categories FOR INSERT WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow public update categories') THEN
    CREATE POLICY "Allow public update categories" ON categories FOR UPDATE USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow public delete categories') THEN
    CREATE POLICY "Allow public delete categories" ON categories FOR DELETE USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow public read events') THEN
    CREATE POLICY "Allow public read events" ON events FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow public insert events') THEN
    CREATE POLICY "Allow public insert events" ON events FOR INSERT WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow public update events') THEN
    CREATE POLICY "Allow public update events" ON events FOR UPDATE USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow public delete events') THEN
    CREATE POLICY "Allow public delete events" ON events FOR DELETE USING (true);
  END IF;
END $$;
