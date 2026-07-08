package handlers

import (
	"encoding/json"
	"net/http"

	"github.com/anomalyco/krone/internal/application/services"
	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/go-chi/chi"
)

type SkillHandler struct {
	service *services.SkillService
}

func NewSkillHandler(service *services.SkillService) *SkillHandler {
	return &SkillHandler{service: service}
}

func (h *SkillHandler) List(w http.ResponseWriter, r *http.Request) {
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

	skills, err := h.service.GetSkills(r.Context(), identityID)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	if skills == nil {
		skills = []*models.Skill{}
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(skills)
}

func (h *SkillHandler) Create(w http.ResponseWriter, r *http.Request) {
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
		Name           string  `json:"name"`
		Level          string  `json:"level"`
		SuccessRate    float64 `json:"success_rate"`
		TimeInvestment float64 `json:"time_investment"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request", http.StatusBadRequest)
		return
	}

	skill := &models.Skill{
		IdentityID:     identityID,
		Name:           req.Name,
		Level:          req.Level,
		SuccessRate:    req.SuccessRate,
		TimeInvestment: req.TimeInvestment,
	}

	if err := h.service.CreateSkill(r.Context(), skill); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(skill)
}

func (h *SkillHandler) Update(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")

	var req struct {
		Name           string  `json:"name"`
		Level          string  `json:"level"`
		SuccessRate    float64 `json:"success_rate"`
		TimeInvestment float64 `json:"time_investment"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request", http.StatusBadRequest)
		return
	}

	skill := &models.Skill{
		ID:             id,
		Name:           req.Name,
		Level:          req.Level,
		SuccessRate:    req.SuccessRate,
		TimeInvestment: req.TimeInvestment,
	}

	if err := h.service.UpdateSkill(r.Context(), skill); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(skill)
}

func (h *SkillHandler) Delete(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if err := h.service.DeleteSkill(r.Context(), id); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
