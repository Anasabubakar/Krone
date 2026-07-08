package postgres

import (
	"context"
	"fmt"

	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v4"
)

type OAuthAccountRepository struct {
	db *DB
}

func NewOAuthAccountRepository(db *DB) *OAuthAccountRepository {
	return &OAuthAccountRepository{db: db}
}

func (r *OAuthAccountRepository) Create(ctx context.Context, acc *models.OAuthAccount) error {
	acc.ID = uuid.New().String()
	_, err := r.db.Pool.Exec(ctx, 
		"INSERT INTO oauth_accounts (id, user_id, provider, provider_id, access_token, refresh_token, expires_at, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)",
		acc.ID, acc.UserID, acc.Provider, acc.ProviderID, acc.AccessToken, acc.RefreshToken, acc.ExpiresAt, acc.CreatedAt, acc.UpdatedAt,
	)
	return err
}

func (r *OAuthAccountRepository) GetByProviderAndID(ctx context.Context, provider, providerID string) (*models.OAuthAccount, error) {
	var acc models.OAuthAccount
	err := r.db.Pool.QueryRow(ctx, 
		"SELECT id, user_id, provider, provider_id, access_token, refresh_token, expires_at, created_at, updated_at FROM oauth_accounts WHERE provider = $1 AND provider_id = $2", 
		provider, providerID,
	).Scan(&acc.ID, &acc.UserID, &acc.Provider, &acc.ProviderID, &acc.AccessToken, &acc.RefreshToken, &acc.ExpiresAt, &acc.CreatedAt, &acc.UpdatedAt)
	
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, fmt.Errorf("oauth account not found")
		}
		return nil, err
	}
	return &acc, nil
}
