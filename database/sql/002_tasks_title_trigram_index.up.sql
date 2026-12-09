CREATE INDEX CONCURRENTLY tasks_title_trgm_idx
  ON tasks USING gin (title gin_trgm_ops);
