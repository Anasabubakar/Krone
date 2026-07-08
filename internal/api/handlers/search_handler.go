package handlers

import (
	"encoding/json"
	"net/http"
	"strings"

	"github.com/anomalyco/krone/internal/application/services"
)

type SearchHandler struct {
	projectSvc    *services.ProjectService
	skillSvc      *services.SkillService
	experienceSvc *services.ExperienceService
}

func NewSearchHandler(p *services.ProjectService, sk *services.SkillService, ex *services.ExperienceService) *SearchHandler {
	return &SearchHandler{projectSvc: p, skillSvc: sk, experienceSvc: ex}
}

type SearchResult struct {
	Type     string `json:"type"`
	ID       string `json:"id"`
	Title    string `json:"title"`
	Subtitle string `json:"subtitle,omitempty"`
}

func (h *SearchHandler) Search(w http.ResponseWriter, r *http.Request) {
	userID, ok := r.Context().Value("user_id").(string)
	if !ok {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	q := strings.ToLower(strings.TrimSpace(r.URL.Query().Get("q")))
	if q == "" {
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode([]SearchResult{})
		return
	}

	identityID, err := h.projectSvc.GetIdentityID(r.Context(), userID)
	if err != nil {
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode([]SearchResult{})
		return
	}

	var results []SearchResult

	projects, _ := h.projectSvc.GetProjects(r.Context(), identityID)
	for _, p := range projects {
		if strings.Contains(strings.ToLower(p.Title), q) || strings.Contains(strings.ToLower(p.Description), q) {
			results = append(results, SearchResult{Type: "project", ID: p.ID, Title: p.Title, Subtitle: p.Status})
		}
	}

	skills, _ := h.skillSvc.GetSkills(r.Context(), identityID)
	for _, s := range skills {
		if strings.Contains(strings.ToLower(s.Name), q) {
			results = append(results, SearchResult{Type: "skill", ID: s.ID, Title: s.Name, Subtitle: s.Level})
		}
	}

	experiences, _ := h.experienceSvc.GetExperiences(r.Context(), identityID)
	for _, e := range experiences {
		if strings.Contains(strings.ToLower(e.Title), q) || strings.Contains(strings.ToLower(e.Company), q) {
			results = append(results, SearchResult{Type: "experience", ID: e.ID, Title: e.Title, Subtitle: e.Company})
		}
	}

	if results == nil {
		results = []SearchResult{}
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(results)
}
