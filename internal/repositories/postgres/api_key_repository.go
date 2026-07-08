package postgres

import (
	"context"
	"fmt"
	"time"

	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v4"
)

type APIKeyRepository struct {
	db *DB
}

func NewAPIKeyRepository(db *DB) *APIKeyRepository {
	return &APIKeyRepository{db: db}
}

func (r *APIKeyRepository) Create(ctx context.Context, key *models.APIKey) error {
	key.ID = uuid.New().String()
	_, err := r.db.Pool.Exec(ctx, 
		"INSERT INTO api_keys (id, user_id, key, name, expires_at, created_at) VALUES ($1, $2, $3, $4, $5, $6)",
		key.ID, key.UserID, key.Key, key.Name, key.ExpiresAt, key.CreatedAt,
	)
	return err
}

func (r *APIKeyRepository) GetByKey(ctx context.Context, key string) (*models.APIKey, error) {
	var k models.APIKey
	err := r.db.Pool.QueryRow(ctx, 
		"SELECT id, user_id, key, name, expires_at, created_at, last_used_at FROM api_keys WHERE key = $1", 
		key,
	).Scan(&k.ID, &k.UserID, &k.Key, &k.Name, &k.ExpiresAt, &k.CreatedAt, &k.LastUsedAt)
	
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, fmt.Errorf("api key not found")
		}
		return nil, err
	}
	return &k, nil
}

func (r *APIKeyRepository) UpdateLastUsed(ctx context.Context, id string) error {
	_, err := r.db.Pool.Exec(ctx, "UPDATE api_keys SET last_used_at = $1 WHERE id = $2", time.Now(), id)
	return err
}
