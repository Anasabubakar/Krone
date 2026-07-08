package handlers

import (
	"encoding/json"
	"net/http"

	"github.com/anomalyco/krone/internal/application/services"
)

type DashboardHandler struct {
	projectSvc    *services.ProjectService
	skillSvc      *services.SkillService
	evidenceSvc   *services.EvidenceService
	experienceSvc *services.ExperienceService
	timelineSvc   *services.TimelineService
}

func NewDashboardHandler(p *services.ProjectService, sk *services.SkillService, e *services.EvidenceService, ex *services.ExperienceService, t *services.TimelineService) *DashboardHandler {
	return &DashboardHandler{projectSvc: p, skillSvc: sk, evidenceSvc: e, experienceSvc: ex, timelineSvc: t}
}

func (h *DashboardHandler) Get(w http.ResponseWriter, r *http.Request) {
	userID, ok := r.Context().Value("user_id").(string)
	if !ok {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	identityID, err := h.projectSvc.GetIdentityID(r.Context(), userID)
	if err != nil {
		http.Error(w, "Identity not found", http.StatusNotFound)
		return
	}

	projects, _ := h.projectSvc.GetProjects(r.Context(), identityID)
	skills, _ := h.skillSvc.GetSkills(r.Context(), identityID)
	evidence, _ := h.evidenceSvc.GetEvidence(r.Context(), identityID)
	experiences, _ := h.experienceSvc.GetExperiences(r.Context(), identityID)
	events, _ := h.timelineSvc.GetEvents(r.Context(), identityID)

	pendingEvidence := 0
	for _, e := range evidence {
		if e.Status == "pending" {
			pendingEvidence++
		}
	}

	activeExperiences := 0
	for _, e := range experiences {
		if e.IsActive {
			activeExperiences++
		}
	}

	recentEvents := events
	if len(recentEvents) > 5 {
		recentEvents = recentEvents[:5]
	}

	dashboard := map[string]interface{}{
		"total_projects":     len(projects),
		"total_skills":       len(skills),
		"total_evidence":     len(evidence),
		"pending_evidence":   pendingEvidence,
		"total_experiences":  len(experiences),
		"active_experiences": activeExperiences,
		"recent_events":      recentEvents,
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(dashboard)
}
