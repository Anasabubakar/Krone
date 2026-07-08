package neo4j

import (
	"context"
	"fmt"

	"github.com/neo4j/neo4j-go-driver/v5/neo4j"
)

type MemoryRepository struct {
	db *GraphDB
}

func NewMemoryRepository(db *GraphDB) *MemoryRepository {
	return &MemoryRepository{db: db}
}

func (r *MemoryRepository) CreateNode(ctx context.Context, label, name, sublabel string, properties map[string]interface{}) error {
	_, err := r.db.ExecuteWrite(ctx, func(tx neo4j.ExplicitTransaction) (interface{}, error) {
		query := fmt.Sprintf("CREATE (n:%s {name: $name, sublabel: $sublabel}) SET n += $props", label)
		_, err := tx.Run(ctx, query, map[string]interface{}{
			"name":     name,
			"sublabel": sublabel,
			"props":    properties,
		})
		return nil, err
	})
	return err
}

func (r *MemoryRepository) CreateRelationship(ctx context.Context, fromNodeName, toNodeName, relType string) error {
	_, err := r.db.ExecuteWrite(ctx, func(tx neo4j.ExplicitTransaction) (interface{}, error) {
		query := fmt.Sprintf("MATCH (a {name: $fromName}), (b {name: $toName}) CREATE (a)-[:%s]->(b)", relType)
		_, err := tx.Run(ctx, query, map[string]interface{}{
			"fromName": fromNodeName,
			"toName":   toNodeName,
		})
		return nil, err
	})
	return err
}

func (r *MemoryRepository) GetNodeWithConnections(ctx context.Context, name string) (map[string]interface{}, error) {
	res, err := r.db.ExecuteRead(ctx, func(tx neo4j.ExplicitTransaction) (interface{}, error) {
		query := "MATCH (n {name: $name}) OPTIONAL MATCH (n)-[r]->(m) RETURN n, r, m"
		result, err := tx.Run(ctx, query, map[string]interface{}{"name": name})
		if err != nil {
			return nil, err
		}

		var nodeData map[string]interface{}
		var connections []map[string]interface{}

		for result.Next(ctx) {
			record := result.Record()
			if nodeData == nil {
				node, _ := record.Get("n")
				nodeData = node.(neo4j.Node).GetProperties()
				nodeData["id"] = node.(neo4j.Node).Id
			}

			if rel, ok := record.Get("r"); ok && rel != nil {
				rNode := rel.(neo4j.Relationship)
				mNode, _ := record.Get("m")
				
				conn := map[string]interface{}{
					"type": rNode.Type,
					"to":   mNode.(neo4j.Node).GetProperties(),
				}
				connections = append(connections, conn)
			}
		}
		
		return map[string]interface{}{
			"node":        nodeData,
			"connections": connections,
		}, nil
	})

	if err != nil {
		return nil, err
	}
	return res.(map[string]interface{}), nil
}
