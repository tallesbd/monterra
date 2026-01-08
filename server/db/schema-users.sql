-- Schema de Gestão de Usuários e Permissões
-- Manual Deluxe - Sistema de Controle de Acesso

-- Enum de roles de usuário
CREATE TYPE user_role AS ENUM ('master', 'manager', 'technician', 'owner', 'builder');

-- Enum de status de aprovação
CREATE TYPE approval_status AS ENUM ('pending', 'approved', 'rejected');

-- Tabela de roles de usuários
CREATE TABLE IF NOT EXISTS user_roles (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role user_role NOT NULL,
  assigned_by INTEGER REFERENCES users(id),
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE,
  UNIQUE(user_id, role)
);

-- Tabela de aprovação de gestores
CREATE TABLE IF NOT EXISTS manager_approvals (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  requested_role user_role NOT NULL,
  status approval_status DEFAULT 'pending',
  requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reviewed_by INTEGER REFERENCES users(id),
  reviewed_at TIMESTAMP,
  rejection_reason TEXT,
  UNIQUE(user_id, requested_role, status)
);

-- Tabela de log de acesso
CREATE TABLE IF NOT EXISTS access_logs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  resource VARCHAR(100),
  resource_id INTEGER,
  ip_address VARCHAR(45),
  user_agent TEXT,
  details JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role ON user_roles(role);
CREATE INDEX IF NOT EXISTS idx_manager_approvals_status ON manager_approvals(status);
CREATE INDEX IF NOT EXISTS idx_access_logs_user_id ON access_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_access_logs_action ON access_logs(action);
CREATE INDEX IF NOT EXISTS idx_access_logs_created_at ON access_logs(created_at);

-- Função para verificar se usuário é master
CREATE OR REPLACE FUNCTION is_master(p_user_id INTEGER)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = p_user_id
    AND role = 'master'
    AND is_active = TRUE
  );
END;
$$ LANGUAGE plpgsql;

-- Função para verificar se usuário tem role específica
CREATE OR REPLACE FUNCTION has_role(p_user_id INTEGER, p_role user_role)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = p_user_id
    AND role = p_role
    AND is_active = TRUE
  );
END;
$$ LANGUAGE plpgsql;

-- Função para registrar log de acesso
CREATE OR REPLACE FUNCTION log_access(
  p_user_id INTEGER,
  p_action VARCHAR(100),
  p_resource VARCHAR(100) DEFAULT NULL,
  p_resource_id INTEGER DEFAULT NULL,
  p_ip_address VARCHAR(45) DEFAULT NULL,
  p_user_agent TEXT DEFAULT NULL,
  p_details JSONB DEFAULT NULL
)
RETURNS INTEGER AS $$
DECLARE
  v_log_id INTEGER;
BEGIN
  INSERT INTO access_logs (user_id, action, resource, resource_id, ip_address, user_agent, details)
  VALUES (p_user_id, p_action, p_resource, p_resource_id, p_ip_address, p_user_agent, p_details)
  RETURNING id INTO v_log_id;
  
  RETURN v_log_id;
END;
$$ LANGUAGE plpgsql;

-- Trigger para registrar aprovações automaticamente
CREATE OR REPLACE FUNCTION trigger_log_approval()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status != OLD.status THEN
    PERFORM log_access(
      NEW.reviewed_by,
      'manager_approval_' || NEW.status,
      'manager_approvals',
      NEW.id,
      NULL,
      NULL,
      jsonb_build_object(
        'user_id', NEW.user_id,
        'role', NEW.requested_role,
        'old_status', OLD.status,
        'new_status', NEW.status
      )
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER log_manager_approval
AFTER UPDATE ON manager_approvals
FOR EACH ROW
EXECUTE FUNCTION trigger_log_approval();

-- Inserir usuário master inicial (apenas se não existir)
DO $$
DECLARE
  v_master_user_id INTEGER;
BEGIN
  -- Buscar ou criar usuário master
  SELECT id INTO v_master_user_id FROM users WHERE email = 'master@manualdeluxe.com' LIMIT 1;
  
  IF v_master_user_id IS NULL THEN
    INSERT INTO users (name, email, password_hash, created_at)
    VALUES ('Master Admin', 'master@manualdeluxe.com', 'CHANGE_ME', CURRENT_TIMESTAMP)
    RETURNING id INTO v_master_user_id;
  END IF;
  
  -- Atribuir role master (se não existir)
  INSERT INTO user_roles (user_id, role, assigned_by, is_active)
  VALUES (v_master_user_id, 'master', v_master_user_id, TRUE)
  ON CONFLICT (user_id, role) DO NOTHING;
  
  RAISE NOTICE 'Master user configured: ID %', v_master_user_id;
END $$;

-- Comentários para documentação
COMMENT ON TABLE user_roles IS 'Armazena as roles (papéis) atribuídas a cada usuário';
COMMENT ON TABLE manager_approvals IS 'Controla aprovações de gestores pelo usuário master';
COMMENT ON TABLE access_logs IS 'Registra todas as ações realizadas no sistema para auditoria';
COMMENT ON FUNCTION is_master IS 'Verifica se um usuário possui role de master';
COMMENT ON FUNCTION has_role IS 'Verifica se um usuário possui uma role específica';
COMMENT ON FUNCTION log_access IS 'Registra um log de acesso no sistema';
