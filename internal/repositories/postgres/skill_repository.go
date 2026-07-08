package postgres

import (
	"context"

	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/google/uuid"
)

type SkillRepository struct {
	db *DB
}

func NewSkillRepository(db *DB) *SkillRepository {
	return &SkillRepository{db: db}
}

func (r *SkillRepository) Create(ctx context.Context, s *models.Skill) error {
	s.ID = uuid.New().String()
	_, err := r.db.Pool.Exec(ctx, 
		"INSERT INTO skills (id, identity_id, name, level, success_rate, time_investment, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)",
		s.ID, s.IdentityID, s.Name, s.Level, s.SuccessRate, s.TimeInvestment, s.CreatedAt, s.UpdatedAt,
	)
	return err
}

func (r *SkillRepository) GetByIdentity(ctx context.Context, identityID string) ([]*models.Skill, error) {
	rows, err := r.db.Pool.Query(ctx, 
		"SELECT id, identity_id, name, level, success_rate, time_investment, created_at, updated_at FROM skills WHERE identity_id = $1", 
		identityID,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var skills []*models.Skill
	for rows.Next() {
		var s models.Skill
		if err := rows.Scan(&s.ID, &s.IdentityID, &s.Name, &s.Level, &s.SuccessRate, &s.TimeInvestment, &s.CreatedAt, &s.UpdatedAt); err != nil {
			return nil, err
		}
		skills = append(skills, &s)
	}
	return skills, nil
}

func (r *SkillRepository) Update(ctx context.Context, s *models.Skill) error {
	_, err := r.db.Pool.Exec(ctx,
		"UPDATE skills SET name = $1, level = $2, success_rate = $3, time_investment = $4, updated_at = $5 WHERE id = $6",
		s.Name, s.Level, s.SuccessRate, s.TimeInvestment, s.UpdatedAt, s.ID,
	)
	return err
}

func (r *SkillRepository) Delete(ctx context.Context, id string) error {
	_, err := r.db.Pool.Exec(ctx, "DELETE FROM skills WHERE id = $1", id)
	return err
}
