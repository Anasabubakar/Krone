package services

import (
	"context"
	"time"

	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/anomalyco/krone/internal/repositories/postgres"
)

type EvidenceService struct {
	repo         *postgres.EvidenceRepository
	identityRepo *postgres.IdentityRepository
}

func NewEvidenceService(repo *postgres.EvidenceRepository, identityRepo *postgres.IdentityRepository) *EvidenceService {
	return &EvidenceService{repo: repo, identityRepo: identityRepo}
}

func (s *EvidenceService) GetIdentityID(ctx context.Context, userID string) (string, error) {
	identity, err := s.identityRepo.GetByUserID(ctx, userID)
	if err != nil {
		return "", err
	}
	return identity.ID, nil
}

func (s *EvidenceService) GetEvidence(ctx context.Context, identityID string) ([]*models.Evidence, error) {
	return s.repo.GetByIdentity(ctx, identityID)
}

func (s *EvidenceService) CreateEvidence(ctx context.Context, e *models.Evidence) error {
	e.CreatedAt = time.Now()
	e.UpdatedAt = time.Now()
	if e.Status == "" {
		e.Status = "pending"
	}
	return s.repo.Create(ctx, e)
}

func (s *EvidenceService) UpdateEvidence(ctx context.Context, e *models.Evidence) error {
	e.UpdatedAt = time.Now()
	return s.repo.Update(ctx, e)
}

func (s *EvidenceService) ApproveEvidence(ctx context.Context, id string) error {
	return s.repo.UpdateStatus(ctx, id, "approved")
}

func (s *EvidenceService) RejectEvidence(ctx context.Context, id string) error {
	return s.repo.UpdateStatus(ctx, id, "rejected")
}

func (s *EvidenceService) DeleteEvidence(ctx context.Context, id string) error {
	return s.repo.Delete(ctx, id)
}
