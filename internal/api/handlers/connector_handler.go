package handlers

import (
	"encoding/json"
	"net/http"

	"github.com/anomalyco/krone/internal/application/services"
	"github.com/anomalyco/krone/internal/domain/models"
	"github.com/go-chi/chi"
)

type ConnectorHandler struct {
	service *services.ConnectorService
}

func NewConnectorHandler(service *services.ConnectorService) *ConnectorHandler {
	return &ConnectorHandler{service: service}
}

func (h *ConnectorHandler) List(w http.ResponseWriter, r *http.Request) {
	userID, ok := r.Context().Value("user_id").(string)
	if !ok {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	connectors, err := h.service.GetConnectors(r.Context(), userID)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	if connectors == nil {
		connectors = []*models.ConnectorState{}
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(connectors)
}

func (h *ConnectorHandler) Connect(w http.ResponseWriter, r *http.Request) {
	userID, ok := r.Context().Value("user_id").(string)
	if !ok {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	provider := chi.URLParam(r, "provider")
	if err := h.service.Connect(r.Context(), userID, provider); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"status": "connected", "provider": provider})
}

func (h *ConnectorHandler) Disconnect(w http.ResponseWriter, r *http.Request) {
	userID, ok := r.Context().Value("user_id").(string)
	if !ok {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	provider := chi.URLParam(r, "provider")
	if err := h.service.Disconnect(r.Context(), userID, provider); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"status": "disconnected", "provider": provider})
}
