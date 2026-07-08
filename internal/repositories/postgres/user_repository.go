package postgres

import (
	"context"
	"fmt"

	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v4"
)

type UserRepository struct {
	db *DB
}

func NewUserRepository(db *DB) *UserRepository {
	return &UserRepository{db: db}
}

func (r *UserRepository) Create(ctx context.Context, user *models.User) error {
	user.ID = uuid.New().String()
	_, err := r.db.Pool.Exec(ctx, 
		"INSERT INTO users (id, email, password_hash, full_name, avatar_url, is_active, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)",
		user.ID, user.Email, user.PasswordHash, user.FullName, user.AvatarURL, user.IsActive, user.CreatedAt, user.UpdatedAt,
	)
	return err
}

func (r *UserRepository) GetByEmail(ctx context.Context, email string) (*models.User, error) {
	var user models.User
	err := r.db.Pool.QueryRow(ctx, 
		"SELECT id, email, password_hash, full_name, avatar_url, is_active, created_at, updated_at FROM users WHERE email = $1", 
		email,
	).Scan(&user.ID, &user.Email, &user.PasswordHash, &user.FullName, &user.AvatarURL, &user.IsActive, &user.CreatedAt, &user.UpdatedAt)
	
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, fmt.Errorf("user not found")
		}
		return nil, err
	}
	return &user, nil
}

func (r *UserRepository) GetByID(ctx context.Context, id string) (*models.User, error) {
	var user models.User
	err := r.db.Pool.QueryRow(ctx,
		"SELECT id, email, password_hash, full_name, avatar_url, is_active, created_at, updated_at FROM users WHERE id = $1",
		id,
	).Scan(&user.ID, &user.Email, &user.PasswordHash, &user.FullName, &user.AvatarURL, &user.IsActive, &user.CreatedAt, &user.UpdatedAt)

	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, fmt.Errorf("user not found")
		}
		return nil, err
	}
	return &user, nil
}

func (r *UserRepository) Update(ctx context.Context, user *models.User) error {
	_, err := r.db.Pool.Exec(ctx,
		"UPDATE users SET full_name = $1, avatar_url = $2, updated_at = $3 WHERE id = $4",
		user.FullName, user.AvatarURL, user.UpdatedAt, user.ID,
	)
	return err
}
