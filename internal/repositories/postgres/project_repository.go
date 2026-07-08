package postgres

import (
	"context"
	"fmt"

	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v4"
)

type ProjectRepository struct {
	db *DB
}

func NewProjectRepository(db *DB) *ProjectRepository {
	return &ProjectRepository{db: db}
}

func (r *ProjectRepository) Create(ctx context.Context, project *models.Project) error {
	project.ID = uuid.New().String()
	_, err := r.db.Pool.Exec(ctx, 
		"INSERT INTO projects (id, identity_id, title, description, status, start_date, target_date, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)",
		project.ID, project.IdentityID, project.Title, project.Description, project.Status, project.StartDate, project.TargetDate, project.CreatedAt, project.UpdatedAt,
	)
	return err
}

func (r *ProjectRepository) GetByIdentity(ctx context.Context, identityID string) ([]*models.Project, error) {
	rows, err := r.db.Pool.Query(ctx, 
		"SELECT id, identity_id, title, description, status, start_date, target_date, created_at, updated_at FROM projects WHERE identity_id = $1", 
		identityID,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var projects []*models.Project
	for rows.Next() {
		var p models.Project
		if err := rows.Scan(&p.ID, &p.IdentityID, &p.Title, &p.Description, &p.Status, &p.StartDate, &p.TargetDate, &p.CreatedAt, &p.UpdatedAt); err != nil {
			return nil, err
		}
		projects = append(projects, &p)
	}
	return projects, nil
}

func (r *ProjectRepository) GetByID(ctx context.Context, id string) (*models.Project, error) {
	var p models.Project
	err := r.db.Pool.QueryRow(ctx, 
		"SELECT id, identity_id, title, description, status, start_date, target_date, created_at, updated_at FROM projects WHERE id = $1", 
		id,
	).Scan(&p.ID, &p.IdentityID, &p.Title, &p.Description, &p.Status, &p.StartDate, &p.TargetDate, &p.CreatedAt, &p.UpdatedAt)
	
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, fmt.Errorf("project not found")
		}
		return nil, err
	}
	return &p, nil
}

func (r *ProjectRepository) Update(ctx context.Context, p *models.Project) error {
	_, err := r.db.Pool.Exec(ctx,
		"UPDATE projects SET title = $1, description = $2, status = $3, start_date = $4, target_date = $5, updated_at = $6 WHERE id = $7",
		p.Title, p.Description, p.Status, p.StartDate, p.TargetDate, p.UpdatedAt, p.ID,
	)
	return err
}

func (r *ProjectRepository) Delete(ctx context.Context, id string) error {
	_, err := r.db.Pool.Exec(ctx, "DELETE FROM projects WHERE id = $1", id)
	return err
}
