package postgres

import (
	"context"
	"fmt"

	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v4"
)

type IdentityRepository struct {
	db *DB
}

func NewIdentityRepository(db *DB) *IdentityRepository {
	return &IdentityRepository{db: db}
}

func (r *IdentityRepository) Create(ctx context.Context, identity *models.Identity) error {
	identity.ID = uuid.New().String()
	_, err := r.db.Pool.Exec(ctx, 
		"INSERT INTO identities (id, user_id, blueprint, core_directives, active_goals, bio, title, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)",
		identity.ID, identity.UserID, identity.Blueprint, identity.CoreDirectives, identity.ActiveGoals, identity.Bio, identity.Title, identity.CreatedAt, identity.UpdatedAt,
	)
	return err
}

func (r *IdentityRepository) GetByUserID(ctx context.Context, userID string) (*models.Identity, error) {
	var identity models.Identity
	err := r.db.Pool.QueryRow(ctx, 
		"SELECT id, user_id, blueprint, core_directives, active_goals, bio, title, created_at, updated_at FROM identities WHERE user_id = $1", 
		userID,
	).Scan(&identity.ID, &identity.UserID, &identity.Blueprint, &identity.CoreDirectives, &identity.ActiveGoals, &identity.Bio, &identity.Title, &identity.CreatedAt, &identity.UpdatedAt)
	
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, fmt.Errorf("identity not found")
		}
		return nil, err
	}
	return &identity, nil
}

func (r *IdentityRepository) Update(ctx context.Context, identity *models.Identity) error {
	_, err := r.db.Pool.Exec(ctx, 
		"UPDATE identities SET blueprint = $1, core_directives = $2, active_goals = $3, bio = $4, title = $5, updated_at = $6 WHERE id = $7",
		identity.Blueprint, identity.CoreDirectives, identity.ActiveGoals, identity.Bio, identity.Title, identity.UpdatedAt, identity.ID,
	)
	return err
}
