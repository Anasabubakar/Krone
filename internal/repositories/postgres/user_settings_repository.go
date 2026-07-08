package postgres

import (
	"context"

	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v4"
)

type UserSettingsRepository struct {
	db *DB
}

func NewUserSettingsRepository(db *DB) *UserSettingsRepository {
	return &UserSettingsRepository{db: db}
}

func (r *UserSettingsRepository) GetByUser(ctx context.Context, userID string) (*models.UserSettings, error) {
	var s models.UserSettings
	err := r.db.Pool.QueryRow(ctx,
		"SELECT id, user_id, preferences, created_at, updated_at FROM user_settings WHERE user_id = $1",
		userID,
	).Scan(&s.ID, &s.UserID, &s.Preferences, &s.CreatedAt, &s.UpdatedAt)

	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}
	return &s, nil
}

func (r *UserSettingsRepository) Upsert(ctx context.Context, s *models.UserSettings) error {
	s.ID = uuid.New().String()
	_, err := r.db.Pool.Exec(ctx,
		"INSERT INTO user_settings (id, user_id, preferences, created_at, updated_at) VALUES ($1, $2, $3, $4, $5) ON CONFLICT(user_id) DO UPDATE SET preferences = $3, updated_at = $5",
		s.ID, s.UserID, s.Preferences, s.CreatedAt, s.UpdatedAt,
	)
	return err
}
