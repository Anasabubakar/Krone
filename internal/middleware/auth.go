package middleware

import (
	"context"
	"net/http"
	"time"

	"github.com/anomalyco/krone/internal/repositories/postgres"
)

func AuthMiddleware(sessionRepo *postgres.SessionRepository) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			cookie, err := r.Cookie("session_token")
			if err != nil {
				http.Error(w, "Unauthorized", http.StatusUnauthorized)
				return
			}

			token := cookie.Value
			session, err := sessionRepo.GetByToken(r.Context(), token)
			if err != nil {
				http.Error(w, "Unauthorized", http.StatusUnauthorized)
				return
			}

			// Check expiration
			if time.Now().After(session.ExpiresAt) {
				http.Error(w, "Session expired", http.StatusUnauthorized)
				return
			}

			// Add userID to context
			ctx := context.WithValue(r.Context(), "user_id", session.UserID)
			next.ServeHTTP(w, r.WithContext(ctx))
		})
	}
}
