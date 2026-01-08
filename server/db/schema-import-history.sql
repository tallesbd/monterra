-- Schema de Histórico de Importações
-- Manual Deluxe - Rastreabilidade de Importações em Massa

-- Enum de status de importação
CREATE TYPE import_status AS ENUM ('pending', 'processing', 'completed', 'failed', 'partial');

-- Enum de tipo de recurso importado
CREATE TYPE import_resource_type AS ENUM ('tickets', 'pathologies', 'asbuilt', 'maintenances');

-- Tabela de histórico de importações
CREATE TABLE IF NOT EXISTS import_history (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE SET NULL,
  resource_type import_resource_type NOT NULL,
  status import_status DEFAULT 'pending',
  filename VARCHAR(255),
  file_size INTEGER,
  file_hash VARCHAR(64),
  total_records INTEGER DEFAULT 0,
  successful_records INTEGER DEFAULT 0,
  warning_records INTEGER DEFAULT 0,
  error_records INTEGER DEFAULT 0,
  duration_ms INTEGER,
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  error_message TEXT,
  metadata JSONB,
  CONSTRAINT valid_counts CHECK (
    total_records = successful_records + warning_records + error_records
  )
);

-- Tabela de detalhes de erros de importação
CREATE TABLE IF NOT EXISTS import_errors (
  id SERIAL PRIMARY KEY,
  import_id INTEGER NOT NULL REFERENCES import_history(id) ON DELETE CASCADE,
  line_number INTEGER NOT NULL,
  field_name VARCHAR(100),
  error_message TEXT NOT NULL,
  row_data JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_import_history_user_id ON import_history(user_id);
CREATE INDEX IF NOT EXISTS idx_import_history_resource_type ON import_history(resource_type);
CREATE INDEX IF NOT EXISTS idx_import_history_status ON import_history(status);
CREATE INDEX IF NOT EXISTS idx_import_history_started_at ON import_history(started_at);
CREATE INDEX IF NOT EXISTS idx_import_errors_import_id ON import_errors(import_id);

-- Função para iniciar importação
CREATE OR REPLACE FUNCTION start_import(
  p_user_id INTEGER,
  p_resource_type import_resource_type,
  p_filename VARCHAR(255),
  p_file_size INTEGER,
  p_file_hash VARCHAR(64),
  p_total_records INTEGER,
  p_metadata JSONB DEFAULT NULL
)
RETURNS INTEGER AS $$
DECLARE
  v_import_id INTEGER;
BEGIN
  INSERT INTO import_history (
    user_id,
    resource_type,
    status,
    filename,
    file_size,
    file_hash,
    total_records,
    metadata,
    started_at
  )
  VALUES (
    p_user_id,
    p_resource_type,
    'processing',
    p_filename,
    p_file_size,
    p_file_hash,
    p_total_records,
    p_metadata,
    CURRENT_TIMESTAMP
  )
  RETURNING id INTO v_import_id;
  
  RETURN v_import_id;
END;
$$ LANGUAGE plpgsql;

-- Função para finalizar importação
CREATE OR REPLACE FUNCTION complete_import(
  p_import_id INTEGER,
  p_successful INTEGER,
  p_warnings INTEGER,
  p_errors INTEGER,
  p_duration_ms INTEGER,
  p_error_message TEXT DEFAULT NULL
)
RETURNS VOID AS $$
DECLARE
  v_status import_status;
BEGIN
  -- Determinar status final
  IF p_errors > 0 AND p_successful = 0 THEN
    v_status := 'failed';
  ELSIF p_errors > 0 AND p_successful > 0 THEN
    v_status := 'partial';
  ELSE
    v_status := 'completed';
  END IF;
  
  -- Atualizar registro
  UPDATE import_history
  SET
    status = v_status,
    successful_records = p_successful,
    warning_records = p_warnings,
    error_records = p_errors,
    duration_ms = p_duration_ms,
    completed_at = CURRENT_TIMESTAMP,
    error_message = p_error_message
  WHERE id = p_import_id;
END;
$$ LANGUAGE plpgsql;

-- Função para registrar erro de importação
CREATE OR REPLACE FUNCTION log_import_error(
  p_import_id INTEGER,
  p_line_number INTEGER,
  p_field_name VARCHAR(100),
  p_error_message TEXT,
  p_row_data JSONB DEFAULT NULL
)
RETURNS INTEGER AS $$
DECLARE
  v_error_id INTEGER;
BEGIN
  INSERT INTO import_errors (
    import_id,
    line_number,
    field_name,
    error_message,
    row_data
  )
  VALUES (
    p_import_id,
    p_line_number,
    p_field_name,
    p_error_message,
    p_row_data
  )
  RETURNING id INTO v_error_id;
  
  RETURN v_error_id;
END;
$$ LANGUAGE plpgsql;

-- View para estatísticas de importação por usuário
CREATE OR REPLACE VIEW import_stats_by_user AS
SELECT
  u.id AS user_id,
  u.name AS user_name,
  u.email AS user_email,
  ih.resource_type,
  COUNT(*) AS total_imports,
  SUM(ih.total_records) AS total_records,
  SUM(ih.successful_records) AS total_successful,
  SUM(ih.error_records) AS total_errors,
  AVG(ih.duration_ms) AS avg_duration_ms,
  MAX(ih.started_at) AS last_import_at
FROM import_history ih
JOIN users u ON ih.user_id = u.id
GROUP BY u.id, u.name, u.email, ih.resource_type;

-- View para importações recentes
CREATE OR REPLACE VIEW recent_imports AS
SELECT
  ih.id,
  ih.user_id,
  u.name AS user_name,
  ih.resource_type,
  ih.status,
  ih.filename,
  ih.total_records,
  ih.successful_records,
  ih.error_records,
  ih.duration_ms,
  ih.started_at,
  ih.completed_at,
  CASE
    WHEN ih.error_records > 0 THEN
      (SELECT COUNT(*) FROM import_errors WHERE import_id = ih.id)
    ELSE 0
  END AS error_count
FROM import_history ih
LEFT JOIN users u ON ih.user_id = u.id
ORDER BY ih.started_at DESC
LIMIT 100;

-- Comentários para documentação
COMMENT ON TABLE import_history IS 'Histórico completo de todas as importações realizadas';
COMMENT ON TABLE import_errors IS 'Detalhes dos erros ocorridos durante importações';
COMMENT ON FUNCTION start_import IS 'Inicia uma nova importação e retorna o ID';
COMMENT ON FUNCTION complete_import IS 'Finaliza uma importação com estatísticas';
COMMENT ON FUNCTION log_import_error IS 'Registra um erro específico de importação';
COMMENT ON VIEW import_stats_by_user IS 'Estatísticas agregadas de importações por usuário';
COMMENT ON VIEW recent_imports IS 'Últimas 100 importações realizadas no sistema';
