package services

import (
	"context"
	"time"

	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/anomalyco/krone/internal/repositories/postgres"
)

type ConversationService struct {
	convRepo *postgres.ConversationRepository
	msgRepo  *postgres.MessageRepository
}

func NewConversationService(convRepo *postgres.ConversationRepository, msgRepo *postgres.MessageRepository) *ConversationService {
	return &ConversationService{convRepo: convRepo, msgRepo: msgRepo}
}

func (s *ConversationService) GetConversations(ctx context.Context, userID string) ([]*models.Conversation, error) {
	return s.convRepo.GetByUser(ctx, userID)
}

func (s *ConversationService) CreateConversation(ctx context.Context, conv *models.Conversation) error {
	conv.CreatedAt = time.Now()
	conv.UpdatedAt = time.Now()
	return s.convRepo.Create(ctx, conv)
}

func (s *ConversationService) GetConversation(ctx context.Context, id string) (*models.Conversation, error) {
	return s.convRepo.GetByID(ctx, id)
}

func (s *ConversationService) DeleteConversation(ctx context.Context, id string) error {
	return s.convRepo.Delete(ctx, id)
}

func (s *ConversationService) GetMessages(ctx context.Context, conversationID string) ([]*models.Message, error) {
	return s.msgRepo.GetByConversation(ctx, conversationID)
}

func (s *ConversationService) AddMessage(ctx context.Context, msg *models.Message) error {
	msg.CreatedAt = time.Now()
	if msg.Metadata == "" {
		msg.Metadata = "{}"
	}
	return s.msgRepo.Create(ctx, msg)
}

func (s *ConversationService) UpdateTitle(ctx context.Context, id string, title string) error {
	return s.convRepo.UpdateTitle(ctx, id, title)
}
