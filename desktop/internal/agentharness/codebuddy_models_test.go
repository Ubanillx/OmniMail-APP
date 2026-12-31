package agentharness

import (
	"context"
	"encoding/json"
	"os"
	"path/filepath"
	"slices"
	"testing"

	"omnimail/internal/config"
)

func TestParseCodeBuddyACPModelsLiveAndFallback(t *testing.T) {
	raw := `{
		"sessionId": "s-1",
		"models": {
			"currentModelId": "hy4std",
			"availableModels": [
				{"modelId": "hy4std", "name": "Hy4", "_meta": {"effortOptions": [{"value": "high"}]}},
				{"modelId": "hy4flash-free", "name": "Hy4 flash", "_meta": {"effortOptions": [{"value": "high"}]}},
				{"modelId": "hy4flash", "name": "Hy4 flash", "_meta": {"effortOptions": [{"value": "high"}]}},
				{"modelId": "-evil-flag", "name": "Bad"},
				{"modelId": "glm-5.4", "name": "GLM-5.4", "_meta": {"effortOptions": [{"value": "low"}, {"value": "high"}, {"value": "max"}]}}
			]
		}
	}`
	var res acpSessionNewResult
	if err := json.Unmarshal([]byte(raw), &res); err != nil {
		t.Fatal(err)
	}
	defModel, models := parseCodeBuddyACPModels(res)
	if defModel != "hy4std" || len(models) != 4 {
		t.Fatalf("实时 ACP 模型解析不符: def=%q models=%+v", defModel, models)
	}
	if !models[0].IsDefault || models[1].ID != "hy4flash-free" || models[2].ID != "hy4flash" {
		t.Fatalf("默认标记或同名模型 ID 保留异常: %+v", models)
	}
	if !slices.Equal(models[3].Efforts, []string{"low", "high", "max"}) {
		t.Fatalf("effortOptions 解析异常: %+v", models[3].Efforts)
	}

	// 当 models.availableModels 缺失时，回退解析 configOptions[id=model]
	cfgOnlyRaw := `{
		"sessionId": "s-2",
		"configOptions": [
			{
				"id": "model",
				"currentValue": "deepseek-v4-pro",
				"options": [
					{"value": "deepseek-v4-pro", "name": "DeepSeek-V4-Pro", "_meta": {"effortOptions": [{"value": "low"}, {"value": "high"}]}}
				]
			}
		]
	}`
	var cfgRes acpSessionNewResult
	if err := json.Unmarshal([]byte(cfgOnlyRaw), &cfgRes); err != nil {
		t.Fatal(err)
	}
	defCfg, cfgModels := parseCodeBuddyACPModels(cfgRes)
	if defCfg != "deepseek-v4-pro" || len(cfgModels) != 1 || !cfgModels[0].IsDefault {
		t.Fatalf("configOptions 回退解析失败: def=%q models=%+v", defCfg, cfgModels)
	}
}

func TestCodeBuddyProbeNoHardcodedStaleModels(t *testing.T) {
	selfExe, err := os.Executable()
	if err != nil {
		t.Fatal(err)
	}
	profDir := t.TempDir()
	t.Setenv("OMNIMAIL_AGENT_BIN_PREFIX_ARGS", "-test.run=TestHelperProcess --")
	t.Setenv("GO_AGENTHARNESS_MOCK_MODE", "codebuddy_empty_models")
	t.Setenv("CODEBUDDY_AUTH_TOKEN", "")
	t.Setenv("CODEBUDDY_API_KEY", "")

	cbc := &CodeBuddyDriver{BinaryOverride: selfExe}
	stEmpty, err := cbc.Probe(context.Background(), config.AgentCredentialIsolated, profDir)
	if err != nil || !stEmpty.Authenticated || stEmpty.DefaultModel != "" || len(stEmpty.Models) != 0 {
		t.Fatalf("ACP 无模型且本地无配置时不应返回写死的过时模型列表: %+v err=%v", stEmpty, err)
	}

	// 若隔离目录内存在显式 settings.json model，则回退展示该显式模型
	cfgDir := filepath.Join(profDir, "agent-homes", "codebuddy", ".codebuddy")
	if err := os.MkdirAll(cfgDir, 0o700); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(cfgDir, "settings.json"), []byte(`{"model":"glm-5.4"}`), 0o600); err != nil {
		t.Fatal(err)
	}
	stSettings, err := cbc.Probe(context.Background(), config.AgentCredentialIsolated, profDir)
	if err != nil || stSettings.DefaultModel != "glm-5.4" || len(stSettings.Models) != 1 {
		t.Fatalf("settings.json 显式默认模型回退异常: %+v err=%v", stSettings, err)
	}
}
