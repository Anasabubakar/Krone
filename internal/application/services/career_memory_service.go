package services

import (
	"context"

	"github.com/anomalyco/krone/internal/repositories/neo4j"
)

type CareerMemoryService struct {
	graphRepo *neo4j.MemoryRepository
}

func NewCareerMemoryService(repo *neo4j.MemoryRepository) *CareerMemoryService {
	return &CareerMemoryService{graphRepo: repo}
}

func (s *CareerMemoryService) SyncProjectToGraph(ctx context.Context, projectID, title, description string) error {
	// Create project node
	err := s.graphRepo.CreateNode(ctx, "Project", title, "Project Node", map[string]interface{}{
		"id": projectID,
		"description": description,
	})
	if err != nil {
		return err
	}

	return nil
}

func (s *CareerMemoryService) GetKnowledgeGraph(ctx context.Context, nodeName string) (map[string]interface{}, error) {
	return s.graphRepo.GetNodeWithConnections(ctx, nodeName)
}
