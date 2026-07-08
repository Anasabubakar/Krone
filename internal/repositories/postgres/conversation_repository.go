package postgres

import (
	"context"
	"fmt"

	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v4"
)

type ConversationRepository struct {
	db *DB
}

func NewConversationRepository(db *DB) *ConversationRepository {
	return &ConversationRepository{db: db}
}

func (r *ConversationRepository) Create(ctx context.Context, conv *models.Conversation) error {
	conv.ID = uuid.New().String()
	_, err := r.db.Pool.Exec(ctx,
		"INSERT INTO conversations (id, user_id, title, created_at, updated_at) VALUES ($1, $2, $3, $4, $5)",
		conv.ID, conv.UserID, conv.Title, conv.CreatedAt, conv.UpdatedAt,
	)
	return err
}

func (r *ConversationRepository) GetByUser(ctx context.Context, userID string) ([]*models.Conversation, error) {
	rows, err := r.db.Pool.Query(ctx,
		"SELECT id, user_id, title, created_at, updated_at FROM conversations WHERE user_id = $1 ORDER BY updated_at DESC",
		userID,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var conversations []*models.Conversation
	for rows.Next() {
		var c models.Conversation
		if err := rows.Scan(&c.ID, &c.UserID, &c.Title, &c.CreatedAt, &c.UpdatedAt); err != nil {
			return nil, err
		}
		conversations = append(conversations, &c)
	}
	return conversations, nil
}

func (r *ConversationRepository) GetByID(ctx context.Context, id string) (*models.Conversation, error) {
	var c models.Conversation
	err := r.db.Pool.QueryRow(ctx,
		"SELECT id, user_id, title, created_at, updated_at FROM conversations WHERE id = $1",
		id,
	).Scan(&c.ID, &c.UserID, &c.Title, &c.CreatedAt, &c.UpdatedAt)

	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, fmt.Errorf("conversation not found")
		}
		return nil, err
	}
	return &c, nil
}

func (r *ConversationRepository) UpdateTitle(ctx context.Context, id string, title string) error {
	_, err := r.db.Pool.Exec(ctx,
		"UPDATE conversations SET title = $2, updated_at = NOW() WHERE id = $1",
		id, title,
	)
	return err
}

func (r *ConversationRepository) Delete(ctx context.Context, id string) error {
	_, err := r.db.Pool.Exec(ctx,
		"DELETE FROM conversations WHERE id = $1",
		id,
	)
	return err
}
