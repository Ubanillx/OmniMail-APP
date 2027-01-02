package services

import (
	"context"
	"testing"
	"time"

	"omnimail/internal/agentharness"
)

type codeBuddyEffortCaptureDriver struct {
	agentharness.Driver
	requests chan agentharness.TurnRequest
}

func (d *codeBuddyEffortCaptureDriver) ID() string { return "codebuddy" }

func (d *codeBuddyEffortCaptureDriver) RunTurn(_ context.Context, req agentharness.TurnRequest, _ agentharness.EventSink) (agentharness.TurnOutcome, error) {
	d.requests <- req
	return agentharness.TurnOutcome{Content: "已完成"}, nil
}

func TestCodeBuddyServiceEffortBoundary(t *testing.T) {
	svc, _, _ := testAutomations(t)
	capDriver := &codeBuddyEffortCaptureDriver{requests: make(chan agentharness.TurnRequest, 1)}
	svc.drivers["codebuddy"] = capDriver

	for _, invalid := range []string{"ultra", "none", "bogus"} {
		if _, err := svc.SendTurn(context.Background(), SendAgentTurnRequest{
			Engine: "codebuddy", Prompt: "测试非法思考强度", Effort: invalid,
		}); err == nil {
			t.Fatalf("WorkBuddy 必须拒绝非法思考强度 %q", invalid)
		}
	}
	if _, err := svc.SendTurn(context.Background(), SendAgentTurnRequest{
		Engine: "claude", Prompt: "测试非支持引擎", Effort: "high",
	}); err == nil {
		t.Fatal("不支持思考强度的引擎必须继续拒绝非空 effort")
	}

	res, err := svc.SendTurn(context.Background(), SendAgentTurnRequest{
		Engine: "codebuddy", Model: "glm-5.4", Prompt: "整理今天邮件", Effort: "max",
	})
	if err != nil {
		t.Fatalf("WorkBuddy 合法思考强度 max 应放行: %v", err)
	}
	select {
	case req := <-capDriver.requests:
		if req.Model != "glm-5.4" || req.Effort != "max" {
			t.Fatalf("WorkBuddy TurnRequest 透传不符: %+v", req)
		}
	case <-time.After(3 * time.Second):
		t.Fatal("等待 WorkBuddy RunTurn 超时")
	}
	waitIdleTurn(t, svc, res.Session.ID)
}
