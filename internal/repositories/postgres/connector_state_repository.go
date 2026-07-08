package postgres

import (
	"context"

	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v4"
)

type ConnectorStateRepository struct {
	db *DB
}

func NewConnectorStateRepository(db *DB) *ConnectorStateRepository {
	return &ConnectorStateRepository{db: db}
}

func (r *ConnectorStateRepository) GetByUser(ctx context.Context, userID string) ([]*models.ConnectorState, error) {
	rows, err := r.db.Pool.Query(ctx,
		"SELECT id, user_id, provider, status, last_synced_at, error_message, created_at, updated_at FROM connector_states WHERE user_id = $1 ORDER BY provider ASC",
		userID,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var states []*models.ConnectorState
	for rows.Next() {
		var cs models.ConnectorState
		if err := rows.Scan(&cs.ID, &cs.UserID, &cs.Provider, &cs.Status, &cs.LastSyncedAt, &cs.ErrorMessage, &cs.CreatedAt, &cs.UpdatedAt); err != nil {
			return nil, err
		}
		states = append(states, &cs)
	}
	return states, nil
}

func (r *ConnectorStateRepository) GetByUserAndProvider(ctx context.Context, userID, provider string) (*models.ConnectorState, error) {
	var cs models.ConnectorState
	err := r.db.Pool.QueryRow(ctx,
		"SELECT id, user_id, provider, status, last_synced_at, error_message, created_at, updated_at FROM connector_states WHERE user_id = $1 AND provider = $2",
		userID, provider,
	).Scan(&cs.ID, &cs.UserID, &cs.Provider, &cs.Status, &cs.LastSyncedAt, &cs.ErrorMessage, &cs.CreatedAt, &cs.UpdatedAt)

	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}
	return &cs, nil
}

func (r *ConnectorStateRepository) Upsert(ctx context.Context, cs *models.ConnectorState) error {
	cs.ID = uuid.New().String()
	_, err := r.db.Pool.Exec(ctx,
		"INSERT INTO connector_states (id, user_id, provider, status, last_synced_at, error_message, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT(user_id, provider) DO UPDATE SET status = $4, last_synced_at = $5, error_message = $6, updated_at = $8",
		cs.ID, cs.UserID, cs.Provider, cs.Status, cs.LastSyncedAt, cs.ErrorMessage, cs.CreatedAt, cs.UpdatedAt,
	)
	return err
}
