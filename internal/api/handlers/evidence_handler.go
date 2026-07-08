package handlers

import (
	"encoding/json"
	"net/http"

	"github.com/anomalyco/krone/internal/application/services"
	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/go-chi/chi"
)

type EvidenceHandler struct {
	service *services.EvidenceService
}

func NewEvidenceHandler(service *services.EvidenceService) *EvidenceHandler {
	return &EvidenceHandler{service: service}
}

func (h *EvidenceHandler) List(w http.ResponseWriter, r *http.Request) {
	userID, ok := r.Context().Value("user_id").(string)
	if !ok {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	identityID, err := h.service.GetIdentityID(r.Context(), userID)
	if err != nil {
		http.Error(w, "Identity not found", http.StatusNotFound)
		return
	}

	evidence, err := h.service.GetEvidence(r.Context(), identityID)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	if evidence == nil {
		evidence = []*models.Evidence{}
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(evidence)
}

func (h *EvidenceHandler) Create(w http.ResponseWriter, r *http.Request) {
	userID, ok := r.Context().Value("user_id").(string)
	if !ok {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	identityID, err := h.service.GetIdentityID(r.Context(), userID)
	if err != nil {
		http.Error(w, "Identity not found", http.StatusNotFound)
		return
	}

	var req struct {
		ProjectID    string  `json:"project_id"`
		Source       string  `json:"source"`
		Content      string  `json:"content"`
		Confidence   float64 `json:"confidence"`
		Provenance   string  `json:"provenance"`
		EvidenceType string  `json:"evidence_type"`
		FileURL      string  `json:"file_url"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request", http.StatusBadRequest)
		return
	}

	e := &models.Evidence{
		IdentityID:   identityID,
		ProjectID:    req.ProjectID,
		Source:       req.Source,
		Content:      req.Content,
		Confidence:   req.Confidence,
		Provenance:   req.Provenance,
		EvidenceType: req.EvidenceType,
		FileURL:      req.FileURL,
	}

	if err := h.service.CreateEvidence(r.Context(), e); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(e)
}

func (h *EvidenceHandler) Update(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")

	var req struct {
		ProjectID    string  `json:"project_id"`
		Source       string  `json:"source"`
		Content      string  `json:"content"`
		Confidence   float64 `json:"confidence"`
		Provenance   string  `json:"provenance"`
		EvidenceType string  `json:"evidence_type"`
		FileURL      string  `json:"file_url"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request", http.StatusBadRequest)
		return
	}

	e := &models.Evidence{
		ID:           id,
		ProjectID:    req.ProjectID,
		Source:       req.Source,
		Content:      req.Content,
		Confidence:   req.Confidence,
		Provenance:   req.Provenance,
		EvidenceType: req.EvidenceType,
		FileURL:      req.FileURL,
	}

	if err := h.service.UpdateEvidence(r.Context(), e); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(e)
}

func (h *EvidenceHandler) Delete(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if err := h.service.DeleteEvidence(r.Context(), id); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (h *EvidenceHandler) Approve(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if err := h.service.ApproveEvidence(r.Context(), id); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"status": "approved"})
}

func (h *EvidenceHandler) Reject(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if err := h.service.RejectEvidence(r.Context(), id); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"status": "rejected"})
}
