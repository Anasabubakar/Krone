package services

import (
	"context"
	"time"

	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/anomalyco/krone/internal/repositories/postgres"
)

type NotificationService struct {
	repo *postgres.NotificationRepository
}

func NewNotificationService(repo *postgres.NotificationRepository) *NotificationService {
	return &NotificationService{repo: repo}
}

func (s *NotificationService) GetNotifications(ctx context.Context, userID string) ([]*models.Notification, error) {
	return s.repo.GetByUser(ctx, userID)
}

func (s *NotificationService) CreateNotification(ctx context.Context, n *models.Notification) error {
	n.CreatedAt = time.Now()
	if n.Type == "" {
		n.Type = "info"
	}
	return s.repo.Create(ctx, n)
}

func (s *NotificationService) MarkRead(ctx context.Context, id string) error {
	return s.repo.MarkRead(ctx, id)
}

func (s *NotificationService) MarkAllRead(ctx context.Context, userID string) error {
	return s.repo.MarkAllRead(ctx, userID)
}

func (s *NotificationService) DeleteNotification(ctx context.Context, id string) error {
	return s.repo.Delete(ctx, id)
}
