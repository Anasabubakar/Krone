package postgres

import (
	"context"
	"fmt"

	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v4"
)

type SessionRepository struct {
	db *DB
}

func NewSessionRepository(db *DB) *SessionRepository {
	return &SessionRepository{db: db}
}

func (r *SessionRepository) Create(ctx context.Context, s *models.Session) error {
	s.ID = uuid.New().String()
	_, err := r.db.Pool.Exec(ctx, 
		"INSERT INTO sessions (id, user_id, token, expires_at, user_agent, ip_address, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7)",
		s.ID, s.UserID, s.Token, s.ExpiresAt, s.UserAgent, s.IPAddress, s.CreatedAt,
	)
	return err
}

func (r *SessionRepository) GetByToken(ctx context.Context, token string) (*models.Session, error) {
	var s models.Session
	err := r.db.Pool.QueryRow(ctx, 
		"SELECT id, user_id, token, expires_at, user_agent, ip_address, created_at FROM sessions WHERE token = $1", 
		token,
	).Scan(&s.ID, &s.UserID, &s.Token, &s.ExpiresAt, &s.UserAgent, &s.IPAddress, &s.CreatedAt)
	
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, fmt.Errorf("session not found")
		}
		return nil, err
	}
	return &s, nil
}

func (r *SessionRepository) Delete(ctx context.Context, id string) error {
	_, err := r.db.Pool.Exec(ctx, "DELETE FROM sessions WHERE id = $1", id)
	return err
}

func (r *SessionRepository) DeleteByToken(ctx context.Context, token string) error {
	_, err := r.db.Pool.Exec(ctx, "DELETE FROM sessions WHERE token = $1", token)
	return err
}
