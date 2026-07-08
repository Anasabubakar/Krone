package services

import (
	"context"
	"time"

	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/anomalyco/krone/internal/repositories/postgres"
)

type ProjectService struct {
	repo          *postgres.ProjectRepository
	milestoneRepo *postgres.MilestoneRepository
	evidenceRepo  *postgres.EvidenceRepository
	identityRepo  *postgres.IdentityRepository
}

func NewProjectService(p *postgres.ProjectRepository, m *postgres.MilestoneRepository, e *postgres.EvidenceRepository, i *postgres.IdentityRepository) *ProjectService {
	return &ProjectService{
		repo:          p,
		milestoneRepo: m,
		evidenceRepo:  e,
		identityRepo:  i,
	}
}

func (s *ProjectService) GetIdentityID(ctx context.Context, userID string) (string, error) {
	identity, err := s.identityRepo.GetByUserID(ctx, userID)
	if err != nil {
		return "", err
	}
	return identity.ID, nil
}

func (s *ProjectService) CreateProject(ctx context.Context, project *models.Project) error {
	project.CreatedAt = time.Now()
	project.UpdatedAt = time.Now()
	if project.Status == "" {
		project.Status = "active"
	}
	return s.repo.Create(ctx, project)
}

func (s *ProjectService) GetProjects(ctx context.Context, identityID string) ([]*models.Project, error) {
	return s.repo.GetByIdentity(ctx, identityID)
}

func (s *ProjectService) GetProject(ctx context.Context, id string) (*models.Project, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *ProjectService) UpdateProject(ctx context.Context, project *models.Project) error {
	project.UpdatedAt = time.Now()
	return s.repo.Update(ctx, project)
}

func (s *ProjectService) DeleteProject(ctx context.Context, id string) error {
	return s.repo.Delete(ctx, id)
}

func (s *ProjectService) CreateMilestone(ctx context.Context, milestone *models.Milestone) error {
	milestone.CreatedAt = time.Now()
	milestone.UpdatedAt = time.Now()
	return s.milestoneRepo.Create(ctx, milestone)
}

func (s *ProjectService) GetMilestones(ctx context.Context, projectID string) ([]*models.Milestone, error) {
	return s.milestoneRepo.GetByProject(ctx, projectID)
}

func (s *ProjectService) GetProjectDetails(ctx context.Context, projectID string) (map[string]interface{}, error) {
	project, err := s.repo.GetByID(ctx, projectID)
	if err != nil {
		return nil, err
	}

	milestones, err := s.milestoneRepo.GetByProject(ctx, projectID)
	if err != nil {
		return nil, err
	}

	evidence, err := s.evidenceRepo.GetByProject(ctx, projectID)
	if err != nil {
		return nil, err
	}

	return map[string]interface{}{
		"project":    project,
		"milestones": milestones,
		"evidence":   evidence,
	}, nil
}

func (s *ProjectService) AddEvidence(ctx context.Context, projectID string, evidence *models.Evidence) error {
	evidence.ProjectID = projectID
	evidence.CreatedAt = time.Now()
	evidence.UpdatedAt = time.Now()
	return s.evidenceRepo.Create(ctx, evidence)
}
