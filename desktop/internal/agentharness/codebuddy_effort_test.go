package agentharness

import (
	"context"
	"os"
	"slices"
	"testing"

	"omnimail/internal/config"
)

func TestCodeBuddyEffortValidationAndTurnInjection(t *testing.T) {
	for _, valid := range []string{"", "minimal", "low", "medium", "high", "xhigh", "max"} {
		if !ValidCodeBuddyEffort(valid) {
			t.Fatalf("合法 WorkBuddy 思考强度应放行: %q", valid)
		}
	}
	for _, invalid := range []string{"none", "ultra", "bogus", "-flag"} {
		if ValidCodeBuddyEffort(invalid) {
			t.Fatalf("非法 WorkBuddy 思考强度必须拒绝: %q", invalid)
		}
	}

	got := extractACPEfforts([]acpEffortOption{{Value: "low"}, {Value: "invalid"}, {Value: "max"}, {Value: "max"}})
	if !slices.Equal(got, []string{"low", "max"}) {
		t.Fatalf("extractACPEfforts 未按白名单过滤去重: %+v", got)
	}

	selfExe, err := os.Executable()
	if err != nil {
		t.Fatal(err)
	}
	profDir := t.TempDir()
	t.Setenv("OMNIMAIL_AGENT_BIN_PREFIX_ARGS", "-test.run=TestHelperProcess --")
	t.Setenv("GO_AGENTHARNESS_MOCK_MODE", "codebuddy")
	cbc := &CodeBuddyDriver{BinaryOverride: selfExe}

	if _, err := cbc.RunTurn(context.Background(), TurnRequest{
		Prompt: "测试非法档位", Model: "glm-5.4", Effort: "ultra",
		ProfileDir: profDir, CredentialMode: config.AgentCredentialIsolated,
		McpEndpointURL: "http://127.0.0.1:42891/mcp", McpBearerToken: "tok",
	}, &collectSink{}); err == nil {
		t.Fatal("非法 Effort 必须在启动子进程前拒绝")
	}

	out, err := cbc.RunTurn(context.Background(), TurnRequest{
		Prompt: "核对周二日程", Model: "glm-5.4", Effort: "max",
		ProfileDir: profDir, CredentialMode: config.AgentCredentialIsolated,
		McpEndpointURL: "http://127.0.0.1:42891/mcp", McpBearerToken: "tok",
	}, &collectSink{})
	if err != nil || out.Content != "周二 15:00 空闲可用。[glm-5.4]@max" {
		t.Fatalf("CodeBuddy --effort 透传失败: out=%+v err=%v", out, err)
	}
}
