package handlers

import (
	"encoding/json"
	"net/http"

	"github.com/anomalyco/krone/internal/application/services"
	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/go-chi/chi"
)

type ExperienceHandler struct {
	service *services.ExperienceService
}

func NewExperienceHandler(service *services.ExperienceService) *ExperienceHandler {
	return &ExperienceHandler{service: service}
}

func (h *ExperienceHandler) List(w http.ResponseWriter, r *http.Request) {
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

	experiences, err := h.service.GetExperiences(r.Context(), identityID)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	if experiences == nil {
		experiences = []*models.Experience{}
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(experiences)
}

func (h *ExperienceHandler) Create(w http.ResponseWriter, r *http.Request) {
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
		Title       string `json:"title"`
		Company     string `json:"company"`
		StartDate   string `json:"start_date"`
		EndDate     string `json:"end_date"`
		Description string `json:"description"`
		IsActive    bool   `json:"is_active"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request", http.StatusBadRequest)
		return
	}

	exp := &models.Experience{
		IdentityID:  identityID,
		Title:       req.Title,
		Company:     req.Company,
		StartDate:   req.StartDate,
		EndDate:     req.EndDate,
		Description: req.Description,
		IsActive:    req.IsActive,
	}

	if err := h.service.CreateExperience(r.Context(), exp); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(exp)
}

func (h *ExperienceHandler) Update(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")

	var req struct {
		Title       string `json:"title"`
		Company     string `json:"company"`
		StartDate   string `json:"start_date"`
		EndDate     string `json:"end_date"`
		Description string `json:"description"`
		IsActive    bool   `json:"is_active"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request", http.StatusBadRequest)
		return
	}

	exp := &models.Experience{
		ID:          id,
		Title:       req.Title,
		Company:     req.Company,
		StartDate:   req.StartDate,
		EndDate:     req.EndDate,
		Description: req.Description,
		IsActive:    req.IsActive,
	}

	if err := h.service.UpdateExperience(r.Context(), exp); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(exp)
}

func (h *ExperienceHandler) Delete(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if err := h.service.DeleteExperience(r.Context(), id); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
