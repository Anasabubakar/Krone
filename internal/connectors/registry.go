package connectors

import (
	"context"
)

type Connector interface {
	ID() string
	Sync(ctx context.Context, userID string) error
	HandleWebhook(ctx context.Context, payload []byte) error
	HealthCheck(ctx context.Context) error
}

type ConnectorRegistry struct {
	connectors map[string]Connector
}

func NewConnectorRegistry() *ConnectorRegistry {
	return &ConnectorRegistry{
		connectors: make(map[string]Connector),
	}
}

func (r *ConnectorRegistry) Register(c Connector) {
	r.connectors[c.ID()] = c
}

func (r *ConnectorRegistry) Get(id string) (Connector, bool) {
	c, ok := r.connectors[id]
	return c, ok
}
