package services

import (
	"context"
	"time"

	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/anomalyco/krone/internal/repositories/postgres"
)

type ExperienceService struct {
	repo         *postgres.ExperienceRepository
	identityRepo *postgres.IdentityRepository
}

func NewExperienceService(repo *postgres.ExperienceRepository, identityRepo *postgres.IdentityRepository) *ExperienceService {
	return &ExperienceService{repo: repo, identityRepo: identityRepo}
}

func (s *ExperienceService) GetIdentityID(ctx context.Context, userID string) (string, error) {
	identity, err := s.identityRepo.GetByUserID(ctx, userID)
	if err != nil {
		return "", err
	}
	return identity.ID, nil
}

func (s *ExperienceService) GetExperiences(ctx context.Context, identityID string) ([]*models.Experience, error) {
	return s.repo.GetByIdentity(ctx, identityID)
}

func (s *ExperienceService) CreateExperience(ctx context.Context, exp *models.Experience) error {
	exp.CreatedAt = time.Now()
	exp.UpdatedAt = time.Now()
	return s.repo.Create(ctx, exp)
}

func (s *ExperienceService) UpdateExperience(ctx context.Context, exp *models.Experience) error {
	exp.UpdatedAt = time.Now()
	return s.repo.Update(ctx, exp)
}

func (s *ExperienceService) DeleteExperience(ctx context.Context, id string) error {
	return s.repo.Delete(ctx, id)
}
