package neo4j

import (
	"context"
	"fmt"

	"github.com/neo4j/neo4j-go-driver/v5/neo4j"
)

type GraphDB struct {
	Driver neo4j.DriverWithContext
}

func NewGraphDB(uri, user, password string) (*GraphDB, error) {
	driver, err := neo4j.NewDriverWithContext(uri, neo4j.BasicAuth(user, password, ""))
	if err != nil {
		return nil, fmt.Errorf("failed to create driver: %v", err)
	}

	return &GraphDB{Driver: driver}, nil
}

func (g *GraphDB) Close(ctx context.Context) error {
	return g.Driver.Close(ctx)
}

func (g *GraphDB) ExecuteWrite(ctx context.Context, work func(tx neo4j.ExplicitTransaction) (interface{}, error)) (interface{}, error) {
	session := g.Driver.NewSession(ctx, neo4j.SessionConfig{AccessMode: neo4j.AccessModeWrite})
	defer session.Close(ctx)

	return session.ExecuteWrite(ctx, func(tx neo4j.ManagedTransaction) (interface{}, error) {
		// The driver interface for ExplicitTransaction is slightly different, 
		// but ManagedTransaction implements most of what's needed.
		return work(tx.(neo4j.ExplicitTransaction))
	})
}

func (g *GraphDB) ExecuteRead(ctx context.Context, work func(tx neo4j.ExplicitTransaction) (interface{}, error)) (interface{}, error) {
	session := g.Driver.NewSession(ctx, neo4j.SessionConfig{AccessMode: neo4j.AccessModeRead})
	defer session.Close(ctx)

	return session.ExecuteRead(ctx, func(tx neo4j.ManagedTransaction) (interface{}, error) {
		return work(tx.(neo4j.ExplicitTransaction))
	})
}
