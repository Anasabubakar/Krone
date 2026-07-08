package services

import (
	"context"
	"time"

	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/anomalyco/krone/internal/repositories/postgres"
)

type SkillService struct {
	repo         *postgres.SkillRepository
	identityRepo *postgres.IdentityRepository
}

func NewSkillService(repo *postgres.SkillRepository, identityRepo *postgres.IdentityRepository) *SkillService {
	return &SkillService{repo: repo, identityRepo: identityRepo}
}

func (s *SkillService) GetIdentityID(ctx context.Context, userID string) (string, error) {
	identity, err := s.identityRepo.GetByUserID(ctx, userID)
	if err != nil {
		return "", err
	}
	return identity.ID, nil
}

func (s *SkillService) GetSkills(ctx context.Context, identityID string) ([]*models.Skill, error) {
	return s.repo.GetByIdentity(ctx, identityID)
}

func (s *SkillService) CreateSkill(ctx context.Context, skill *models.Skill) error {
	skill.CreatedAt = time.Now()
	skill.UpdatedAt = time.Now()
	if skill.Level == "" {
		skill.Level = "beginner"
	}
	return s.repo.Create(ctx, skill)
}

func (s *SkillService) UpdateSkill(ctx context.Context, skill *models.Skill) error {
	skill.UpdatedAt = time.Now()
	return s.repo.Update(ctx, skill)
}

func (s *SkillService) DeleteSkill(ctx context.Context, id string) error {
	return s.repo.Delete(ctx, id)
}
