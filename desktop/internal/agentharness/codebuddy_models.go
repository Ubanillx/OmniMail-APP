package agentharness

import (
	"encoding/json"
	"os"
	"path/filepath"
	"strings"
	"unicode"

	"omnimail/internal/config"
)

type codeBuddyACPProbe struct {
	authenticated bool
	defaultModel  string
	models        []EngineModelOptionDTO
}

type acpEffortOption struct {
	Value string `json:"value"`
	Name  string `json:"name"`
}

type acpModelMeta struct {
	EffortOptions []acpEffortOption `json:"effortOptions"`
}

type acpAvailableModel struct {
	ModelID     string       `json:"modelId"`
	Name        string       `json:"name"`
	Description string       `json:"description"`
	Meta        acpModelMeta `json:"_meta"`
}

type acpConfigModelOption struct {
	Value       string       `json:"value"`
	Name        string       `json:"name"`
	Description string       `json:"description"`
	Meta        acpModelMeta `json:"_meta"`
}

type acpConfigOption struct {
	ID           string                 `json:"id"`
	CurrentValue any                    `json:"currentValue"`
	Options      []acpConfigModelOption `json:"options"`
}

type acpSessionNewResult struct {
	SessionID string `json:"sessionId"`
	Models    struct {
		CurrentModelID  string              `json:"currentModelId"`
		AvailableModels []acpAvailableModel `json:"availableModels"`
	} `json:"models"`
	ConfigOptions []acpConfigOption `json:"configOptions"`
}

func isSafeDiscoveredModelID(id string) bool {
	if id == "" || len(id) > 128 || strings.HasPrefix(id, "-") {
		return false
	}
	return strings.IndexFunc(id, func(r rune) bool {
		return unicode.IsSpace(r) || unicode.IsControl(r)
	}) < 0
}

// ValidCodeBuddyEffort 校验 CodeBuddy CLI `--effort` 参数白名单。
func ValidCodeBuddyEffort(value string) bool {
	switch strings.TrimSpace(value) {
	case "", "minimal", "low", "medium", "high", "xhigh", "max":
		return true
	}
	return false
}

func extractACPEfforts(opts []acpEffortOption) []string {
	if len(opts) == 0 {
		return nil
	}
	seen := make(map[string]bool, len(opts))
	out := make([]string, 0, len(opts))
	for _, o := range opts {
		v := strings.TrimSpace(o.Value)
		if v == "" || !ValidCodeBuddyEffort(v) || seen[v] {
			continue
		}
		seen[v] = true
		out = append(out, v)
	}
	if len(out) == 0 {
		return nil
	}
	return out
}

func parseCodeBuddyACPModels(res acpSessionNewResult) (string, []EngineModelOptionDTO) {
	currentID := strings.TrimSpace(res.Models.CurrentModelID)
	rawItems := res.Models.AvailableModels
	if len(rawItems) == 0 {
		for _, cfg := range res.ConfigOptions {
			if cfg.ID != "model" || len(cfg.Options) == 0 {
				continue
			}
			if cur, ok := cfg.CurrentValue.(string); ok && currentID == "" {
				currentID = strings.TrimSpace(cur)
			}
			rawItems = make([]acpAvailableModel, 0, len(cfg.Options))
			for _, opt := range cfg.Options {
				rawItems = append(rawItems, acpAvailableModel{
					ModelID:     opt.Value,
					Name:        opt.Name,
					Description: opt.Description,
					Meta:        opt.Meta,
				})
			}
			break
		}
	}
	seen := make(map[string]bool, len(rawItems))
	out := make([]EngineModelOptionDTO, 0, len(rawItems))
	hasCurrent := false
	for _, item := range rawItems {
		id := strings.TrimSpace(item.ModelID)
		if !isSafeDiscoveredModelID(id) || seen[id] || len(out) >= 200 {
			continue
		}
		seen[id] = true
		label := strings.TrimSpace(item.Name)
		if label == "" {
			label = id
		}
		isDef := currentID != "" && id == currentID
		if isDef {
			hasCurrent = true
		}
		out = append(out, EngineModelOptionDTO{
			ID:        id,
			Label:     label,
			IsDefault: isDef,
			Efforts:   extractACPEfforts(item.Meta.EffortOptions),
		})
	}
	if len(out) == 0 {
		return "", []EngineModelOptionDTO{}
	}
	if !hasCurrent {
		currentID = out[0].ID
		out[0].IsDefault = true
	}
	return currentID, out
}

// discoverCodeBuddySettingsDefault 仅在 ACP 未返回实时模型目录时读取本地显式配置，
// 不再下发硬编码的过时模型清单，避免切换后触发上游不支持的参数错误。
func discoverCodeBuddySettingsDefault(credMode, isoHome string) (string, []EngineModelOptionDTO) {
	home := isoHome
	if credMode != config.AgentCredentialIsolated {
		home, _ = os.UserHomeDir()
	}
	var parsed struct {
		Model string            `json:"model"`
		Env   map[string]string `json:"env"`
	}
	for _, dirName := range []string{".codebuddy", ".workbuddy"} {
		if home == "" {
			break
		}
		if raw, err := os.ReadFile(filepath.Join(home, dirName, "settings.json")); err == nil && len(raw) <= 1<<20 {
			if json.Unmarshal(raw, &parsed) == nil && (parsed.Model != "" || len(parsed.Env) > 0) {
				break
			}
		}
	}
	defModel := strings.TrimSpace(parsed.Model)
	if defModel == "" && parsed.Env != nil {
		defModel = strings.TrimSpace(parsed.Env["CODEBUDDY_MODEL"])
	}
	if defModel == "" || defModel == "default-model" || !isSafeDiscoveredModelID(defModel) {
		return "", []EngineModelOptionDTO{}
	}
	return defModel, []EngineModelOptionDTO{{ID: defModel, Label: defModel, IsDefault: true}}
}
