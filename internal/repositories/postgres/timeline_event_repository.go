package postgres

import (
	"context"

	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/google/uuid"
)

type TimelineEventRepository struct {
	db *DB
}

func NewTimelineEventRepository(db *DB) *TimelineEventRepository {
	return &TimelineEventRepository{db: db}
}

func (r *TimelineEventRepository) Create(ctx context.Context, e *models.TimelineEvent) error {
	e.ID = uuid.New().String()
	_, err := r.db.Pool.Exec(ctx,
		"INSERT INTO timeline_events (id, identity_id, title, description, event_type, event_date, metadata, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)",
		e.ID, e.IdentityID, e.Title, e.Description, e.EventType, e.EventDate, e.Metadata, e.CreatedAt, e.UpdatedAt,
	)
	return err
}

func (r *TimelineEventRepository) GetByIdentity(ctx context.Context, identityID string) ([]*models.TimelineEvent, error) {
	rows, err := r.db.Pool.Query(ctx,
		"SELECT id, identity_id, title, description, event_type, event_date, metadata, created_at, updated_at FROM timeline_events WHERE identity_id = $1 ORDER BY event_date DESC",
		identityID,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var events []*models.TimelineEvent
	for rows.Next() {
		var e models.TimelineEvent
		if err := rows.Scan(&e.ID, &e.IdentityID, &e.Title, &e.Description, &e.EventType, &e.EventDate, &e.Metadata, &e.CreatedAt, &e.UpdatedAt); err != nil {
			return nil, err
		}
		events = append(events, &e)
	}
	return events, nil
}

func (r *TimelineEventRepository) Update(ctx context.Context, e *models.TimelineEvent) error {
	_, err := r.db.Pool.Exec(ctx,
		"UPDATE timeline_events SET title = $2, description = $3, event_type = $4, event_date = $5, metadata = $6, updated_at = $7 WHERE id = $1",
		e.ID, e.Title, e.Description, e.EventType, e.EventDate, e.Metadata, e.UpdatedAt,
	)
	return err
}

func (r *TimelineEventRepository) Delete(ctx context.Context, id string) error {
	_, err := r.db.Pool.Exec(ctx,
		"DELETE FROM timeline_events WHERE id = $1",
		id,
	)
	return err
}
