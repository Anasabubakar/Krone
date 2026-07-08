package services

import (
	"context"
	"github.com/anomalyco/krone/internal/agents"
)

type AIOrchestrator struct {
	identityAgent *agents.Agent
}

func NewAIOrchestrator() *AIOrchestrator {
	return &AIOrchestrator{
		identityAgent: agents.NewIdentityAgent(),
	}
}

func (o *AIOrchestrator) AnalyzeIdentity(ctx context.Context, data string) (string, error) {
	return o.identityAgent.Process(ctx, data)
}
