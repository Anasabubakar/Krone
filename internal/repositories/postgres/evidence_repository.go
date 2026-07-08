package postgres

import (
	"context"

	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/google/uuid"
)

type EvidenceRepository struct {
	db *DB
}

func NewEvidenceRepository(db *DB) *EvidenceRepository {
	return &EvidenceRepository{db: db}
}

func (r *EvidenceRepository) Create(ctx context.Context, e *models.Evidence) error {
	e.ID = uuid.New().String()
	_, err := r.db.Pool.Exec(ctx, 
		"INSERT INTO evidence (id, project_id, identity_id, source, content, confidence, provenance, evidence_type, file_url, status, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)",
		e.ID, e.ProjectID, e.IdentityID, e.Source, e.Content, e.Confidence, e.Provenance, e.EvidenceType, e.FileURL, e.Status, e.CreatedAt, e.UpdatedAt,
	)
	return err
}

func (r *EvidenceRepository) GetByProject(ctx context.Context, projectID string) ([]*models.Evidence, error) {
	rows, err := r.db.Pool.Query(ctx, 
		"SELECT id, project_id, identity_id, source, content, confidence, provenance, evidence_type, file_url, status, created_at, updated_at FROM evidence WHERE project_id = $1",
		projectID,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var evidences []*models.Evidence
	for rows.Next() {
		var e models.Evidence
		if err := rows.Scan(&e.ID, &e.ProjectID, &e.IdentityID, &e.Source, &e.Content, &e.Confidence, &e.Provenance, &e.EvidenceType, &e.FileURL, &e.Status, &e.CreatedAt, &e.UpdatedAt); err != nil {
			return nil, err
		}
		evidences = append(evidences, &e)
	}
	return evidences, nil
}

func (r *EvidenceRepository) GetByIdentity(ctx context.Context, identityID string) ([]*models.Evidence, error) {
	rows, err := r.db.Pool.Query(ctx,
		"SELECT id, project_id, identity_id, source, content, confidence, provenance, evidence_type, file_url, status, created_at, updated_at FROM evidence WHERE identity_id = $1 ORDER BY created_at DESC",
		identityID,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var evidences []*models.Evidence
	for rows.Next() {
		var e models.Evidence
		if err := rows.Scan(&e.ID, &e.ProjectID, &e.IdentityID, &e.Source, &e.Content, &e.Confidence, &e.Provenance, &e.EvidenceType, &e.FileURL, &e.Status, &e.CreatedAt, &e.UpdatedAt); err != nil {
			return nil, err
		}
		evidences = append(evidences, &e)
	}
	return evidences, nil
}

func (r *EvidenceRepository) Update(ctx context.Context, e *models.Evidence) error {
	_, err := r.db.Pool.Exec(ctx,
		"UPDATE evidence SET source = $1, content = $2, confidence = $3, provenance = $4, evidence_type = $5, file_url = $6, status = $7, updated_at = $8 WHERE id = $9",
		e.Source, e.Content, e.Confidence, e.Provenance, e.EvidenceType, e.FileURL, e.Status, e.UpdatedAt, e.ID,
	)
	return err
}

func (r *EvidenceRepository) UpdateStatus(ctx context.Context, id string, status string) error {
	_, err := r.db.Pool.Exec(ctx, "UPDATE evidence SET status = $1, updated_at = NOW() WHERE id = $2", status, id)
	return err
}

func (r *EvidenceRepository) Delete(ctx context.Context, id string) error {
	_, err := r.db.Pool.Exec(ctx, "DELETE FROM evidence WHERE id = $1", id)
	return err
}
