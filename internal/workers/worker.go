package workers

import (
	"context"
	"fmt"

	"github.com/hibiken/asynq"
	"github.com/anomalyco/krone/internal/connectors"
)

const (
	TaskSyncConnector = "sync:connector"
)

type Worker struct {
	server     *asynq.Server
	registry   *connectors.ConnectorRegistry
}

func NewWorker(redisAddr string, registry *connectors.ConnectorRegistry) *Worker {
	srv := asynq.NewServer(
		asynq.RedisClientOpt{Addr: redisAddr},
		asynq.Config{
			Concurrency: 10,
		},
	)

	return &Worker{
		server:   srv,
		registry: registry,
	}
}

func (w *Worker) Run() error {
	mux := asynq.NewServeMux()
	mux.HandleFunc(TaskSyncConnector, w.handleSyncConnector)

	return w.server.Run(mux)
}

func (w *Worker) handleSyncConnector(ctx context.Context, t *asynq.Task) error {
	// Extract connector ID and userID from task payload
	// For simplicity, assume payload is "connectorID:userID"
	payload := string(t.Payload())
	fmt.Printf("Processing sync task: %s\n", payload)
	
	// Actual implementation would split and use registry.Get(id).Sync(...)
	return nil
}
