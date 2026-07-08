package postgres

import (
	"context"

	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/google/uuid"
)

type NotificationRepository struct {
	db *DB
}

func NewNotificationRepository(db *DB) *NotificationRepository {
	return &NotificationRepository{db: db}
}

func (r *NotificationRepository) Create(ctx context.Context, n *models.Notification) error {
	n.ID = uuid.New().String()
	_, err := r.db.Pool.Exec(ctx,
		"INSERT INTO notifications (id, user_id, title, message, type, is_read, link, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)",
		n.ID, n.UserID, n.Title, n.Message, n.Type, n.IsRead, n.Link, n.CreatedAt,
	)
	return err
}

func (r *NotificationRepository) GetByUser(ctx context.Context, userID string) ([]*models.Notification, error) {
	rows, err := r.db.Pool.Query(ctx,
		"SELECT id, user_id, title, message, type, is_read, link, created_at FROM notifications WHERE user_id = $1 ORDER BY created_at DESC",
		userID,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var notifications []*models.Notification
	for rows.Next() {
		var n models.Notification
		if err := rows.Scan(&n.ID, &n.UserID, &n.Title, &n.Message, &n.Type, &n.IsRead, &n.Link, &n.CreatedAt); err != nil {
			return nil, err
		}
		notifications = append(notifications, &n)
	}
	return notifications, nil
}

func (r *NotificationRepository) MarkRead(ctx context.Context, id string) error {
	_, err := r.db.Pool.Exec(ctx,
		"UPDATE notifications SET is_read = true WHERE id = $1",
		id,
	)
	return err
}

func (r *NotificationRepository) MarkAllRead(ctx context.Context, userID string) error {
	_, err := r.db.Pool.Exec(ctx,
		"UPDATE notifications SET is_read = true WHERE user_id = $1",
		userID,
	)
	return err
}

func (r *NotificationRepository) Delete(ctx context.Context, id string) error {
	_, err := r.db.Pool.Exec(ctx,
		"DELETE FROM notifications WHERE id = $1",
		id,
	)
	return err
}
