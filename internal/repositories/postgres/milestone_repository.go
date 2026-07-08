package postgres

import (
	"context"

	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/google/uuid"
)

type MilestoneRepository struct {
	db *DB
}

func NewMilestoneRepository(db *DB) *MilestoneRepository {
	return &MilestoneRepository{db: db}
}

func (r *MilestoneRepository) Create(ctx context.Context, m *models.Milestone) error {
	m.ID = uuid.New().String()
	_, err := r.db.Pool.Exec(ctx, 
		"INSERT INTO milestones (id, project_id, tag, title, description, is_completed, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)",
		m.ID, m.ProjectID, m.Tag, m.Title, m.Description, m.IsCompleted, m.CreatedAt, m.UpdatedAt,
	)
	return err
}

func (r *MilestoneRepository) GetByProject(ctx context.Context, projectID string) ([]*models.Milestone, error) {
	rows, err := r.db.Pool.Query(ctx, 
		"SELECT id, project_id, tag, title, description, is_completed, created_at, updated_at FROM milestones WHERE project_id = $1 ORDER BY created_at ASC", 
		projectID,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var milestones []*models.Milestone
	for rows.Next() {
		var m models.Milestone
		if err := rows.Scan(&m.ID, &m.ProjectID, &m.Tag, &m.Title, &m.Description, &m.IsCompleted, &m.CreatedAt, &m.UpdatedAt); err != nil {
			return nil, err
		}
		milestones = append(milestones, &m)
	}
	return milestones, nil
}

func (r *MilestoneRepository) Update(ctx context.Context, m *models.Milestone) error {
	_, err := r.db.Pool.Exec(ctx,
		"UPDATE milestones SET tag = $1, title = $2, description = $3, is_completed = $4, updated_at = $5 WHERE id = $6",
		m.Tag, m.Title, m.Description, m.IsCompleted, m.UpdatedAt, m.ID,
	)
	return err
}

func (r *MilestoneRepository) Delete(ctx context.Context, id string) error {
	_, err := r.db.Pool.Exec(ctx, "DELETE FROM milestones WHERE id = $1", id)
	return err
}
