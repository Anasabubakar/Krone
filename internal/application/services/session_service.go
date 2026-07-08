package services

import (
	"context"
	"errors"
	"time"

	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/anomalyco/krone/internal/repositories/postgres"
	"github.com/google/uuid"
)

type SessionService struct {
	repo *postgres.SessionRepository
}

func NewSessionService(repo *postgres.SessionRepository) *SessionService {
	return &SessionService{repo: repo}
}

func (s *SessionService) CreateSession(ctx context.Context, userID string, userAgent, ip string) (*models.Session, error) {
	token := uuid.New().String() // In production, use a more secure random string
	session := &models.Session{
		UserID:    userID,
		Token:     token,
		ExpiresAt: time.Now().Add(24 * time.Hour),
		UserAgent: userAgent,
		IPAddress: ip,
		CreatedAt: time.Now(),
	}

	if err := s.repo.Create(ctx, session); err != nil {
		return nil, err
	}

	return session, nil
}

func (s *SessionService) ValidateSession(ctx context.Context, token string) (*models.Session, error) {
	session, err := s.repo.GetByToken(ctx, token)
	if err != nil {
		return nil, err
	}

	if time.Now().After(session.ExpiresAt) {
		return nil, errors.New("session expired")
	}

	return session, nil
}

func (s *SessionService) DeleteSession(ctx context.Context, sessionID string) error {
	return s.repo.Delete(ctx, sessionID)
}

func (s *SessionService) DeleteSessionByToken(ctx context.Context, token string) error {
	return s.repo.DeleteByToken(ctx, token)
}
