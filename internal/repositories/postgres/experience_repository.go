package postgres

import (
	"context"

	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/google/uuid"
)

type ExperienceRepository struct {
	db *DB
}

func NewExperienceRepository(db *DB) *ExperienceRepository {
	return &ExperienceRepository{db: db}
}

func (r *ExperienceRepository) Create(ctx context.Context, exp *models.Experience) error {
	exp.ID = uuid.New().String()
	_, err := r.db.Pool.Exec(ctx, 
		"INSERT INTO experiences (id, identity_id, title, company, start_date, end_date, description, is_active, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)",
		exp.ID, exp.IdentityID, exp.Title, exp.Company, exp.StartDate, exp.EndDate, exp.Description, exp.IsActive, exp.CreatedAt, exp.UpdatedAt,
	)
	return err
}

func (r *ExperienceRepository) GetByIdentity(ctx context.Context, identityID string) ([]*models.Experience, error) {
	rows, err := r.db.Pool.Query(ctx, 
		"SELECT id, identity_id, title, company, start_date, end_date, description, is_active, created_at, updated_at FROM experiences WHERE identity_id = $1 ORDER BY created_at DESC", 
		identityID,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var experiences []*models.Experience
	for rows.Next() {
		var exp models.Experience
		if err := rows.Scan(&exp.ID, &exp.IdentityID, &exp.Title, &exp.Company, &exp.StartDate, &exp.EndDate, &exp.Description, &exp.IsActive, &exp.CreatedAt, &exp.UpdatedAt); err != nil {
			return nil, err
		}
		experiences = append(experiences, &exp)
	}
	return experiences, nil
}

func (r *ExperienceRepository) Update(ctx context.Context, exp *models.Experience) error {
	_, err := r.db.Pool.Exec(ctx,
		"UPDATE experiences SET title = $1, company = $2, start_date = $3, end_date = $4, description = $5, is_active = $6, updated_at = $7 WHERE id = $8",
		exp.Title, exp.Company, exp.StartDate, exp.EndDate, exp.Description, exp.IsActive, exp.UpdatedAt, exp.ID,
	)
	return err
}

func (r *ExperienceRepository) Delete(ctx context.Context, id string) error {
	_, err := r.db.Pool.Exec(ctx, "DELETE FROM experiences WHERE id = $1", id)
	return err
}
